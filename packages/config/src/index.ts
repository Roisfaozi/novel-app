import { z } from "zod";

export * from "./rate-limit";

export const envSchema = z.object({
  // Database
  DATABASE_URL: z.string().url(),

  // Auth
  BETTER_AUTH_SECRET: z.string().min(16),
  BETTER_AUTH_URL: z.string().url(),
  BETTER_AUTH_TRUSTED_ORIGINS: z.string().default("http://localhost:3000"),

  // App URLs
  WEB_APP_URL: z.string().url(),
  API_BASE_URL: z.string().url(),
  CORS_ALLOWED_ORIGINS: z.string().default("http://localhost:3000"),

  // Google OAuth (optional)
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),

  // Media
  MEDIA_PROVIDER: z.enum(["cloudinary", "s3"]).default("cloudinary"),
  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),

  // Stripe
  STRIPE_SECRET_KEY: z.string().optional(),
  STRIPE_WEBHOOK_SECRET: z.string().optional(),
  STRIPE_ENABLED: z
    .string()
    .transform((v) => v === "true")
    .default("false"),
  MONETIZATION_SUPPORTED_COUNTRIES: z
    .string()
    .default("US,GB,CA,AU")
    .transform((value) =>
      value
        .split(",")
        .map((entry) => entry.trim().toUpperCase())
        .filter(Boolean),
    ),

  // Email
  EMAIL_PROVIDER: z.enum(["console", "resend", "sendgrid"]).default("console"),
  EMAIL_FROM: z.string().default("noreply@example.com"),

  // Redis
  REDIS_URL: z.string().optional(),

  // Worker
  WORKER_POLL_INTERVAL_MINUTES: z.coerce.number().int().min(5).max(15).default(10),

  // Logging
  LOG_LEVEL: z.enum(["trace", "debug", "info", "warn", "error", "fatal"]).default("info"),
  LOG_FORMAT: z.enum(["json", "pretty"]).default("pretty"),

  // Error tracking
  SENTRY_DSN: z.string().optional(),

  // Rate limiting
  RATE_LIMIT_AUTH_WINDOW_MS: z.coerce.number().int().min(1000).default(60_000),
  RATE_LIMIT_AUTH_MAX: z.coerce.number().int().min(1).default(10),
  RATE_LIMIT_PUBLISH_WINDOW_MS: z.coerce.number().int().min(1000).default(60_000),
  RATE_LIMIT_PUBLISH_MAX: z.coerce.number().int().min(1).default(20),
  RATE_LIMIT_UPLOAD_WINDOW_MS: z.coerce.number().int().min(1000).default(300_000),
  RATE_LIMIT_UPLOAD_MAX: z.coerce.number().int().min(1).default(10),
  RATE_LIMIT_SEARCH_WINDOW_MS: z.coerce.number().int().min(1000).default(60_000),
  RATE_LIMIT_SEARCH_MAX: z.coerce.number().int().min(1).default(30),

  // Node
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
});

export type Env = z.infer<typeof envSchema>;

let cachedEnv: Env | null = null;

export function getEnv(): Env {
  if (cachedEnv) return cachedEnv;
  const result = envSchema.safeParse(process.env);
  if (!result.success) {
    console.error("❌ Invalid environment variables:", result.error.flatten().fieldErrors);
    throw new Error("Invalid environment configuration");
  }
  cachedEnv = result.data;
  return cachedEnv;
}

export function getEnvSafe(): Partial<Env> {
  const result = envSchema.safeParse(process.env);
  return result.success ? result.data : {};
}
