import { getEnvSafe } from "@app/config";
import { LoginForm } from "../../../src/components/login-form";

export default function LoginPage() {
  const env = getEnvSafe();
  const googleEnabled = Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);

  return (
    <main className="min-h-screen bg-canvas px-6 py-16">
      <div className="mx-auto flex max-w-[1200px] justify-center">
        <LoginForm googleEnabled={googleEnabled} />
      </div>
    </main>
  );
}
