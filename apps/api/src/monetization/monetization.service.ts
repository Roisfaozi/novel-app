import { getEnv } from "@app/config";
import type {
  AuthorPassPlanInput,
  StripeCheckoutStubInput,
  SubscriberGrantInput,
} from "@app/contracts";
import { Prisma, prisma } from "@app/database";
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from "@nestjs/common";

interface CurrentUserShape {
  profile: {
    role: string;
    userId: string;
  };
}

@Injectable()
export class MonetizationService {
  private readonly env = getEnv();

  async getAuthorPlan(currentUser: CurrentUserShape) {
    const authorProfile = await this.requireAuthorProfile(currentUser.profile.userId);
    const plan = await this.findLatestPlan(authorProfile.id);
    const monetization = this.buildMonetizationState(authorProfile.countryCode);

    return {
      plan,
      monetization,
    };
  }

  async upsertAuthorPlan(currentUser: CurrentUserShape, input: AuthorPassPlanInput) {
    const authorProfile = await this.requireAuthorProfile(currentUser.profile.userId);
    const monetization = this.buildMonetizationState(authorProfile.countryCode);

    if (!monetization.countrySupported) {
      throw new BadRequestException("This author country is not supported for monetization yet.");
    }

    if (!this.env.STRIPE_ENABLED && input.status !== "disabled" && input.status !== "coming_soon") {
      throw new BadRequestException(
        "Monetization must remain disabled while STRIPE_ENABLED=false.",
      );
    }

    const existing = await this.findLatestPlan(authorProfile.id);
    const nextStatus = this.env.STRIPE_ENABLED ? input.status : "disabled";

    const plan = existing
      ? await prisma.authorPassPlan.update({
          where: { id: existing.id },
          data: {
            name: input.name.trim(),
            description: emptyToNull(input.description),
            monthlyPriceCents: input.monthlyPriceCents,
            currency: input.currency.trim().toUpperCase(),
            status: nextStatus,
          },
        })
      : await prisma.authorPassPlan.create({
          data: {
            authorId: authorProfile.id,
            name: input.name.trim(),
            description: emptyToNull(input.description),
            monthlyPriceCents: input.monthlyPriceCents,
            currency: input.currency.trim().toUpperCase(),
            status: nextStatus,
          },
        });

    await this.createAuditLog({
      action: existing ? "author_pass_plan.updated" : "author_pass_plan.created",
      actorUserId: currentUser.profile.userId,
      entityId: plan.id,
      entityType: "author_pass_plan",
      metadata: {
        authorId: authorProfile.id,
        status: plan.status,
        currency: plan.currency,
      },
    });

    return {
      plan,
      monetization,
    };
  }

  async listAdminGrants() {
    const grants = await prisma.authorSubscriberGrant.findMany({
      orderBy: [{ createdAt: "desc" }],
      include: {
        author: {
          select: {
            id: true,
            penName: true,
            slug: true,
          },
        },
        reader: {
          select: {
            userId: true,
            username: true,
            displayName: true,
          },
        },
        createdBy: {
          select: {
            userId: true,
            username: true,
            displayName: true,
          },
        },
      },
    });

    return { grants };
  }

  async createAdminGrant(currentUser: CurrentUserShape, input: SubscriberGrantInput) {
    const author = await prisma.authorProfile.findUnique({
      where: { slug: input.authorSlug },
      select: {
        id: true,
        penName: true,
        slug: true,
      },
    });

    if (!author) {
      throw new NotFoundException("Author not found.");
    }

    const reader = await prisma.userProfile.findUnique({
      where: { userId: input.readerUserId },
      select: {
        userId: true,
        status: true,
      },
    });

    if (!reader || reader.status !== "active") {
      throw new NotFoundException("Reader not found or inactive.");
    }

    const grant = await prisma.authorSubscriberGrant.create({
      data: {
        readerUserId: reader.userId,
        authorId: author.id,
        reason: input.reason.trim(),
        active: true,
        expiresAt: input.expiresAt ?? null,
        createdByUserId: currentUser.profile.userId,
      },
      include: {
        author: {
          select: {
            penName: true,
            slug: true,
          },
        },
        reader: {
          select: {
            userId: true,
            username: true,
            displayName: true,
          },
        },
      },
    });

    await this.createAuditLog({
      action: "author_subscriber_grant.created",
      actorUserId: currentUser.profile.userId,
      entityId: grant.id,
      entityType: "author_subscriber_grant",
      metadata: {
        authorId: author.id,
        readerUserId: reader.userId,
        expiresAt: grant.expiresAt?.toISOString() ?? null,
      },
    });

    return { grant };
  }

