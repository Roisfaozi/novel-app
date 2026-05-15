import { ResetPasswordForm } from "../../../src/components/reset-password-form";

interface ResetPasswordPageProps {
  params: Promise<{
    token: string;
  }>;
}

export default async function ResetPasswordPage({ params }: ResetPasswordPageProps) {
  const { token } = await params;

  return (
    <main className="min-h-screen bg-canvas px-6 py-16">
      <div className="mx-auto flex max-w-[1200px] justify-center">
        <ResetPasswordForm token={token} />
      </div>
    </main>
  );
}
