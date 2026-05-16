import { auth } from "@app/auth";
import { FixedWindowRateLimiter, getEnvSafe, getForwardedClientIp } from "@app/config";
import { NextResponse } from "next/server";

const rateLimiter = new FixedWindowRateLimiter();

async function handler(request: Request) {
  const env = getEnvSafe();
  const rateLimitState = rateLimiter.consume(
    [
      "auth",
      request.method,
      new URL(request.url).pathname,
      getForwardedClientIp({
        remoteAddress: null,
        xForwardedFor: request.headers.get("x-forwarded-for"),
        xRealIp: request.headers.get("x-real-ip"),
      }),
    ].join(":"),
    env.RATE_LIMIT_AUTH_MAX ?? 10,
    env.RATE_LIMIT_AUTH_WINDOW_MS ?? 60_000,
  );

  if (!rateLimitState.allowed) {
    return NextResponse.json(
      {
        error: "TooManyRequests",
        message: "Too many authentication requests. Please retry later.",
        statusCode: 429,
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateLimitState.retryAfterSeconds),
        },
      },
    );
  }

  return auth.handler(request);
}

export const GET = handler;
export const POST = handler;
export const PUT = handler;
export const PATCH = handler;
export const DELETE = handler;
