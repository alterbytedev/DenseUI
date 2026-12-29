import type { ReactNode } from "react";
import { cx } from "./cx";

export type Tone = "ok" | "warning" | "critical" | "neutral";
const NAMES: Record<Tone, string> = { ok: "OK", warning: "Warning", critical: "Critical", neutral: "Unknown" };
const MARKS: Record<Tone, string> = { ok: "✓", warning: "!", critical: "!", neutral: "–" };

/** Small status mark. The shape changes too, so it does not depend on color. */
export function StatusDot({ tone, label = NAMES[tone], className }: { tone: Tone; label?: string; className?: string }) {
  return <span role="img" aria-label={label} data-tone={tone} className={cx("ab-dot", className)}>{MARKS[tone]}</span>;
}

/** Status word for a table cell, with a mark in front. */
export function StatusText({ tone, className, children }: { tone: Tone; className?: string; children: ReactNode }) {
  return (
    <span data-tone={tone} className={cx("ab-status", className)}>
      {tone === "neutral" ? null : <span aria-hidden="true">{tone === "ok" ? "●" : "▲"}</span>}
      {children}
    </span>
  );
}
