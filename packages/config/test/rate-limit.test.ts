import assert from "node:assert/strict";
import test from "node:test";
import { setTimeout as delay } from "node:timers/promises";
import { FixedWindowRateLimiter, getForwardedClientIp } from "../src/rate-limit.ts";

test("fixed window limiter resets usage after the window elapses", () => {
  const limiter = new FixedWindowRateLimiter({ sweepIntervalMs: 1_000 });
  const now = Date.now();

  try {
    const first = limiter.consume("reader:1", 2, 1_000, now);
    const second = limiter.consume("reader:1", 2, 1_000, now + 10);
    const third = limiter.consume("reader:1", 2, 1_000, now + 20);
    const afterReset = limiter.consume("reader:1", 2, 1_000, now + 1_100);

    assert.equal(first.allowed, true);
    assert.equal(second.allowed, true);
    assert.equal(third.allowed, false);
    assert.equal(afterReset.allowed, true);
    assert.equal(afterReset.remaining, 1);
  } finally {
    limiter.dispose();
  }
});

test("fixed window limiter periodically prunes expired entries", async () => {
  const limiter = new FixedWindowRateLimiter({ sweepIntervalMs: 10 });

  try {
    limiter.consume("expired:key", 1, 5);
    assert.equal(limiter.getEntryCount(), 1);

    await delay(30);

    assert.equal(limiter.getEntryCount(), 0);
  } finally {
    limiter.dispose();
  }
});

test("fixed window limiter evicts the oldest entry when maxEntries is reached", () => {
  const limiter = new FixedWindowRateLimiter({ maxEntries: 2, sweepIntervalMs: 1_000 });
  const now = Date.now();

  try {
    limiter.consume("key:a", 1, 10_000, now);
    limiter.consume("key:b", 1, 10_000, now + 1);
    limiter.consume("key:c", 1, 10_000, now + 2);

    assert.equal(limiter.getEntryCount(), 2);

    const restartedA = limiter.consume("key:a", 1, 10_000, now + 3);
    assert.equal(restartedA.allowed, true);
    assert.equal(restartedA.remaining, 0);
  } finally {
    limiter.dispose();
  }
});

test("client ip resolution prefers forwarded headers before remote address", () => {
  const clientIp = getForwardedClientIp({
    remoteAddress: "10.0.0.1",
    xForwardedFor: "203.0.113.9, 10.0.0.1",
    xRealIp: "198.51.100.4",
  });

  assert.equal(clientIp, "203.0.113.9");
});
