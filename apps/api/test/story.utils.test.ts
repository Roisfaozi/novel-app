import assert from "node:assert/strict";
import test from "node:test";
import {
  countWords,
  estimateReadingTimeMinutes,
  normalizeSlug,
  sanitizeContentHtml,
  toPlainText,
} from "../src/story/story.utils.ts";

test("normalizeSlug strips punctuation and protects reserved route names", () => {
  assert.equal(normalizeSlug("Hello, World!"), "hello-world");
  assert.equal(normalizeSlug("admin"), "admin-item");
  assert.equal(normalizeSlug("   "), "item");
});

test("sanitizeContentHtml removes scripts, inline handlers, and unsafe href values", () => {
  const sanitized = sanitizeContentHtml(
    [
      `<p onclick="evil()">Hello</p>`,
      `<script>alert("x")</script>`,
      `<a href="javascript:alert(1)" style="color:red">bad</a>`,
      `<a href="https://example.com" target="_blank">good</a>`,
    ].join(""),
  );

  assert.equal(sanitized.includes("onclick"), false);
  assert.equal(sanitized.includes("<script"), false);
  assert.equal(sanitized.includes("javascript:"), false);
  assert.match(sanitized, /rel="nofollow noopener noreferrer"/);
  assert.match(sanitized, /<p>Hello<\/p>/);
});

test("plain-text and reading metrics are derived from sanitized prose", () => {
  const html = "<h2>Chapter One</h2><p>Hello<br />world</p><blockquote>Done</blockquote>";
  const text = toPlainText(html);
  const words = countWords(text);

  assert.equal(text, "Chapter One Hello world Done");
  assert.equal(words, 5);
  assert.equal(estimateReadingTimeMinutes(words), 1);
  assert.equal(estimateReadingTimeMinutes(450), 3);
});
