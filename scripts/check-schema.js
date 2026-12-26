"use strict";

const fs = require("node:fs");
const assert = require("node:assert/strict");

const schema = fs.readFileSync("database/schema.sql", "utf8");

const requiredTables = [
  "profiles",
  "platform_admins",
  "rooms",
  "matches",
  "match_participants",
  "judge_reviews",
  "platform_reviews",
  "activity_events"
];

for (const table of requiredTables) {
  assert.match(schema, new RegExp("create table if not exists public\\." + table + "\\b", "i"), `Missing table: ${table}`);
  assert.match(schema, new RegExp("alter table public\\." + table + " enable row level security", "i"), `RLS is not enabled for: ${table}`);
}

assert.match(schema, /unique \(match_id, reviewer_participant_id\)/i, "A participant must not submit multiple judge reviews per match");
assert.match(schema, /unique \(match_id, participant_id\)/i, "A participant must not submit multiple platform reviews per match");
assert.match(schema, /reviewer_role is distinct from 'player'/i, "Only players may review judges");
assert.match(schema, /judge_role is distinct from 'judge'/i, "Judge reviews must target a judge");
assert.match(schema, /if not public\.is_platform_admin\(\)/i, "Admin dashboard must verify platform owner access");
assert.match(schema, /revoke all on function public\.admin_dashboard_summary\(\) from public, anon/i, "Admin summary must not be executable by anonymous users");

console.log("Database schema security checks passed.");
