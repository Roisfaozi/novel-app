"use client";

import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Input } from "@app/ui";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "../lib/auth-client";

interface ResetPasswordFormProps {
  token: string;
}

export function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(formData: FormData) {
    setIsPending(true);
    setError(null);

    const newPassword = String(formData.get("newPassword") ?? "");
    const confirmPassword = String(formData.get("confirmPassword") ?? "");

    if (newPassword !== confirmPassword) {
      setIsPending(false);
      setError("Passwords do not match.");
      return;
    }

    try {
      const result = await authClient.resetPassword({
        newPassword,
        token,
      });

      if (result.error) {
        setError(result.error.message ?? "Unable to reset password.");
        return;
      }

      router.push("/auth/login");
      router.refresh();
    } finally {
      setIsPending(false);
    }
  }

  return (
    <Card className="w-full max-w-md rounded-xl border border-hairline bg-canvas p-0 shadow-sm">
      <CardHeader className="px-8 pt-8">
        <CardTitle className="text-2xl">Choose a new password</CardTitle>
        <CardDescription>Set a fresh password for your NovelHive account.</CardDescription>
      </CardHeader>
      <CardContent className="px-8 pb-8">
        <form action={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="reset-password-new" className="block text-sm font-medium text-ink">
              New password
            </label>
            <Input
              id="reset-password-new"
              name="newPassword"
              type="password"
              required
              minLength={8}
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="reset-password-confirm" className="block text-sm font-medium text-ink">
              Confirm password
            </label>
            <Input
              id="reset-password-confirm"
              name="confirmPassword"
              type="password"
              required
              minLength={8}
            />
          </div>
          {error ? <p className="text-sm text-error">{error}</p> : null}
          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending ? "Saving..." : "Update Password"}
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
