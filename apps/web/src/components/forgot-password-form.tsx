"use client";

import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Input } from "@app/ui";
import Link from "next/link";
import { useState } from "react";
import { authClient } from "../lib/auth-client";

export function ForgotPasswordForm() {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubmit(formData: FormData) {
    setIsPending(true);
    setError(null);
    setSuccess(null);

    try {
      const result = await authClient.requestPasswordReset({
        email: String(formData.get("email") ?? ""),
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (result.error) {
        setError(result.error.message ?? "Unable to request a password reset.");
        return;
      }

      setSuccess("Password reset requested. Check the server logs for the reset link in this MVP.");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <Card className="w-full max-w-md rounded-xl border border-hairline bg-canvas p-0 shadow-sm">
      <CardHeader className="px-8 pt-8">
        <CardTitle className="text-2xl">Reset your password</CardTitle>
        <CardDescription>Enter your account email and we’ll generate a reset link.</CardDescription>
      </CardHeader>
      <CardContent className="px-8 pb-8">
        <form action={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="forgot-password-email" className="block text-sm font-medium text-ink">
              Email
            </label>
            <Input
              id="forgot-password-email"
              name="email"
              type="email"
              placeholder="reader@novelhive.app"
              required
            />
          </div>
          {error ? <p className="text-sm text-error">{error}</p> : null}
          {success ? <p className="text-sm text-success">{success}</p> : null}
          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending ? "Requesting..." : "Send Reset Link"}
          </Button>
        </form>

        <div className="mt-4 text-sm">
          <Link href="/auth/login" className="text-ink underline-offset-4 hover:underline">
            Back to sign in
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
