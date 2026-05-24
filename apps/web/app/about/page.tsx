import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About - NovelHive",
  description:
    "Learn more about NovelHive and our mission to provide the best reading and writing experience.",
  alternates: {
    canonical: "/about",
  },
};

export default function AboutPage() {
  return (
    <div className="container py-12 md:py-24 max-w-4xl mx-auto">
      <div className="flex flex-col gap-6">
        <h1 className="text-4xl font-bold tracking-tight lg:text-5xl">About NovelHive</h1>
        <div className="prose dark:prose-invert max-w-none">
          <p className="text-lg text-muted-foreground">
            NovelHive is a modern web novel platform designed to empower readers and writers.
          </p>
          <p>
            We believe that storytelling is the foundation of human connection. Our mission is to
            build a platform that focuses on high-quality reading experiences, while giving authors
            the tools they need to reach their audience and monetize their work without unnecessary
            friction.
          </p>
          <h2>Our Vision</h2>
          <p>
            A clean, friendly, modern-SaaS interface for web novels. No clutter, no distractions.
            Just the stories you love.
          </p>
        </div>
      </div>
    </div>
  );
}
