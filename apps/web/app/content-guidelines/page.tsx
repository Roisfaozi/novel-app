import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Content Guidelines - NovelHive",
  description: "Guidelines and rules for publishing content on NovelHive.",
  alternates: {
    canonical: "/content-guidelines",
  },
};

export default function ContentGuidelinesPage() {
  return (
    <div className="container py-12 md:py-24 max-w-4xl mx-auto">
      <div className="flex flex-col gap-6">
        <h1 className="text-4xl font-bold tracking-tight lg:text-5xl">Content Guidelines</h1>
        <p className="text-sm text-muted-foreground">Last updated: May 21, 2026</p>
        <div className="prose dark:prose-invert max-w-none">
          <p>
            To maintain a safe and welcoming environment for all readers and writers, we enforce the
            following content guidelines.
          </p>
          <h2>1. Prohibited Content</h2>
          <p>
            Content that promotes hate speech, violence, illegal acts, or violates intellectual
            property rights is strictly prohibited.
          </p>
          <h2>2. Maturity Ratings</h2>
          <p>
            Authors must accurately rate their content. Mature content must be flagged appropriately
            and is restricted to audiences of the appropriate age.
          </p>
          {/* Add more guidelines content here */}
        </div>
      </div>
    </div>
  );
}
