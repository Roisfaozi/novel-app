export interface RateLimitState {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
  retryAfterSeconds: number;
}

interface FixedWindowRecord {
  count: number;
  lastTouchedAt: number;
  resetAt: number;
}

interface FixedWindowRateLimiterOptions {
  maxEntries?: number;
  sweepIntervalMs?: number;
}

export class FixedWindowRateLimiter {
  private readonly store = new Map<string, FixedWindowRecord>();
  private readonly maxEntries: number;
  private readonly sweepTimer: ReturnType<typeof setInterval>;

  constructor(options: FixedWindowRateLimiterOptions = {}) {
    this.maxEntries = options.maxEntries ?? 10_000;
    const sweepIntervalMs = options.sweepIntervalMs ?? 60_000;

    this.sweepTimer = setInterval(() => {
      this.prune(Date.now());
    }, sweepIntervalMs);

    this.sweepTimer.unref?.();
  }

  consume(key: string, limit: number, windowMs: number, now = Date.now()): RateLimitState {
    this.prune(now);

    const existing = this.store.get(key);
    const activeRecord =
      !existing || existing.resetAt <= now
        ? { count: 0, lastTouchedAt: now, resetAt: now + windowMs }
        : existing;

    if (!existing && this.store.size >= this.maxEntries) {
      this.evictOldestEntry();
    }

    activeRecord.count += 1;
    activeRecord.lastTouchedAt = now;
    this.store.set(key, activeRecord);

    const allowed = activeRecord.count <= limit;
    const retryAfterSeconds = Math.max(1, Math.ceil((activeRecord.resetAt - now) / 1000));

    return {
      allowed,
      limit,
      remaining: Math.max(0, limit - activeRecord.count),
      resetAt: activeRecord.resetAt,
      retryAfterSeconds,
    };
  }

  dispose() {
    clearInterval(this.sweepTimer);
    this.store.clear();
  }

  getEntryCount() {
    return this.store.size;
  }

  private prune(now: number) {
    for (const [key, record] of this.store.entries()) {
      if (record.resetAt <= now) {
        this.store.delete(key);
      }
    }
  }

  private evictOldestEntry() {
    let oldestKey: string | null = null;
    let oldestTouchedAt = Number.POSITIVE_INFINITY;

    for (const [key, record] of this.store.entries()) {
      if (record.lastTouchedAt < oldestTouchedAt) {
        oldestKey = key;
        oldestTouchedAt = record.lastTouchedAt;
      }
    }

    if (oldestKey) {
      this.store.delete(oldestKey);
    }
  }
}

export function getForwardedClientIp(input: {
  remoteAddress?: string | null;
  xForwardedFor?: string | null;
  xRealIp?: string | null;
}) {
  const forwarded = input.xForwardedFor
    ?.split(",")
    .map((entry) => entry.trim())
    .find(Boolean);

  return forwarded || input.xRealIp || input.remoteAddress || "unknown";
}
