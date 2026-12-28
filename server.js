"use strict";

const crypto = require("crypto");
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const { createRateLimiter, socketEventRateLimit } = require("./middleware/rate-limit");

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || "0.0.0.0";
const ROOM_TTL_MS = 3 * 60 * 60 * 1000;
const MAX_ROOMS = 100;
const FIRST_TEAM_LOCK_MS = 5_000;
const OPPONENT_WINDOW_MS = 10_000;

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  transports: ["websocket", "polling"],
  maxHttpBufferSize: 1e5
});

app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use("/api", createRateLimiter({
  windowMs: Number(process.env.API_RATE_LIMIT_WINDOW_MS) || 60_000,
  max: Number(process.env.API_RATE_LIMIT_MAX) || 30
}));
app.use((req, res, next) => {
  const requestId = crypto.randomUUID();
  const startedAt = Date.now();
  req.requestId = requestId;
  res.setHeader("X-Request-Id", requestId);
  res.on("finish", () => {
    if (res.statusCode >= 500) {
      console.error(JSON.stringify({
        level: "error",
        event: "http_request_failed",
        requestId,
        method: req.method,
        route: req.route?.path || "unmatched",
        statusCode: res.statusCode,
        durationMs: Date.now() - startedAt
      }));
    }
  });
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  res.setHeader("Content-Security-Policy", "default-src 'self'; script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline'; connect-src 'self' https: ws: wss:; img-src 'self' data: https:; base-uri 'self'; frame-ancestors 'none'");
  next();
});


async function getAuthenticatedSupabaseUser(req) {
  const supabaseUrl = process.env.SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY;
  const authorization = req.headers.authorization || "";
  if (!supabaseUrl || !anonKey || !authorization.startsWith("Bearer ")) return null;

  const response = await fetch(supabaseUrl.replace(/\/$/, "") + "/auth/v1/user", {
    headers: { apikey: anonKey, Authorization: authorization }
  });
  if (!response.ok) return null;
  return response.json();
}

app.get("/api/config", (_req, res) => {
  const supabaseUrl = process.env.SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY;
  if (!supabaseUrl || !anonKey) {
    return res.status(503).json({ configured: false, message: "لم يتم ربط خدمة الحسابات بعد." });
  }
  res.setHeader("Cache-Control", "no-store");
  return res.json({ configured: true, supabaseUrl, anonKey });
});

app.get("/api/admin/summary", async (req, res) => {
  try {
    const supabaseUrl = process.env.SUPABASE_URL;
    const anonKey = process.env.SUPABASE_ANON_KEY;
    if (!supabaseUrl || !anonKey) {
      return res.status(503).json({ error: "خدمة الحسابات غير مربوطة بعد." });
    }
    const user = await getAuthenticatedSupabaseUser(req);
    if (!user || !user.id) return res.status(401).json({ error: "سجّل الدخول أولاً." });

    const response = await fetch(supabaseUrl.replace(/\/$/, "") + "/rest/v1/rpc/admin_dashboard_summary", {
      method: "POST",
      headers: {
        apikey: anonKey,
        Authorization: req.headers.authorization,
        "Content-Type": "application/json"
      },
      body: "{}"
    });
    const payload = await response.json().catch(() => ({}));
    if (response.status === 401 || response.status === 403) {
      return res.status(403).json({ error: "هذه الصفحة مخصصة لمالك المنصة فقط." });
    }
    if (!response.ok) return res.status(502).json({ error: "تعذر تحميل إحصاءات لوحة المالك." });
    res.setHeader("Cache-Control", "no-store");
    return res.json({ user: { id: user.id, email: user.email }, summary: payload });
  } catch (_error) {
    return res.status(500).json({ error: "حدث خطأ أثناء تحميل لوحة المالك." });
  }
});


