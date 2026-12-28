"use strict";

const assert = require("node:assert/strict");
const { createRateLimiter, socketEventRateLimit } = require("../middleware/rate-limit");

let now = 1_000;
const limiter = createRateLimiter({ windowMs: 1_000, max: 2, now: () => now });

function request(ip = "127.0.0.1") {
  const headers = {};
  let statusCode = 200;
  let body;
  let continued = false;
  const res = {
    setHeader(name, value) { headers[name] = value; },
    status(code) { statusCode = code; return this; },
    json(value) { body = value; return this; }
  };
  limiter({ ip, socket: {} }, res, () => { continued = true; });
  return { headers, statusCode, body, continued };
}

assert.equal(request().continued, true);
assert.equal(request().continued, true);
const blocked = request();
assert.equal(blocked.statusCode, 429);
assert.equal(blocked.headers["Retry-After"], "1");
assert.equal(blocked.body.error.length > 0, true);
assert.equal(request("192.0.2.1").continued, true, "limits are isolated per client");
now += 1_001;
assert.equal(request().continued, true, "window expires and permits requests again");

let packetHandler;
const socket = { use(handler) { packetHandler = handler; } };
let socketNow = 5_000;
socketEventRateLimit({ windowMs: 500, max: 1, now: () => socketNow })(socket, (error) => {
  assert.equal(error, undefined);
});
packetHandler([], (error) => assert.equal(error, undefined));
packetHandler([], (error) => {
  assert.equal(error.message, "تم تجاوز حد الأحداث. خفف سرعة الطلبات.");
  assert.equal(error.data.code, "RATE_LIMITED");
});
socketNow += 501;
packetHandler([], (error) => assert.equal(error, undefined));

console.log("Rate-limit unit checks passed.");
