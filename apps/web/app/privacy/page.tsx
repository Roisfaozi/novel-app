import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy - NovelHive",
  description: "Understand how NovelHive collects, uses, and protects your data.",
  alternates: {
    canonical: "/privacy",
  },
};

export default function PrivacyPage() {
  return (
    <div className="container py-12 md:py-24 max-w-4xl mx-auto">
      <div className="flex flex-col gap-6">
        <h1 className="text-4xl font-bold tracking-tight lg:text-5xl">Privacy Policy</h1>
        <p className="text-sm text-muted-foreground">Last updated: May 21, 2026</p>
        <div className="prose dark:prose-invert max-w-none">
          <p>Your privacy is important to us. This Privacy Policy explains our data practices.</p>
          <h2>1. Information We Collect</h2>
          <p>
            We collect information you provide directly to us, such as when you create an account,
            update your profile, or interact with stories.
          </p>
          <h2>2. How We Use Information</h2>
          <p>
            We use the information we collect to provide, maintain, and improve our services, and to
            communicate with you.
          </p>
          {/* Add more privacy content here */}
        </div>
      </div>
    </div>
  );
}
