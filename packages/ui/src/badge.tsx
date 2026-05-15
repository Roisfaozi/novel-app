import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import { cn } from "./lib/utils.js";

export const badgeVariants = cva(
  "inline-flex items-center rounded-full px-3 py-0.5 text-[13px] font-medium",
  {
    variants: {
      variant: {
        default: "bg-surface-card text-ink",
        orange: "bg-badge-orange/20 text-badge-orange",
        pink: "bg-badge-pink/20 text-badge-pink",
        violet: "bg-badge-violet/20 text-badge-violet",
        emerald: "bg-badge-emerald/20 text-badge-emerald",
        outline: "border border-hairline text-ink",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant, ...props }, ref) => (
    <span ref={ref} className={cn(badgeVariants({ variant, className }))} {...props} />
  ),
);
Badge.displayName = "Badge";
