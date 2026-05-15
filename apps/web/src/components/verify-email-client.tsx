"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@app/ui";
import Link from "next/link";
import { useEffect, useState } from "react";

interface VerifyEmailClientProps {
  token?: string;
  callbackURL?: string;
}

export function VerifyEmailClient({ token, callbackURL }: VerifyEmailClientProps) {
  const [status, setStatus] = useState<"pending" | "success" | "error">("pending");
  const [message, setMessage] = useState("Verifying your email...");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setMessage("Missing verification token.");
      return;
    }

    const params = new URLSearchParams({ token });
    if (callbackURL) {
      params.set("callbackURL", callbackURL);
    }

    void fetch(`/api/auth/verify-email?${params.toString()}`, {
      method: "GET",
      credentials: "include",
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Unable to verify email.");
        }

        setStatus("success");
        setMessage("Your email has been verified.");
      })
      .catch((error: unknown) => {
        setStatus("error");
        setMessage(error instanceof Error ? error.message : "Unable to verify email.");
      });
  }, [callbackURL, token]);

  return (
    <Card className="w-full max-w-md rounded-xl border border-hairline bg-canvas p-0 shadow-sm">
      <CardHeader className="px-8 pt-8">
        <CardTitle className="text-2xl">Verify your email</CardTitle>
        <CardDescription>
          NovelHive uses email verification to support account recovery and launches.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 px-8 pb-8">
        <p
          className={
            status === "error"
              ? "text-sm text-error"
              : status === "success"
                ? "text-sm text-success"
                : "text-sm text-muted"
          }
        >
          {message}
        </p>
        <Link
          href={callbackURL || "/dashboard"}
          className="text-sm text-ink underline-offset-4 hover:underline"
        >
          Continue
        </Link>
      </CardContent>
    </Card>
  );
}
