"use strict";

const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const { io } = require("socket.io-client");

const port = 32000 + (process.pid % 20000);
const baseUrl = `http://127.0.0.1:${port}`;
const child = spawn(process.execPath, ["server.js"], {
  env: { ...process.env, PORT: String(port), NODE_ENV: "test" },
  stdio: ["ignore", "pipe", "pipe"]
});
let logs = "";
child.stdout.on("data", (chunk) => { logs += chunk.toString(); });
child.stderr.on("data", (chunk) => { logs += chunk.toString(); });

function waitFor(socket, event, predicate = () => true, timeoutMs = 5_000) {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      socket.off(event, listener);
      reject(new Error(`Timed out waiting for ${event}. Server output: ${logs}`));
    }, timeoutMs);
    function listener(value) {
      if (!predicate(value)) return;
      clearTimeout(timeout);
      socket.off(event, listener);
      resolve(value);
    }
    socket.on(event, listener);
  });
}

async function connectClient(auth = {}) {
  const socket = io(baseUrl, { auth, transports: ["websocket"], reconnection: false, timeout: 5_000 });
  await waitFor(socket, "connect");
  return socket;
}

async function waitForServer() {
  for (let i = 0; i < 40; i += 1) {
    try {
      const response = await fetch(`${baseUrl}/health`);
      if (response.ok) return;
    } catch (_error) {}
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`Server did not become healthy. Output: ${logs}`);
}

(async () => {
  const sockets = [];
  try {
    await waitForServer();
    const owner = await connectClient({ clientMode: "desktop" });
    sockets.push(owner);
    const createdPromise = waitFor(owner, "room:created");
    owner.emit("room:create", { name: "Round timing test", visibility: "private" });
    const created = await createdPromise;
    const code = created.room.code;

    const teamA = await connectClient();
    const teamB = await connectClient();
    sockets.push(teamA, teamB);

    const joinA = waitFor(teamA, "room:joined");
    teamA.emit("room:join", { code, name: "Team A tester" });
    await joinA;
    const joinB = waitFor(teamB, "room:joined");
    teamB.emit("room:join", { code, name: "Team B tester" });
    await joinB;

    let stateA = waitFor(teamA, "room:state", (state) => state.players.some((p) => p.id === teamA.id));
    teamA.emit("team:select", "A");
    await stateA;
    let stateB = waitFor(teamB, "room:state", (state) => state.players.some((p) => p.id === teamB.id));
    teamB.emit("team:select", "B");
    await stateB;

    const pendingPromise = waitFor(teamA, "room:state", (state) => state.roundPhase === "pending");
    teamA.emit("press");
    const pending = await pendingPromise;
    assert.equal(pending.winner, "A");
    assert.equal(pending.locked, true, "both teams stay locked until the judge decides");

    const opponentTurnPromise = waitFor(teamB, "room:state", (state) => state.roundPhase === "opponent");
    owner.emit("owner:action", { action: "answer-wrong", ownerToken: created.ownerToken });
    const opponentTurn = await opponentTurnPromise;
    assert.equal(opponentTurn.roundAllowedTeam, "B", "wrong answer gives the turn only to the opposing team");
    assert.equal(opponentTurn.locked, false);

    const nextPendingPromise = waitFor(teamB, "room:state", (state) => state.roundPhase === "pending" && state.roundFirstTeam === "B");
    teamA.emit("press");
    teamB.emit("press");
    const nextPending = await nextPendingPromise;
    assert.equal(nextPending.winner, "B", "the blocked team cannot steal the opponent turn");

    const openPromise = waitFor(owner, "room:state", (state) => state.roundPhase === "open");
    owner.emit("owner:action", { action: "answer-correct", ownerToken: created.ownerToken });
    const openState = await openPromise;
    assert.equal(openState.roundAllowedTeam, null);
    assert.equal(openState.winner, null, "correct answer resets the buzzer for both teams");

    console.log("Buzzer judge decision integration checks passed (correct resets; wrong opens the opposing team).");
  } finally {
    for (const socket of sockets) socket.disconnect();
    child.kill("SIGTERM");
  }
})().catch((error) => {
  console.error(error);
  child.kill("SIGTERM");
  process.exitCode = 1;
});
