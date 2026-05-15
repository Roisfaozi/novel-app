import { VerifyEmailClient } from "../../src/components/verify-email-client";

interface VerifyEmailPageProps {
  searchParams: Promise<{
    callbackURL?: string;
    token?: string;
  }>;
}

export default async function VerifyEmailPage({ searchParams }: VerifyEmailPageProps) {
  const params = await searchParams;

  return (
    <main className="min-h-screen bg-canvas px-6 py-16">
      <div className="mx-auto flex max-w-[1200px] justify-center">
        <VerifyEmailClient callbackURL={params.callbackURL} token={params.token} />
      </div>
    </main>
  );
}
