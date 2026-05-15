import { getEnvSafe } from "@app/config";
import type { UserRole } from "@app/contracts";
import { type AuthorProfile, Prisma, prisma, type User, type UserProfile } from "@app/database";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";

const env = getEnvSafe();
const authBaseUrl = env.BETTER_AUTH_URL || process.env.BETTER_AUTH_URL || "http://localhost:3000";
const authSecret =
  env.BETTER_AUTH_SECRET || process.env.BETTER_AUTH_SECRET || "dev-better-auth-secret";
const webAppUrl = env.WEB_APP_URL || process.env.WEB_APP_URL || authBaseUrl;
const trustedOriginsEnv =
  env.BETTER_AUTH_TRUSTED_ORIGINS || process.env.BETTER_AUTH_TRUSTED_ORIGINS || webAppUrl;

const RESERVED_USERNAMES = new Set([
  "admin",
  "api",
  "app",
  "archive",
  "auth",
  "dashboard",
  "help",
  "login",
  "logout",
  "me",
  "novelhive",
  "reader",
  "register",
  "root",
  "settings",
  "support",
  "system",
  "user",
  "verify",
]);

function getTrustedOrigins(): string[] {
  const origins = trustedOriginsEnv
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  if (!origins.includes(webAppUrl)) {
    origins.push(webAppUrl);
  }

  return origins;
}

function normalizeDisplayName(name: string | null | undefined, email: string): string {
  const trimmed = name?.trim();
  if (trimmed) {
    return trimmed.slice(0, 80);
  }

  return email.split("@")[0]?.slice(0, 80) || "reader";
}

function normalizeUsernameBase(input: string): string {
  const normalized = input
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  const safe = normalized.slice(0, 40);

  if (!safe) {
    return "reader";
  }

  if (RESERVED_USERNAMES.has(safe)) {
    return `${safe}-reader`.slice(0, 40);
  }

  return safe;
}

async function findUniqueUsername(baseInput: string): Promise<string> {
  const base = normalizeUsernameBase(baseInput);

  for (let attempt = 0; attempt < 100; attempt += 1) {
    const suffix = attempt === 0 ? "" : `-${attempt + 1}`;
    const prefixLength = Math.max(1, 40 - suffix.length);
    const candidate = `${base.slice(0, prefixLength)}${suffix}`;

    const existing = await prisma.userProfile.findUnique({
      where: { username: candidate },
      select: { userId: true },
    });

    if (!existing) {
      return candidate;
    }
  }

  return `reader-${crypto.randomUUID().slice(0, 8)}`;
}

async function ensureUserProfile(user: Pick<User, "id" | "name" | "email">): Promise<UserProfile> {
  const existing = await prisma.userProfile.findUnique({
    where: { userId: user.id },
  });

  if (existing) {
    return existing;
  }

  const displayName = normalizeDisplayName(user.name, user.email);
  const baseUsernameSource = displayName || user.email.split("@")[0] || "reader";

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const username = await findUniqueUsername(baseUsernameSource);

    try {
      return await prisma.userProfile.create({
        data: {
          userId: user.id,
          displayName,
          username,
          role: "reader",
          status: "active",
          languageCode: "en",
        },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        continue;
      }

      throw error;
    }
  }

  throw new Error(`Unable to create a unique user profile for ${user.id}`);
}

function buildSocialProviders() {
  if (env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET) {
    return {
      google: {
        clientId: env.GOOGLE_CLIENT_ID,
        clientSecret: env.GOOGLE_CLIENT_SECRET,
      },
    };
  }

  return undefined;
}

export const auth = betterAuth({
  appName: "NovelHive",
  baseURL: authBaseUrl,
  secret: authSecret,
  trustedOrigins: getTrustedOrigins(),
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    sendResetPassword: async ({ user, url }) => {
      console.info("[auth] Password reset requested", {
        email: user.email,
        url,
      });
    },
    onPasswordReset: async ({ user }) => {
      console.info("[auth] Password reset completed", {
        userId: user.id,
        email: user.email,
      });
    },
  },
  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user, url }) => {
      console.info("[auth] Verification email requested", {
        email: user.email,
        url,
      });
    },
  },
  socialProviders: buildSocialProviders(),
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          await ensureUserProfile(user);
        },
      },
    },
  },
});

export type AuthSession = NonNullable<Awaited<ReturnType<typeof auth.api.getSession>>>;

export interface CurrentUserContext {
  session: AuthSession;
  profile: UserProfile & {
    authorProfile: AuthorProfile | null;
  };
}

export function toHeaders(headersInit: HeadersInit | Record<string, unknown>): Headers {
  if (headersInit instanceof Headers) {
    return headersInit;
  }

  const headers = new Headers();

  for (const [key, value] of Object.entries(headersInit)) {
    if (value === undefined || value === null) {
      continue;
    }

    if (Array.isArray(value)) {
      headers.set(key, value.join(", "));
      continue;
    }

    headers.set(key, String(value));
  }

  return headers;
}

export async function getSessionFromHeaders(
  headersInit: HeadersInit | Record<string, unknown>,
): Promise<AuthSession | null> {
  return auth.api.getSession({
    headers: toHeaders(headersInit),
  });
}

export async function getCurrentUserFromHeaders(
  headersInit: HeadersInit | Record<string, unknown>,
): Promise<CurrentUserContext | null> {
  const session = await getSessionFromHeaders(headersInit);

  if (!session) {
    return null;
  }

  let profile = await prisma.userProfile.findUnique({
    where: { userId: session.user.id },
    include: {
      authorProfile: true,
    },
  });

  if (!profile) {
    await ensureUserProfile(session.user);
    profile = await prisma.userProfile.findUnique({
      where: { userId: session.user.id },
      include: {
        authorProfile: true,
      },
    });
  }

  if (!profile) {
    return null;
  }

  return {
    session,
    profile,
  };
}

const ROLE_LEVEL: Record<UserRole, number> = {
  reader: 0,
  author: 1,
  moderator: 2,
  admin: 3,
};

export function hasRequiredRole(actualRole: UserRole, requiredRoles: UserRole[]): boolean {
  return requiredRoles.some((role) => ROLE_LEVEL[actualRole] >= ROLE_LEVEL[role]);
}
