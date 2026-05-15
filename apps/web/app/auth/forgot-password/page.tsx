import { ForgotPasswordForm } from "../../../src/components/forgot-password-form";

export default function ForgotPasswordPage() {
  return (
    <main className="min-h-screen bg-canvas px-6 py-16">
      <div className="mx-auto flex max-w-[1200px] justify-center">
        <ForgotPasswordForm />
      </div>
    </main>
  );
}
