import { randomUUID } from "node:crypto";
import { type Env, FixedWindowRateLimiter, getForwardedClientIp } from "@app/config";
import type { NextFunction, Request, Response } from "express";
import type { AuthenticatedRequest } from "@/auth/request-context";

const rateLimiter = new FixedWindowRateLimiter();

export function createRequestIdMiddleware() {
  return (request: AuthenticatedRequest, response: Response, next: NextFunction) => {
    const incomingRequestId = request.headers["x-request-id"];
    const requestId =
      typeof incomingRequestId === "string" && incomingRequestId.trim()
        ? incomingRequestId
        : randomUUID();

    request.requestId = requestId;
    response.setHeader("x-request-id", requestId);
    next();
  };
}

export function createApiSecurityHeadersMiddleware(env: Env) {
  return (_request: Request, response: Response, next: NextFunction) => {
    response.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    response.setHeader("X-Content-Type-Options", "nosniff");
    response.setHeader("X-Frame-Options", "DENY");
    response.setHeader("Permissions-Policy", "camera=(), geolocation=(), microphone=()");
    response.setHeader("Cross-Origin-Opener-Policy", "same-origin");
    response.setHeader("Cross-Origin-Resource-Policy", "same-site");
    response.setHeader("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none';");

    if (env.NODE_ENV === "production") {
      response.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
    }

    next();
  };
}

export function createApiRateLimitMiddleware(env: Env) {
  return (request: Request, response: Response, next: NextFunction) => {
    const policy = resolveApiRateLimitPolicy(request, env);

    if (!policy) {
      next();
      return;
    }

    const key = [
      policy.name,
      request.method,
      normalizePathKey(request.path),
      getForwardedClientIp({
        remoteAddress: request.ip || null,
        xForwardedFor: headerValue(request.headers["x-forwarded-for"]),
        xRealIp: headerValue(request.headers["x-real-ip"]),
      }),
    ].join(":");

    const result = rateLimiter.consume(key, policy.max, policy.windowMs);
    response.setHeader("X-RateLimit-Limit", String(result.limit));
    response.setHeader("X-RateLimit-Remaining", String(result.remaining));
    response.setHeader("X-RateLimit-Reset", String(Math.floor(result.resetAt / 1000)));

    if (result.allowed) {
      next();
      return;
    }

    response.setHeader("Retry-After", String(result.retryAfterSeconds));
    response.status(429).json({
      error: "TooManyRequests",
      message: `Too many ${policy.label} requests. Please retry later.`,
      statusCode: 429,
    });
  };
}

function resolveApiRateLimitPolicy(request: Request, env: Env) {
  if (request.method === "GET" && request.path === "/search") {
    return {
      label: "search",
      max: env.RATE_LIMIT_SEARCH_MAX,
      name: "search",
      windowMs: env.RATE_LIMIT_SEARCH_WINDOW_MS,
    };
  }

  if (
    request.method === "POST" &&
    (request.path === "/author/profile/avatar" ||
      /\/author\/stories\/[^/]+\/cover$/.test(request.path))
  ) {
    return {
      label: "upload",
      max: env.RATE_LIMIT_UPLOAD_MAX,
      name: "upload",
      windowMs: env.RATE_LIMIT_UPLOAD_WINDOW_MS,
    };
  }

  if (
    request.method !== "GET" &&
    (request.path === "/author/profile" || request.path.startsWith("/author/stories"))
  ) {
    return {
      label: "publishing",
      max: env.RATE_LIMIT_PUBLISH_MAX,
      name: "publishing",
      windowMs: env.RATE_LIMIT_PUBLISH_WINDOW_MS,
    };
  }

  return null;
}

function normalizePathKey(path: string) {
  return path.replace(/[0-9a-fA-F-]{8,}/g, ":id");
}

function headerValue(value: string | string[] | undefined) {
  if (Array.isArray(value)) {
    return value[0] ?? null;
  }

  return value ?? null;
}
