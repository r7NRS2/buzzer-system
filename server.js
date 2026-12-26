"use strict";

const crypto = require("crypto");
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const PORT = Number(process.env.PORT) || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

if (!ADMIN_PASSWORD || ADMIN_PASSWORD.length < 12) {
  throw new Error("Set ADMIN_PASSWORD to a secret of at least 12 characters.");
}

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  serveClient: true,
  transports: ["websocket", "polling"],
  maxHttpBufferSize: 1e5
});

app.disable("x-powered-by");
app.set("trust proxy", 1);

app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  res.setHeader("Content-Security-Policy", "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self' ws: wss:; img-src 'self' data:; base-uri 'self'; frame-ancestors 'none'");
  next();
});

// Expose only the two intended HTML pages. Do not publish server.js,
 // package files, documentation, or deployment configuration as static assets.
app.get("/", (_req, res) => res.sendFile(__dirname + "/client.html"));
app.get("/master.html", (_req, res) => res.sendFile(__dirname + "/master.html"));
app.get("/health", (_req, res) => res.status(200).json({ status: "ok" }));

const state = {
  locked: false,
  winner: null,
  scores: { A: 0, B: 0 },
  mysteryResult: null
};

const prizes = [
  "🎁 دبل النقاط",
  "🎁 خصم نقطة",
  "🎁 إضافة نقطة",
  "🎁 سؤال خاص",
  "🎁 تجميد الخصم",
  "🎁 جولة إضافية",
  "🎁 بطاقة إنقاذ"
];

const passwordDigest = (value) =>
  crypto.createHash("sha256").update(value, "utf8").digest();

function isAdmin(socket) {
  return socket.data.isAdmin === true;
}

function requireAdmin(socket, eventName) {
  if (!isAdmin(socket)) {
    socket.emit("action:error", "هذه العملية متاحة للحكم فقط.");
    return false;
  }
  return true;
}

io.on("connection", (socket) => {
  socket.emit("state", state);

  socket.data.loginFailures = 0;
  socket.on("admin:login", (payload = {}) => {
    if (socket.data.loginFailures >= 5) {
      socket.emit("admin:login-result", { ok: false, message: "محاولات كثيرة. أعد الاتصال وحاول لاحقًا." });
      socket.disconnect(true);
      return;
    }

    const candidate = typeof payload.password === "string" && payload.password.length <= 256
      ? payload.password
      : "";
    const candidateDigest = passwordDigest(candidate);
    const valid = crypto.timingSafeEqual(candidateDigest, passwordDigest(ADMIN_PASSWORD));

    if (!valid) {
      socket.data.loginFailures += 1;
      socket.emit("admin:login-result", { ok: false, message: "كلمة المرور غير صحيحة." });
      return;
    }

    socket.data.isAdmin = true;
    socket.emit("admin:login-result", { ok: true });
    socket.emit("state", state);
  });

  socket.on("press", (team) => {
    if (team !== "A" && team !== "B") return;
    if (state.locked) return;

    state.locked = true;
    state.winner = team;
    io.emit("state", state);
    io.emit("winner", team);
  });

  socket.on("reset", () => {
    if (!requireAdmin(socket, "reset")) return;
    state.locked = false;
    state.winner = null;
    state.mysteryResult = null;
    io.emit("state", state);
  });

  socket.on("mystery", () => {
    if (!requireAdmin(socket, "mystery")) return;
    state.mysteryResult = prizes[crypto.randomInt(prizes.length)];
    io.emit("state", state);
  });

  socket.on("addPoint", (team) => {
    if (!requireAdmin(socket, "addPoint")) return;
    if (team !== "A" && team !== "B") return;
    state.scores[team] = Math.min(999, state.scores[team] + 1);
    io.emit("state", state);
  });

  socket.on("removePoint", (team) => {
    if (!requireAdmin(socket, "removePoint")) return;
    if (team !== "A" && team !== "B") return;
    state.scores[team] = Math.max(0, state.scores[team] - 1);
    io.emit("state", state);
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Buzzer system listening on port ${PORT}`);
});
