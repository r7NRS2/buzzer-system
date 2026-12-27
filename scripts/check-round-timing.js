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

async function connectClient() {
  const socket = io(baseUrl, { transports: ["websocket"], reconnection: false, timeout: 5_000 });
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
    const owner = await connectClient();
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

    const cooldownPromise = waitFor(teamA, "room:state", (state) => state.roundPhase === "cooldown");
    teamA.emit("press");
    const cooldown = await cooldownPromise;
    assert.equal(cooldown.winner, "A");
    assert.equal(cooldown.locked, true, "both teams must be locked for the first five seconds");

    const opponentPromise = waitFor(teamB, "room:state", (state) => state.roundPhase === "opponent", 7_000);
    const opponentWindow = await opponentPromise;
    assert.equal(opponentWindow.roundAllowedTeam, "B", "only the opposing team gets the next window");
    assert.equal(opponentWindow.locked, false);

    const openPromise = waitFor(teamA, "room:state", (state) => state.roundPhase === "open", 12_000);
    const openState = await openPromise;
    assert.equal(openState.roundAllowedTeam, null);
    assert.equal(openState.winner, null, "round should return to a neutral open state after ten seconds");

    console.log("Buzzer timing integration checks passed (5-second lock + 10-second opponent window).");
  } finally {
    for (const socket of sockets) socket.disconnect();
    child.kill("SIGTERM");
  }
})().catch((error) => {
  console.error(error);
  child.kill("SIGTERM");
  process.exitCode = 1;
});
