import { getEnvSafe } from "@app/config";
import { RegisterForm } from "../../../src/components/register-form";

export default function RegisterPage() {
  const env = getEnvSafe();
  const googleEnabled = Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);

  return (
    <main className="min-h-screen bg-canvas px-6 py-16">
      <div className="mx-auto flex max-w-[1200px] justify-center">
        <RegisterForm googleEnabled={googleEnabled} />
      </div>
    </main>
  );
}
