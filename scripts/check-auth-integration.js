"use strict";

const fs = require("node:fs");
const assert = require("node:assert/strict");

const server = fs.readFileSync("server.js", "utf8");
const auth = fs.readFileSync("auth.html", "utf8");
const admin = fs.readFileSync("admin.html", "utf8");
const account = fs.readFileSync("account.html", "utf8");
const feedbackSql = fs.readFileSync("database/admin-feedback.sql", "utf8");

assert.match(server, /app\.get\("\/api\/config"/, "Public Supabase config endpoint is missing");
assert.match(server, /app\.get\("\/api\/admin\/summary"/, "Owner summary endpoint is missing");
assert.match(server, /auth\/v1\/user/, "Server must verify Supabase access tokens");
assert.match(server, /Authorization: req\.headers\.authorization/, "Owner RPC must run with the user's JWT");
assert.doesNotMatch(server, /SUPABASE_SERVICE_ROLE_KEY/, "Service role key must not be required by this integration");
assert.match(auth, /signInWithPassword/, "Email/password login is missing");
assert.match(auth, /signUp/, "Email signup is missing");
assert.match(auth, /signInWithOAuth/, "OAuth sign-in is missing");
assert.match(auth, /provider:"google"/, "Google sign-in is missing");
assert.match(admin, /admin_recent_feedback/, "Owner feedback feed is missing");
assert.match(account, /auth.getSession/, "Player account page must require an authenticated session");
assert.match(account, /auth.signOut/, "Player account page must support logout");
assert.match(feedbackSql, /if not public\.is_platform_admin\(\)/, "Feedback RPC must verify owner role");
assert.match(feedbackSql, /grant execute on function public\.admin_recent_feedback\(\) to authenticated/i, "Feedback RPC must be callable by authenticated users");
console.log("Auth and owner-dashboard integration checks passed.");
