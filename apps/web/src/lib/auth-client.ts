"use client";

import { createAuthClient } from "better-auth/client";

type AuthClient = ReturnType<typeof createAuthClient>;

export const authClient: AuthClient = createAuthClient();
