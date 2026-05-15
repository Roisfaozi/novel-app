"use client";

import { Button } from "@app/ui";
import { useState } from "react";
import { authClient } from "../lib/auth-client";

export function GoogleSignInButton() {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSignIn() {
    setIsPending(true);
    setError(null);

    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/dashboard",
      });

      if (result.error) {
        setError(result.error.message ?? "Google sign-in failed.");
      }
    } finally {
      setIsPending(false);
    }
  }

  return (
    <div className="space-y-3">
      <Button
        type="button"
        variant="secondary"
        className="w-full"
        disabled={isPending}
        onClick={handleSignIn}
      >
        {isPending ? "Redirecting..." : "Continue with Google"}
      </Button>
      {error ? <p className="text-sm text-error">{error}</p> : null}
    </div>
  );
}
