import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service - NovelHive",
  description: "Read the terms of service and user agreements for NovelHive.",
  alternates: {
    canonical: "/terms",
  },
};

export default function TermsPage() {
  return (
    <div className="container py-12 md:py-24 max-w-4xl mx-auto">
      <div className="flex flex-col gap-6">
        <h1 className="text-4xl font-bold tracking-tight lg:text-5xl">Terms of Service</h1>
        <p className="text-sm text-muted-foreground">Last updated: May 21, 2026</p>
        <div className="prose dark:prose-invert max-w-none">
          <p>Welcome to NovelHive. These Terms of Service govern your use of our platform.</p>
          <h2>1. Acceptance of Terms</h2>
          <p>By accessing or using NovelHive, you agree to be bound by these Terms.</p>
          <h2>2. User Content</h2>
          <p>
            You retain ownership of any content you post, but you grant NovelHive a license to
            distribute and display it on our platform.
          </p>
          {/* Add more terms content here */}
        </div>
      </div>
    </div>
  );
}
