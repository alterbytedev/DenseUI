import type { ComponentProps } from "react";
import { cx } from "./cx";

export type BadgeProps = ComponentProps<"span"> & { tone?: "neutral" | "ok" | "warning" | "critical" | "info" };

export function Badge({ tone = "neutral", className, ...props }: BadgeProps) {
  return <span data-tone={tone} className={cx("ab-badge", className)} {...props} />;
}