app.get("/api/admin/live", async (req, res) => {
  try {
    const supabaseUrl = process.env.SUPABASE_URL;
    const anonKey = process.env.SUPABASE_ANON_KEY;
    if (!supabaseUrl || !anonKey) return res.status(503).json({ error: "خدمة الحسابات غير مربوطة بعد." });
    const user = await getAuthenticatedSupabaseUser(req);
    if (!user || !user.id) return res.status(401).json({ error: "سجّل الدخول أولاً." });

    const permission = await fetch(supabaseUrl.replace(/\/$/, "") + "/rest/v1/rpc/is_platform_admin", {
      method: "POST",
      headers: { apikey: anonKey, Authorization: req.headers.authorization, "Content-Type": "application/json" },
      body: "{}"
    });
    if (!permission.ok || await permission.json().catch(() => false) !== true) {
      return res.status(403).json({ error: "هذه البيانات مخصصة لمالك المنصة فقط." });
    }

    const activeRooms = [...rooms.values()].map((room) => ({
      code: room.code, name: room.name, visibility: room.visibility,
      players: [...room.players.values()].filter((player) => !player.isOwner).map(({ name, team }) => ({ name, team })),
      judges: [...room.players.values()].filter((player) => player.isOwner).length,
      scores: { ...room.scores }, locked: room.locked, winner: room.winner,
      roundPhase: room.roundPhase, roundAllowedTeam: room.roundAllowedTeam, roundEndsAt: room.roundEndsAt,
      createdAt: room.createdAt, updatedAt: room.updatedAt
    }));
    res.setHeader("Cache-Control", "no-store");
    return res.json({
      connectedSockets: io.engine.clientsCount,
      activeRooms: activeRooms.length,
      playersInRooms: activeRooms.reduce((total, room) => total + room.players.length, 0),
      rooms: activeRooms
    });
  } catch (_error) {
    return res.status(500).json({ error: "تعذر تحميل المراقبة المباشرة." });
  }
});

app.get("/account", (_req, res) => res.sendFile(__dirname + "/account.html"));
app.get("/login", (_req, res) => res.sendFile(__dirname + "/auth.html"));
app.get("/admin", (_req, res) => res.sendFile(__dirname + "/admin.html"));

app.get("/", (_req, res) => res.sendFile(__dirname + "/client.html"));
app.get("/master.html", (_req, res) => res.sendFile(__dirname + "/master.html"));
app.get("/vendor/qrcode.min.js", (_req, res) => res.sendFile(require.resolve("qrcode/build/qrcode.min.js")));
app.get("/health", (_req, res) => res.status(200).json({ status: "ok" }));

const rooms = new Map();
const prizes = ["ضاعف نقاطك", "خصم نقطة", "أضف نقطة", "سؤال خاص", "تجميد الفريق الآخر", "جولة إضافية", "بطاقة إنقاذ"];

function cleanName(value, fallback) {
  if (typeof value !== "string") return fallback;
  const name = value.trim().replace(/[<>]/g, "").slice(0, 24);
  return name || fallback;
}

function digest(value) {
  return crypto.createHash("sha256").update(value, "utf8").digest();
}

function safeEqualHash(value, expectedHash) {
  if (typeof value !== "string" || !Buffer.isBuffer(expectedHash)) return false;
  return crypto.timingSafeEqual(digest(value), expectedHash);
}

function makeCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code;
  do {
    code = Array.from({ length: 6 }, () => alphabet[crypto.randomInt(alphabet.length)]).join("");
  } while (rooms.has(code));
  return code;
}

function publicRoom(room) {
  return {
    code: room.code,
    name: room.name,
    visibility: room.visibility,
    players: room.players.size,
    createdAt: room.createdAt
  };
}

function roomState(room) {
  return {
    code: room.code,
    name: room.name,
    visibility: room.visibility,
    locked: room.locked,
    winner: room.winner,
    roundPhase: room.roundPhase,
    roundFirstTeam: room.roundFirstTeam,
    roundAllowedTeam: room.roundAllowedTeam,
    roundEndsAt: room.roundEndsAt,
    scores: { ...room.scores },
    mysteryResult: room.mysteryResult,
    players: [...room.players.values()].map(({ id, name, team, isOwner }) => ({ id, name, team, isOwner }))
  };
}