  async revokeAdminGrant(currentUser: CurrentUserShape, grantId: string) {
    const grant = await prisma.authorSubscriberGrant.findUnique({
      where: { id: grantId },
      select: {
        id: true,
        active: true,
        authorId: true,
        readerUserId: true,
      },
    });

    if (!grant) {
      throw new NotFoundException("Grant not found.");
    }

    const revoked = await prisma.authorSubscriberGrant.update({
      where: { id: grant.id },
      data: { active: false },
    });

    await this.createAuditLog({
      action: "author_subscriber_grant.revoked",
      actorUserId: currentUser.profile.userId,
      entityId: revoked.id,
      entityType: "author_subscriber_grant",
      metadata: {
        authorId: grant.authorId,
        readerUserId: grant.readerUserId,
        wasActive: grant.active,
      },
    });

    return { grant: revoked };
  }

  async createCheckoutSession(authorSlug: string, input: StripeCheckoutStubInput) {
    await this.requirePublishedAuthor(authorSlug);

    if (!this.env.STRIPE_ENABLED) {
      throw new ServiceUnavailableException({
        code: "stripe_disabled",
        message: "Author Pass checkout is disabled for launch.",
        status: "coming_soon",
        returnUrl: input.returnUrl ?? null,
      });
    }

    throw new ServiceUnavailableException("Stripe checkout is not implemented yet.");
  }

  async createCustomerPortal(authorSlug: string, input: StripeCheckoutStubInput) {
    await this.requirePublishedAuthor(authorSlug);

    if (!this.env.STRIPE_ENABLED) {
      throw new ServiceUnavailableException({
        code: "stripe_disabled",
        message: "Customer portal is disabled for launch.",
        status: "coming_soon",
        returnUrl: input.returnUrl ?? null,
      });
    }

    throw new ServiceUnavailableException("Stripe customer portal is not implemented yet.");
  }

  async handleStripeWebhook(
    event: {
      id?: string;
      type?: string;
      data?: unknown;
      livemode?: boolean;
      created?: number;
    },
    rawPayload: Prisma.InputJsonValue,
  ) {
    const stripeEventId = event.id?.trim();
    const eventType = event.type?.trim();

    if (!stripeEventId || !eventType) {
      throw new BadRequestException("Stripe event payload is missing id or type.");
    }

    const duplicate = await prisma.stripeEvent.findUnique({
      where: { stripeEventId },
      select: { id: true },
    });

    if (duplicate) {
      return {
        received: true,
        duplicate: true,
        stripeEventId,
      };
    }

    await prisma.stripeEvent.create({
      data: {
        stripeEventId,
        eventType,
        payload: rawPayload,
      },
    });

    return {
      received: true,
      duplicate: false,
      stripeEventId,
    };
  }

  getMonetizationConfig(currentUser?: CurrentUserShape | null) {
    const countryCode = currentUser
      ? prisma.authorProfile
          .findUnique({
            where: { userId: currentUser.profile.userId },
            select: { countryCode: true },
          })
          .then((profile) => profile?.countryCode ?? null)
      : Promise.resolve<string | null>(null);

    return countryCode.then((code) => ({
      stripeEnabled: this.env.STRIPE_ENABLED,
      supportedCountries: this.env.MONETIZATION_SUPPORTED_COUNTRIES,
      countryCode: code,
      countrySupported: code
        ? this.env.MONETIZATION_SUPPORTED_COUNTRIES.includes(code.toUpperCase())
        : false,
    }));
  }

  private async requireAuthorProfile(userId: string) {
    const authorProfile = await prisma.authorProfile.findUnique({
      where: { userId },
    });

    if (!authorProfile) {
      throw new ForbiddenException("Author profile is required.");
    }

    return authorProfile;
  }

  private async requirePublishedAuthor(authorSlug: string) {
    const author = await prisma.authorProfile.findUnique({
      where: { slug: authorSlug },
      select: { id: true, slug: true },
    });

    if (!author) {
      throw new NotFoundException("Author not found.");
    }

    return author;
  }

  private async findLatestPlan(authorId: string) {
    return prisma.authorPassPlan.findFirst({
      where: { authorId },
      orderBy: [{ updatedAt: "desc" }, { createdAt: "desc" }],
    });
  }

  private buildMonetizationState(countryCode: string | null) {
    const normalizedCountry = countryCode?.toUpperCase() ?? null;
    const countrySupported = normalizedCountry
      ? this.env.MONETIZATION_SUPPORTED_COUNTRIES.includes(normalizedCountry)
      : false;

    return {
      stripeEnabled: this.env.STRIPE_ENABLED,
      supportedCountries: this.env.MONETIZATION_SUPPORTED_COUNTRIES,
      countryCode: normalizedCountry,
      countrySupported,
      status: this.env.STRIPE_ENABLED
        ? countrySupported
          ? "eligible"
          : "onboarding_required"
        : "disabled",
    };
  }

  private async createAuditLog(input: {
    action: string;
    actorUserId?: string;
    entityId?: string;
    entityType?: string;
    metadata?: Prisma.InputJsonValue;
  }) {
    await prisma.auditLog.create({
      data: {
        actorUserId: input.actorUserId ?? null,
        action: input.action,
        entityId: input.entityId ?? null,
        entityType: input.entityType ?? null,
        metadata: input.metadata ?? Prisma.JsonNull,
      },
    });
  }
}

function emptyToNull(value?: string | null) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}
