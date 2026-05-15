"use client";

import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Input } from "@app/ui";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { GoogleSignInButton } from "@/components/google-sign-in-button";
import { authClient } from "@/lib/auth-client";

interface RegisterFormProps {
  googleEnabled: boolean;
}

export function RegisterForm({ googleEnabled }: RegisterFormProps) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(formData: FormData) {
    setIsPending(true);
    setError(null);

    const password = String(formData.get("password") ?? "");
    const confirmPassword = String(formData.get("confirmPassword") ?? "");

    if (password !== confirmPassword) {
      setIsPending(false);
      setError("Passwords do not match.");
      return;
    }

    try {
      const result = await authClient.signUp.email({
        name: String(formData.get("name") ?? ""),
        email: String(formData.get("email") ?? ""),
        password,
        callbackURL: "/dashboard",
      });

      if (result.error) {
        setError(result.error.message ?? "Unable to create account.");
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } finally {
      setIsPending(false);
    }
  }

  return (
    <Card className="w-full max-w-md rounded-xl border border-hairline bg-canvas p-0 shadow-sm">
      <CardHeader className="px-8 pt-8">
        <CardTitle className="text-2xl">Create your account</CardTitle>
        <CardDescription>
          Join NovelHive to save stories, track progress, and publish your own work.
        </CardDescription>
      </CardHeader>
      <CardContent className="px-8 pb-8">
        <form action={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="register-name" className="block text-sm font-medium text-ink">
              Display name
            </label>
            <Input id="register-name" name="name" placeholder="Avery Reader" required />
          </div>
          <div className="space-y-2">
            <label htmlFor="register-email" className="block text-sm font-medium text-ink">
              Email
            </label>
            <Input
              id="register-email"
              name="email"
              type="email"
              placeholder="reader@novelhive.app"
              required
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="register-password" className="block text-sm font-medium text-ink">
              Password
            </label>
            <Input
              id="register-password"
              name="password"
              type="password"
              placeholder="At least 8 characters"
              required
              minLength={8}
            />
          </div>
          <div className="space-y-2">
            <label
              htmlFor="register-confirm-password"
              className="block text-sm font-medium text-ink"
            >
              Confirm password
            </label>
            <Input
              id="register-confirm-password"
              name="confirmPassword"
              type="password"
              placeholder="Repeat your password"
              required
              minLength={8}
            />
          </div>
          {error ? <p className="text-sm text-error">{error}</p> : null}
          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending ? "Creating account..." : "Create Account"}
          </Button>
        </form>

        <div className="mt-4 text-sm">
          <Link href="/auth/login" className="text-ink underline-offset-4 hover:underline">
            Already have an account? Sign in
          </Link>
        </div>

        {googleEnabled ? (
          <div className="mt-6 border-t border-hairline pt-6">
            <GoogleSignInButton />
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
