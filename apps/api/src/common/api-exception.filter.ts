import { captureException, createLogger } from "@app/logger";
import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
} from "@nestjs/common";
import type { Response } from "express";
import type { AuthenticatedRequest } from "@/auth/request-context";

const logger = createLogger({ service: "api" });

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const context = host.switchToHttp();
    const request = context.getRequest<AuthenticatedRequest>();
    const response = context.getResponse<Response>();
    const statusCode =
      exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;

    const errorResponse = this.normalizeExceptionResponse(exception, statusCode);

    const errorContext = {
      method: request.method,
      path: request.originalUrl,
      requestId: request.requestId,
      service: "api",
      statusCode,
      userId: request.currentUser?.profile.userId,
    };

    logger.error(
      {
        err: exception instanceof Error ? exception : undefined,
        error: exception,
        ...errorContext,
      },
      "API request failed",
    );

    captureException(exception, errorContext);

    response.status(statusCode).json({
      ...errorResponse,
      requestId: request.requestId,
    });
  }

  private normalizeExceptionResponse(exception: unknown, statusCode: number) {
    if (exception instanceof HttpException) {
      const response = exception.getResponse();

      if (typeof response === "string") {
        return {
          error: exception.name,
          message: response,
          statusCode,
        };
      }

      if (response && typeof response === "object") {
        const body = response as {
          details?: unknown;
          error?: string;
          message?: string | string[];
          statusCode?: number;
        };

        return {
          details: body.details,
          error: body.error || exception.name,
          message: body.message ?? exception.message,
          statusCode: body.statusCode ?? statusCode,
        };
      }
    }

    if (exception instanceof Error && process.env.NODE_ENV !== "production") {
      return {
        error: exception.name || "InternalServerError",
        message: exception.message || "Internal server error",
        statusCode,
      };
    }

    return {
      error: "InternalServerError",
      message: "Internal server error",
      statusCode,
    };
  }
}
