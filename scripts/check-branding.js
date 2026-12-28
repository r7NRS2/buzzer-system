const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const pages = ["client.html", "master.html", "admin.html", "auth.html", "account.html"];
const cssPath = path.join(root, "velocity-arena.css");
const css = fs.readFileSync(cssPath, "utf8");
for (const page of pages) {
  const html = fs.readFileSync(path.join(root, page), "utf8");
  if (!html.includes('href="/velocity-arena.css"')) throw new Error(page + " is missing the shared brand stylesheet");
}
for (const token of ["--bg-void:#06070B", "--volt:#C6FF00", "--team-a:#00D4FF", "--team-b:#FF2E5B", "--font-display-ar", "--font-display-en"]) {
  if (!css.includes(token)) throw new Error("Missing design token: " + token);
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
console.log("VELOCITY ARENA branding checks passed.");
