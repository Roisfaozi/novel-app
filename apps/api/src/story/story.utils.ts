import type { ChapterInput, StoryInput } from "@app/contracts";

const RESERVED_SLUGS = new Set([
  "admin",
  "api",
  "app",
  "author",
  "authors",
  "chapter",
  "chapters",
  "dashboard",
  "feed",
  "genre",
  "genres",
  "home",
  "library",
  "search",
  "settings",
  "story",
  "stories",
  "tag",
  "tags",
]);

const SAFE_HTML_TAGS = new Set([
  "p",
  "br",
  "div",
  "span",
  "strong",
  "em",
  "u",
  "s",
  "blockquote",
  "ul",
  "ol",
  "li",
  "h2",
  "h3",
  "h4",
  "hr",
  "code",
  "pre",
  "a",
]);

function stripDisallowedTags(html: string): string {
  return html.replace(/<\/?([a-z0-9-]+)([^>]*)>/gi, (match, tagName: string, attrs: string) => {
    const normalizedTag = tagName.toLowerCase();

    if (!SAFE_HTML_TAGS.has(normalizedTag)) {
      return "";
    }

    if (match.startsWith("</")) {
      return `</${normalizedTag}>`;
    }

    const safeAttrs = normalizedTag === "a" ? sanitizeAnchorAttributes(attrs) : "";
    return `<${normalizedTag}${safeAttrs}>`;
  });
}

function sanitizeAnchorAttributes(rawAttrs: string): string {
  const hrefMatch = rawAttrs.match(/\shref=(["'])(.*?)\1/i);

  if (!hrefMatch?.[2]) {
    return "";
  }

  const href = hrefMatch[2].trim();

  if (!/^https?:\/\//i.test(href) && !href.startsWith("/")) {
    return "";
  }

  return ` href="${href.replace(/"/g, "&quot;")}" rel="nofollow noopener noreferrer"`;
}

export function normalizeSlug(value: string): string {
  const normalized = value
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  const safe = normalized.slice(0, 220);

  if (!safe) {
    return "item";
  }

  if (RESERVED_SLUGS.has(safe)) {
    return `${safe}-item`.slice(0, 220);
  }

  return safe;
}

export function resolveStorySlug(input: Pick<StoryInput, "slug" | "title">): string {
  return normalizeSlug(input.slug?.trim() || input.title);
}

export function resolveChapterSlug(input: Pick<ChapterInput, "slug" | "title">): string {
  return normalizeSlug(input.slug?.trim() || input.title);
}

export function sanitizeContentHtml(html: string | undefined): string {
  const input = (html || "").trim();

  if (!input) {
    return "";
  }

  return stripDisallowedTags(
    input
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
      .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, "")
      .replace(/\son[a-z]+=(["']).*?\1/gi, "")
      .replace(/\sstyle=(["']).*?\1/gi, "")
      .replace(/\s(src|href)=(["'])javascript:.*?\2/gi, ""),
  )
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function toPlainText(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|blockquote|h2|h3|h4)>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

export function countWords(text: string): number {
  if (!text.trim()) {
    return 0;
  }

  return text.trim().split(/\s+/).length;
}

export function estimateReadingTimeMinutes(wordCount: number): number {
  return Math.max(1, Math.ceil(wordCount / 200));
}
