const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const pages = ["client.html", "master.html", "admin.html", "auth.html", "account.html"];
const css = fs.readFileSync(path.join(root, "velocity-arena.css"), "utf8");
for (const page of pages) {
  const html = fs.readFileSync(path.join(root, page), "utf8");
  if (!html.includes('href="/velocity-arena.css"')) throw new Error(page + " is missing the shared brand stylesheet");
}
const requiredTokens = [
  "--ba-volt:#B8FF00", "--ba-gold:#FFB800", "--ba-team-a:#1D6DF2",
  "--ba-team-b:#E11D48", "--ba-canvas:#070B14", "--ba-surface:#0F1626",
  "--ba-card:#151E33", "--ba-success:#10B981", "--ba-warning:#F59E0B",
  "--ba-danger:#EF4444", "--ba-font-number:'JetBrains Mono'"
];
for (const token of requiredTokens) {
  if (!css.includes(token)) throw new Error("Missing official design token: " + token);
}
for (const required of ['data-theme="light"', "padding:16px", "min-height:44px", "min-height:46px", "direction:ltr", "prefers-reduced-motion"]) {
  if (!css.includes(required)) throw new Error("Missing handoff requirement: " + required);
}
const server = fs.readFileSync(path.join(root, "server.js"), "utf8");
if (!server.includes('app.get("/velocity-arena.css"')) throw new Error("Server does not expose the brand stylesheet route");
const client = fs.readFileSync(path.join(root, "client.html"), "utf8");
const judge = fs.readFileSync(path.join(root, "master.html"), "utf8");
for (const marker of ['id="create"', 'id="joinCode"', 'id="buzz"']) {
  if (!client.includes(marker)) throw new Error("Player flow marker missing: " + marker);
}
for (const marker of ['id="answerCorrect"', 'id="answerWrong"', 'id="reset"', 'id="close"']) {
  if (!judge.includes(marker)) throw new Error("Judge flow marker missing: " + marker);
}
console.log("Official VELOCITY ARENA handoff checks passed.");
