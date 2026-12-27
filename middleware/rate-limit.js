"use strict";

function createRateLimiter({ windowMs = 60_000, max = 30, now = Date.now } = {}) {
  if (!Number.isFinite(windowMs) || windowMs < 1) throw new TypeError("windowMs must be positive");
  if (!Number.isInteger(max) || max < 1) throw new TypeError("max must be a positive integer");

  const clients = new Map();
  let lastCleanup = now();

  return function rateLimit(req, res, next) {
    const time = now();
    if (time - lastCleanup >= windowMs) {
      for (const [key, entry] of clients) {
        if (entry.resetAt <= time) clients.delete(key);
      }
      lastCleanup = time;
    }

    const key = req.ip || req.socket?.remoteAddress || "unknown";
    let entry = clients.get(key);
    if (!entry || entry.resetAt <= time) {
      entry = { count: 0, resetAt: time + windowMs };
      clients.set(key, entry);
    }

    entry.count += 1;
    res.setHeader("RateLimit-Limit", String(max));
    res.setHeader("RateLimit-Remaining", String(Math.max(0, max - entry.count)));
    res.setHeader("RateLimit-Reset", String(Math.ceil(entry.resetAt / 1000)));

    if (entry.count > max) {
      res.setHeader("Retry-After", String(Math.max(1, Math.ceil((entry.resetAt - time) / 1000))));
      return res.status(429).json({ error: "طلبات كثيرة جدًا. حاول مرة أخرى لاحقًا." });
    }
    return next();
  };
}

function socketEventRateLimit({ windowMs = 10_000, max = 60, now = Date.now } = {}) {
  if (!Number.isFinite(windowMs) || windowMs < 1) throw new TypeError("windowMs must be positive");
  if (!Number.isInteger(max) || max < 1) throw new TypeError("max must be a positive integer");

  return function applySocketEventLimit(socket, next) {
    let windowStartedAt = now();
    let count = 0;

    socket.use((_packet, done) => {
      const time = now();
      if (time - windowStartedAt >= windowMs) {
        windowStartedAt = time;
        count = 0;
      }
      count += 1;
      if (count > max) {
        const error = new Error("تم تجاوز حد الأحداث. خفف سرعة الطلبات.");
        error.data = { code: "RATE_LIMITED" };
        return done(error);
      }
      return done();
    });
    next();
  };
}

module.exports = { createRateLimiter, socketEventRateLimit };
