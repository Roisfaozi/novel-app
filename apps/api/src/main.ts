import "reflect-metadata";
import { getEnv } from "@app/config";
import type { CorsOptions } from "@nestjs/common/interfaces/external/cors-options.interface";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "@/app.module";
import { ApiExceptionFilter } from "@/common/api-exception.filter";
import {
  createApiRateLimitMiddleware,
  createApiSecurityHeadersMiddleware,
  createRequestIdMiddleware,
} from "@/common/security";

async function bootstrap() {
  const env = getEnv();
  const app = await NestFactory.create(AppModule, {
    rawBody: true,
  });

  app.use(createRequestIdMiddleware());
  app.use(createApiSecurityHeadersMiddleware(env));
  app.use(createApiRateLimitMiddleware(env));
  app.useGlobalFilters(new ApiExceptionFilter());

  const allowedOrigins = new Set([
    env.WEB_APP_URL,
    ...env.BETTER_AUTH_TRUSTED_ORIGINS.split(",").map((origin) => origin.trim()),
    ...env.CORS_ALLOWED_ORIGINS.split(",").map((origin) => origin.trim()),
  ]);

  app.enableCors({
    origin(origin: string | undefined, callback: (error: Error | null, allow?: boolean) => void) {
      if (!origin || allowedOrigins.has(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error("Origin not allowed by CORS"));
    },
    credentials: true,
  } satisfies CorsOptions);

  const port = process.env.API_PORT ?? 3001;
  await app.listen(port);
  console.log(`🚀 API running on http://localhost:${port}`);
}

bootstrap();
