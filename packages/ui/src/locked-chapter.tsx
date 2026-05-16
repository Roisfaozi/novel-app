import { LockKeyhole, Sparkles } from "lucide-react";
import type * as React from "react";
import { Button } from "./button";
import { Card, CardContent, CardHeader, CardTitle } from "./card";
import { cn } from "./lib/utils";

export interface LockedChapterProps extends React.HTMLAttributes<HTMLDivElement> {
  ctaHref?: string;
  eyebrow?: string;
  message: string;
  title?: string;
}

export function LockedChapter({
  className,
  ctaHref = "/auth/register",
  eyebrow = "Early access",
  message,
  title = "This chapter is locked",
  ...props
}: LockedChapterProps) {
  return (
    <Card
      className={cn(
        "rounded-xl border border-hairline bg-surface-card p-0 shadow-[0_4px_12px_rgba(0,0,0,0.04)]",
        className,
      )}
      {...props}
    >
      <CardHeader className="gap-4 border-b border-hairline-soft p-8">
        <div className="flex items-center gap-3 text-xs font-medium uppercase tracking-[0.16em] text-muted-soft">
          <LockKeyhole className="h-4 w-4 text-ink" />
          <span>{eyebrow}</span>
        </div>
        <CardTitle className="font-display text-[32px] leading-[1.05] tracking-[-0.04em] text-ink">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6 p-8">
        <p className="max-w-2xl text-base leading-7 text-body">{message}</p>
        <div className="flex flex-wrap items-center gap-3">
          <Button asChild>
            <a href={ctaHref}>Create Reader Account</a>
          </Button>
          <div className="flex items-center gap-2 text-sm text-muted">
            <Sparkles className="h-4 w-4 text-ink" />
            <span>Author pass and test grants unlock this chapter later.</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