function clearRoundTimer(room) {
  if (room.roundTimer) clearTimeout(room.roundTimer);
  room.roundTimer = null;
}

function startBuzzerCycle(room, firstTeam) {
  clearRoundTimer(room);
  room.winner = firstTeam;
  room.roundFirstTeam = firstTeam;
  room.roundAllowedTeam = null;
  room.roundPhase = "pending";
  room.roundEndsAt = null;
  room.locked = true;
  publishRoom(room);
}

function publishRoom(room) {
  room.updatedAt = Date.now();
  io.to(room.code).emit("room:state", roomState(room));
  io.emit("rooms:list", listPublicRooms());
}

function listPublicRooms() {
  return [...rooms.values()]
    .filter((room) => room.visibility === "public")
    .sort((a, b) => b.createdAt - a.createdAt)
    .map(publicRoom);
}

function getRoom(socket) {
  return rooms.get(socket.data.roomCode);
}

function isOwner(socket, room, token) {
  return !!room && socket.data.roomCode === room.code && safeEqualHash(token, room.ownerTokenHash);
}

function emitError(socket, message) {
  socket.emit("app:error", message);
}

function removePlayer(socket) {
  const room = getRoom(socket);
  if (!room) return;
  room.players.delete(socket.id);
  socket.leave(room.code);
  socket.data.roomCode = null;
  publishRoom(room);
}

io.use(socketEventRateLimit({
  windowMs: Number(process.env.SOCKET_RATE_LIMIT_WINDOW_MS) || 10_000,
  max: Number(process.env.SOCKET_RATE_LIMIT_MAX) || 60
}));

