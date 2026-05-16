import { createHmac, timingSafeEqual } from "node:crypto";
import { ForbiddenException } from "@nestjs/common";

interface StripeSignatureParts {
  timestamp: string;
  signatures: string[];
}

export function verifyStripeWebhookSignature(
  payload: string,
  headerValue: string | undefined,
  secret: string | undefined,
) {
  if (!secret) {
    throw new ForbiddenException("Stripe webhook secret is not configured.");
  }

  if (!headerValue) {
    throw new ForbiddenException("Missing Stripe signature header.");
  }

  const { timestamp, signatures } = parseStripeSignature(headerValue);
  const signedPayload = `${timestamp}.${payload}`;
  const expected = createHmac("sha256", secret).update(signedPayload).digest("hex");

  const valid = signatures.some((signature) => safeCompare(signature, expected));

  if (!valid) {
    throw new ForbiddenException("Invalid Stripe signature.");
  }
}

function parseStripeSignature(headerValue: string): StripeSignatureParts {
  const parts = headerValue.split(",").map((part) => part.trim());
  const timestamp = parts.find((part) => part.startsWith("t="))?.slice(2);
  const signatures = parts
    .filter((part) => part.startsWith("v1="))
    .map((part) => part.slice(3))
    .filter(Boolean);

  if (!timestamp || signatures.length === 0) {
    throw new ForbiddenException("Malformed Stripe signature header.");
  }

  return { timestamp, signatures };
}

function safeCompare(left: string, right: string) {
  const leftBuffer = Buffer.from(left, "utf8");
  const rightBuffer = Buffer.from(right, "utf8");

  if (leftBuffer.length !== rightBuffer.length) {
    return false;
  }

  return timingSafeEqual(leftBuffer, rightBuffer);
}
