import type { Metadata } from "next";
import "./globals.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: "NovelHive — Discover and Read Web Novels",
    template: "%s | NovelHive",
  },
  description:
    "Discover, read, and publish web novels. Join a community of readers and authors on NovelHive.",
  keywords: ["web novels", "online fiction", "reading", "stories", "fantasy", "romance"],
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "NovelHive",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
