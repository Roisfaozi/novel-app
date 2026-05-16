import type { CurrentUserContext } from "@app/auth";
import {
  authorPassPlanInputSchema,
  stripeCheckoutStubInputSchema,
  subscriberGrantInputSchema,
} from "@app/contracts";
import type { Prisma } from "@app/database";
import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Req,
  UseGuards,
} from "@nestjs/common";
import type { Request } from "express";
import { AuthGuard } from "@/auth/auth.guard";
import { CurrentUser } from "@/auth/current-user.decorator";
import { Roles } from "@/auth/roles.decorator";
import { RolesGuard } from "@/auth/roles.guard";
// biome-ignore lint/style/useImportType: NestJS DI needs a runtime value for constructor metadata.
import { MonetizationService } from "@/monetization/monetization.service";
import { verifyStripeWebhookSignature } from "@/monetization/stripe-signature";
import { parseSchema } from "@/story/story.validation";

type StripeWebhookRequest = Request & { rawBody?: Buffer };

@Controller()
export class MonetizationController {
  constructor(private readonly monetizationService: MonetizationService) {}

  @Get("author/monetization/plan")
  @UseGuards(AuthGuard, RolesGuard)
  @Roles("author")
  getAuthorPlan(@CurrentUser() currentUser: CurrentUserContext) {
    return this.monetizationService.getAuthorPlan(currentUser);
  }

  @Put("author/monetization/plan")
  @UseGuards(AuthGuard, RolesGuard)
  @Roles("author")
  upsertAuthorPlan(@CurrentUser() currentUser: CurrentUserContext, @Body() body: unknown) {
    return this.monetizationService.upsertAuthorPlan(
      currentUser,
      parseSchema(authorPassPlanInputSchema, body),
    );
  }

  @Get("monetization/config")
  getMonetizationConfig() {
    return this.monetizationService.getMonetizationConfig();
  }

  @Get("admin/monetization/grants")
  @UseGuards(AuthGuard, RolesGuard)
  @Roles("admin")
  listAdminGrants() {
    return this.monetizationService.listAdminGrants();
  }

  @Post("admin/monetization/grants")
  @UseGuards(AuthGuard, RolesGuard)
  @Roles("admin")
  createAdminGrant(@CurrentUser() currentUser: CurrentUserContext, @Body() body: unknown) {
    return this.monetizationService.createAdminGrant(
      currentUser,
      parseSchema(subscriberGrantInputSchema, body),
    );
  }

  @Delete("admin/monetization/grants/:grantId")
  @UseGuards(AuthGuard, RolesGuard)
  @Roles("admin")
  revokeAdminGrant(
    @CurrentUser() currentUser: CurrentUserContext,
    @Param("grantId", new ParseUUIDPipe()) grantId: string,
  ) {
    return this.monetizationService.revokeAdminGrant(currentUser, grantId);
  }

  @Post("reader/authors/:authorSlug/checkout-session")
  @UseGuards(AuthGuard)
  createCheckoutSession(@Param("authorSlug") authorSlug: string, @Body() body: unknown) {
    return this.monetizationService.createCheckoutSession(
      authorSlug,
      parseSchema(stripeCheckoutStubInputSchema, body ?? {}),
    );
  }

  @Post("reader/authors/:authorSlug/customer-portal")
  @UseGuards(AuthGuard)
  createCustomerPortal(@Param("authorSlug") authorSlug: string, @Body() body: unknown) {
    return this.monetizationService.createCustomerPortal(
      authorSlug,
      parseSchema(stripeCheckoutStubInputSchema, body ?? {}),
    );
  }

  @Post("stripe/webhook")
  async handleStripeWebhook(
    @Req() request: StripeWebhookRequest,
    @Headers("stripe-signature") stripeSignature: string | undefined,
  ) {
    const rawPayload = getRawPayload(request);
    verifyStripeWebhookSignature(rawPayload, stripeSignature, process.env.STRIPE_WEBHOOK_SECRET);
    const parsedPayload = JSON.parse(rawPayload) as {
      id?: string;
      type?: string;
      data?: unknown;
      livemode?: boolean;
      created?: number;
    };

    return this.monetizationService.handleStripeWebhook(parsedPayload, toJsonInput(parsedPayload));
  }
}

function getRawPayload(request: StripeWebhookRequest) {
  if (request.rawBody) {
    return request.rawBody.toString("utf8");
  }

  if (typeof request.body === "string") {
    return request.body;
  }

  if (Buffer.isBuffer(request.body)) {
    return request.body.toString("utf8");
  }

  return JSON.stringify(request.body ?? {});
}

function toJsonInput(value: unknown) {
  return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
}
