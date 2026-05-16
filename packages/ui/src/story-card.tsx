import { BookMarked, Clock3, Sparkles } from "lucide-react";
import type * as React from "react";
import { Badge } from "./badge";
import { Button } from "./button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "./card";
import { cn } from "./lib/utils";

export interface StoryCardTag {
  label: string;
}

export interface StoryCardProps extends React.HTMLAttributes<HTMLDivElement> {
  authorName: string;
  chapterCount: number;
  description: string;
  href: string;
  statusLabel: string;
  tags?: StoryCardTag[];
  title: string;
  updatedLabel: string;
}

export function StoryCard({
  authorName,
  chapterCount,
  className,
  description,
  href,
  statusLabel,
  tags = [],
  title,
  updatedLabel,
  ...props
}: StoryCardProps) {
  return (
    <Card
      className={cn(
        "flex h-full flex-col rounded-xl border border-hairline bg-canvas p-0 shadow-[0_4px_12px_rgba(0,0,0,0.04)]",
        className,
      )}
      {...props}
    >
      <CardHeader className="gap-4 border-b border-hairline-soft p-6">
        <div className="flex items-center justify-between gap-3">
          <Badge className="bg-surface-card text-ink">{statusLabel}</Badge>
          <span className="text-xs font-medium uppercase tracking-[0.16em] text-muted-soft">
            {updatedLabel}
          </span>
        </div>
        <div className="space-y-2">
          <CardTitle className="font-display text-[28px] leading-[1.1] tracking-[-0.04em] text-ink">
            {title}
          </CardTitle>
          <p className="text-sm text-muted">by {authorName}</p>
        </div>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-5 p-6">
        <p className="line-clamp-4 text-sm leading-6 text-body">{description}</p>
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <Badge
              key={tag.label}
              className="rounded-full bg-surface-card px-3 py-1 text-xs text-ink"
            >
              {tag.label}
            </Badge>
          ))}
        </div>
        <div className="grid gap-3 text-sm text-muted sm:grid-cols-2">
          <div className="flex items-center gap-2">
            <BookMarked className="h-4 w-4 text-ink" />
            <span>{chapterCount} chapters</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock3 className="h-4 w-4 text-ink" />
            <span>Updated {updatedLabel}</span>
          </div>
        </div>
      </CardContent>
      <CardFooter className="justify-between border-t border-hairline-soft p-6 pt-5">
        <div className="flex items-center gap-2 text-sm text-muted">
          <Sparkles className="h-4 w-4 text-ink" />
          <span>Reader favorite</span>
        </div>
        <Button asChild>
          <a href={href}>Open Story</a>
        </Button>
      </CardFooter>
    </Card>
  );
}
