import { BadRequestException } from "@nestjs/common";

interface SafeParseSchema<TOutput> {
  safeParse(
    payload: unknown,
  ): { success: true; data: TOutput } | { success: false; error: { flatten(): unknown } };
}

export function parseSchema<TOutput>(schema: SafeParseSchema<TOutput>, payload: unknown): TOutput {
  const result = schema.safeParse(payload);

  if (!result.success) {
    throw new BadRequestException({
      message: "Validation failed",
      details: result.error.flatten(),
    });
  }

  return result.data;
}
