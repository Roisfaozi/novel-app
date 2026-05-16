"use client";

import { Badge, Button, cn } from "@app/ui";
import Placeholder from "@tiptap/extension-placeholder";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  Archive,
  Bold,
  Heading2,
  Heading3,
  Italic,
  List,
  ListOrdered,
  LoaderCircle,
  Quote,
  Save,
  Sparkles,
  Strikethrough,
} from "lucide-react";
import Link from "next/link";
import { type ComponentType, useDeferredValue, useState, useTransition } from "react";

interface ChapterEditorProps {
  chapterId?: string;
  initialContent: string;
  initialTitle: string;
  mode: "edit" | "new";
  scheduleHref: string;
  statusLabel: string;
  storyId: string;
}

interface DraftMetrics {
  excerpt: string;
  readingMinutes: number;
  words: number;
}

const RESTRICTED_EDITOR_RULES = [
  "Allowed formatting: headings, bold, italic, strike, quotes, and lists.",
  "No embeds, tables, raw HTML, or image blocks inside chapter prose.",
  "Keep release controls separate so publish timing stays server-authoritative.",
];

export function ChapterEditor({
  chapterId,
  initialContent,
  initialTitle,
  mode,
  scheduleHref,
  statusLabel,
  storyId,
}: ChapterEditorProps) {
  const [title, setTitle] = useState(initialTitle);
  const [metrics, setMetrics] = useState(() => buildDraftMetrics(extractText(initialContent)));
  const [isMetricsPending, startMetricsTransition] = useTransition();
  const deferredMetrics = useDeferredValue(metrics);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        codeBlock: false,
        heading: {
          levels: [2, 3],
        },
        horizontalRule: false,
      }),
      Placeholder.configure({
        emptyEditorClass: "is-editor-empty",
        placeholder:
          "Write the next scene. Keep the hook sharp, the pacing clean, and the release promise obvious.",
      }),
    ],
    content: initialContent,
    editorProps: {
      attributes: {
        class:
          "chapter-editor-content min-h-[360px] rounded-xl border border-hairline bg-canvas px-5 py-4 text-base leading-8 text-body outline-none focus:border-ink [&_h2]:mt-8 [&_h2]:font-display [&_h2]:text-3xl [&_h2]:font-semibold [&_h2]:tracking-[-0.04em] [&_h2]:text-ink [&_h3]:mt-6 [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-ink [&_blockquote]:my-6 [&_blockquote]:border-l-2 [&_blockquote]:border-ink [&_blockquote]:pl-4 [&_blockquote]:italic [&_li]:mt-2 [&_p+p]:mt-4 [&_strong]:font-semibold [&_strong]:text-ink",
      },
    },
    onUpdate: ({ editor: nextEditor }) => {
      startMetricsTransition(() => {
        setMetrics(buildDraftMetrics(nextEditor.getText()));
      });
    },
  });

  const titlePreview = title.trim() || "Untitled chapter";

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
      <div className="space-y-4 rounded-xl border border-hairline bg-canvas p-8 shadow-[0_4px_12px_rgba(0,0,0,0.04)]">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-ink" htmlFor="chapter-title">
            Chapter title
          </label>
          <input
            id="chapter-title"
            className="h-12 w-full rounded-md border border-hairline bg-canvas px-4 text-xl font-semibold text-ink outline-none focus:border-ink focus:ring-1 focus:ring-ink"
            onChange={(event) => setTitle(event.target.value)}
            value={title}
          />
        </div>

        <div className="rounded-xl border border-hairline bg-surface-card p-4">
          <div className="flex flex-wrap items-center gap-2">
            <ToolbarButton
              active={editor?.isActive("bold")}
              disabled={!editor?.can().chain().focus().toggleBold().run()}
              icon={Bold}
              label="Bold"
              onClick={() => editor?.chain().focus().toggleBold().run()}
            />
            <ToolbarButton
              active={editor?.isActive("italic")}
              disabled={!editor?.can().chain().focus().toggleItalic().run()}
              icon={Italic}
              label="Italic"
              onClick={() => editor?.chain().focus().toggleItalic().run()}
            />
            <ToolbarButton
              active={editor?.isActive("strike")}
              disabled={!editor?.can().chain().focus().toggleStrike().run()}
              icon={Strikethrough}
              label="Strike"
              onClick={() => editor?.chain().focus().toggleStrike().run()}
            />
            <ToolbarButton
              active={editor?.isActive("heading", { level: 2 })}
              disabled={!editor?.can().chain().focus().toggleHeading({ level: 2 }).run()}
              icon={Heading2}
              label="Heading 2"
              onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
            />
            <ToolbarButton
              active={editor?.isActive("heading", { level: 3 })}
              disabled={!editor?.can().chain().focus().toggleHeading({ level: 3 }).run()}
              icon={Heading3}
              label="Heading 3"
              onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}
            />
            <ToolbarButton
              active={editor?.isActive("bulletList")}
              disabled={!editor?.can().chain().focus().toggleBulletList().run()}
              icon={List}
              label="Bullet list"
              onClick={() => editor?.chain().focus().toggleBulletList().run()}
            />
            <ToolbarButton
              active={editor?.isActive("orderedList")}
              disabled={!editor?.can().chain().focus().toggleOrderedList().run()}
              icon={ListOrdered}
              label="Numbered list"
              onClick={() => editor?.chain().focus().toggleOrderedList().run()}
            />
            <ToolbarButton
              active={editor?.isActive("blockquote")}
              disabled={!editor?.can().chain().focus().toggleBlockquote().run()}
              icon={Quote}
              label="Quote"
              onClick={() => editor?.chain().focus().toggleBlockquote().run()}
            />
          </div>
          <div className="mt-4 rounded-xl border border-hairline bg-canvas p-2">
            <EditorContent editor={editor} />
          </div>
        </div>
      </div>

      <aside className="space-y-4">
        <div className="rounded-xl border border-hairline bg-surface-card p-6">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold text-ink">Chapter controls</p>
            <Badge variant="outline">{statusLabel}</Badge>
          </div>
          <div className="mt-4 grid gap-3">
            <Button type="button">
              <Save className="size-4" />
              Save draft
            </Button>
            <Button asChild variant="secondary">
              <Link href={scheduleHref}>Open schedule</Link>
            </Button>
            <Button type="button" variant="secondary">
              <Sparkles className="size-4" />
              Publish now
            </Button>
            {mode === "edit" ? (
              <Button type="button" variant="secondary">
                <Archive className="size-4" />
                Archive chapter
              </Button>
            ) : null}
          </div>
          <p className="mt-4 text-sm leading-6 text-muted">
            Story ID: {storyId}
            {chapterId ? ` · Chapter ID: ${chapterId}` : ""}
          </p>
        </div>

        <div className="rounded-xl border border-hairline bg-canvas p-6 shadow-[0_4px_12px_rgba(0,0,0,0.04)]">
          <p className="text-sm font-semibold text-ink">Draft health</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3 xl:grid-cols-1">
            <MetricCard label="Title" value={titlePreview} />
            <MetricCard label="Words" value={deferredMetrics.words.toLocaleString("en-US")} />
            <MetricCard label="Reading time" value={`${deferredMetrics.readingMinutes} min`} />
          </div>
          <p className="mt-4 text-sm leading-6 text-muted">{deferredMetrics.excerpt}</p>
          <div className="mt-4 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-muted-soft">
            {isMetricsPending ? <LoaderCircle className="size-3.5 animate-spin" /> : null}
            <span>{isMetricsPending ? "Refreshing metrics" : "Metrics live"}</span>
          </div>
        </div>

        <div className="rounded-xl border border-hairline bg-surface-card p-6">
          <p className="text-sm font-semibold text-ink">Restricted editor rules</p>
          <ul className="mt-4 space-y-3 text-sm leading-6 text-muted">
            {RESTRICTED_EDITOR_RULES.map((rule) => (
              <li key={rule} className="flex gap-3">
                <span className="mt-2 size-1.5 rounded-full bg-ink" />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-hairline bg-surface-soft p-4">
      <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-soft">{label}</p>
      <p className="mt-2 text-base font-semibold text-ink">{value}</p>
    </div>
  );
}

function ToolbarButton({
  active,
  disabled,
  icon: Icon,
  label,
  onClick,
}: {
  active?: boolean;
  disabled?: boolean;
  icon: ComponentType<{ className?: string }>;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      aria-label={label}
      className={cn(
        "inline-flex h-10 items-center gap-2 rounded-md border px-3 text-sm font-medium transition-colors",
        active
          ? "border-ink bg-canvas text-ink"
          : "border-hairline bg-surface-soft text-muted hover:text-ink",
        disabled ? "cursor-not-allowed opacity-50" : "",
      )}
      disabled={disabled}
      onClick={onClick}
      type="button"
    >
      <Icon className="size-4" />
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

function buildDraftMetrics(text: string): DraftMetrics {
  const words = countWords(text);
  const readingMinutes = Math.max(1, Math.ceil(words / 220));
  const excerpt = text.trim()
    ? `${text.trim().slice(0, 160)}${text.trim().length > 160 ? "..." : ""}`
    : "Start writing to generate a short chapter preview.";

  return {
    excerpt,
    readingMinutes,
    words,
  };
}

function countWords(text: string) {
  const normalized = text.trim();

  if (!normalized) {
    return 0;
  }

  return normalized.split(/\s+/).length;
}

function extractText(markup: string) {
  return markup
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
