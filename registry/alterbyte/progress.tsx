"use client";
import { Progress as Base } from "@base-ui/react/progress";
import { cx } from "./cx";

/** How far a task is. `value={null}` when that is not known. */
export function Progress({ label, value, max = 100, text, className }: { label: string; value: number | null; max?: number; text?: string; className?: string }) {
  return (
    <Base.Root value={value} max={max} aria-valuetext={text} className={cx("ab-progress", className)}>
      <Base.Label>{label}</Base.Label>
      <span className="ab-progress-text" aria-hidden="true">{text ?? (value === null ? "" : `${Math.round((value / max) * 100)}%`)}</span>
      <Base.Track className="ab-progress-track"><Base.Indicator className="ab-progress-bar" /></Base.Track>
    </Base.Root>
  );
}