io.on("connection", (socket) => {
  socket.data.joinFailures = 0;
  socket.emit("rooms:list", listPublicRooms());

  socket.on("rooms:list", () => socket.emit("rooms:list", listPublicRooms()));

  socket.on("room:create", (payload = {}) => {
    if (socket.handshake.auth?.clientMode !== "desktop") return emitError(socket, "إنشاء الغرف متاح من تطبيق الحكم على الكمبيوتر فقط.");
    if (rooms.size >= MAX_ROOMS) return emitError(socket, "وصلنا للحد المؤقت للغرف. حاول لاحقًا.");
    removePlayer(socket);
    const code = makeCode();
    const ownerToken = crypto.randomBytes(32).toString("hex");
    const room = {
      code,
      name: cleanName(payload.name, "غرفة جديدة"),
      visibility: payload.visibility === "private" ? "private" : "public",
      ownerTokenHash: digest(ownerToken),
      createdAt: Date.now(),
      updatedAt: Date.now(),
      locked: false,
      winner: null,
      roundPhase: "open",
      roundFirstTeam: null,
      roundAllowedTeam: null,
      roundEndsAt: null,
      roundTimer: null,
      scores: { A: 0, B: 0 },
      mysteryResult: null,
      players: new Map()
    };
    rooms.set(code, room);
    socket.join(code);
    socket.data.roomCode = code;
    room.players.set(socket.id, { id: socket.id, name: "الحكم", team: null, isOwner: true });
    socket.emit("room:created", { room: roomState(room), ownerToken });
    publishRoom(room);
  });

  socket.on("room:join", (payload = {}) => {
    const code = typeof payload.code === "string" ? payload.code.trim().toUpperCase() : "";
    const room = rooms.get(code);
    if (!room) {
      socket.data.joinFailures += 1;
      emitError(socket, "الغرفة غير موجودة أو انتهت صلاحيتها.");
      if (socket.data.joinFailures >= 8) socket.disconnect(true);
      return;
    }
    socket.data.joinFailures = 0;
    removePlayer(socket);
    socket.join(code);
    socket.data.roomCode = code;
    room.players.set(socket.id, {
      id: socket.id,
      name: cleanName(payload.name, "لاعب"),
      team: null,
      isOwner: false
    });
    socket.emit("room:joined", { room: roomState(room) });
    publishRoom(room);
  });

  socket.on("room:reconnect-owner", (payload = {}) => {
    const code = typeof payload.code === "string" ? payload.code.trim().toUpperCase() : "";
    const room = rooms.get(code);
    if (!room || !safeEqualHash(payload.ownerToken, room.ownerTokenHash)) return emitError(socket, "تعذر استعادة صلاحية مالك الغرفة.");
    removePlayer(socket);
    socket.join(code);
    socket.data.roomCode = code;
    room.players.set(socket.id, { id: socket.id, name: "الحكم", team: null, isOwner: true });
    socket.emit("room:owner-restored", { room: roomState(room) });
    publishRoom(room);
  });

  socket.on("team:select", (team) => {
    const room = getRoom(socket);
    const player = room && room.players.get(socket.id);
    if (!room || !player || !["A", "B"].includes(team)) return;
    player.team = team;
    publishRoom(room);
  });

  socket.on("press", () => {
    const room = getRoom(socket);
    const player = room && room.players.get(socket.id);
    if (!room || !player || player.isOwner || !player.team) return;
    if (room.roundPhase === "pending") return;
    if (room.roundPhase === "opponent" && player.team !== room.roundAllowedTeam) return;
    if (room.roundPhase !== "open" && room.roundPhase !== "opponent") return;
    startBuzzerCycle(room, player.team);
  });

  socket.on("owner:action", (payload = {}) => {
    const room = getRoom(socket);
    if (!room || !isOwner(socket, room, payload.ownerToken)) return emitError(socket, "هذه العملية متاحة لصاحب الغرفة فقط.");
    switch (payload.action) {
      case "answer-correct":
        if (room.roundPhase !== "pending") return;
        clearRoundTimer(room);
        room.locked = false;
        room.winner = null;
        room.roundPhase = "open";
        room.roundFirstTeam = null;
        room.roundAllowedTeam = null;
        room.roundEndsAt = null;
        break;
      case "answer-wrong":
        if (room.roundPhase !== "pending" || !room.roundFirstTeam) return;
        clearRoundTimer(room);
        room.roundPhase = "opponent";
        room.roundAllowedTeam = room.roundFirstTeam === "A" ? "B" : "A";
        room.roundEndsAt = null;
        room.winner = null;
        room.locked = false;
        break;
      case "reset":
        clearRoundTimer(room);
        room.locked = false;
        room.winner = null;
        room.roundPhase = "open";
        room.roundFirstTeam = null;
        room.roundAllowedTeam = null;
        room.roundEndsAt = null;
        room.mysteryResult = null;
        break;
      case "mystery":
        room.mysteryResult = prizes[crypto.randomInt(prizes.length)];
        break;
      case "add":
      case "remove": {
        const team = payload.team;
        if (!["A", "B"].includes(team)) return;
        room.scores[team] = payload.action === "add"
          ? Math.min(999, room.scores[team] + 1)
          : Math.max(0, room.scores[team] - 1);
        break;
      }
      case "close":
        clearRoundTimer(room);
        io.to(room.code).emit("room:closed", "أغلق صاحب الغرفة هذه الجلسة.");
        rooms.delete(room.code);
        io.emit("rooms:list", listPublicRooms());
        return;
      default:
        return;
    }
    publishRoom(room);
  });

  socket.on("disconnect", () => {
    const room = getRoom(socket);
    if (!room) return;
    room.players.delete(socket.id);
    publishRoom(room);
  });
});

setInterval(() => {
  const now = Date.now();
  for (const [code, room] of rooms) {
    if (now - room.updatedAt > ROOM_TTL_MS) {
      clearRoundTimer(room);
      io.to(code).emit("room:closed", "انتهت صلاحية الغرفة بسبب عدم النشاط.");
      rooms.delete(code);
    }
  }
  io.emit("rooms:list", listPublicRooms());
}, 60_000).unref();

server.listen(PORT, HOST, () => {
  console.log(`Buzzer system listening on port ${PORT}`);
});
