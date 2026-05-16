export const siteConfig = {
  name: "NovelHive",
  description:
    "Discover serialized fiction, follow favorite authors, and unlock early-access web novel chapters.",
  url: process.env.WEB_APP_URL || "http://localhost:3000",
};

export function absoluteUrl(pathname: string): string {
  return new URL(pathname, siteConfig.url).toString();
}
