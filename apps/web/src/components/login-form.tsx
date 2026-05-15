"use client";

import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Input } from "@app/ui";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { GoogleSignInButton } from "@/components/google-sign-in-button";
import { authClient } from "@/lib/auth-client";

interface LoginFormProps {
  googleEnabled: boolean;
}

export function LoginForm({ googleEnabled }: LoginFormProps) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(formData: FormData) {
    setIsPending(true);
    setError(null);

    try {
      const result = await authClient.signIn.email({
        email: String(formData.get("email") ?? ""),
        password: String(formData.get("password") ?? ""),
        callbackURL: "/dashboard",
      });

      if (result.error) {
        setError(result.error.message ?? "Unable to sign in.");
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
        <CardTitle className="text-2xl">Welcome back</CardTitle>
        <CardDescription>
          Sign in to keep reading, writing, and tracking your stories.
        </CardDescription>
      </CardHeader>
      <CardContent className="px-8 pb-8">
        <form action={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="login-email" className="block text-sm font-medium text-ink">
              Email
            </label>
            <Input
              id="login-email"
              name="email"
              type="email"
              placeholder="reader@novelhive.app"
              required
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="login-password" className="block text-sm font-medium text-ink">
              Password
            </label>
            <Input
              id="login-password"
              name="password"
              type="password"
              placeholder="••••••••"
              required
              minLength={8}
            />
          </div>
          {error ? <p className="text-sm text-error">{error}</p> : null}
          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending ? "Signing in..." : "Sign In"}
          </Button>
        </form>

        <div className="mt-4 flex items-center justify-between text-sm">
          <Link
            href="/auth/forgot-password"
            className="text-ink underline-offset-4 hover:underline"
          >
            Forgot your password?
          </Link>
          <Link href="/auth/register" className="text-ink underline-offset-4 hover:underline">
            Create account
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
