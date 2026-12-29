import type { ComponentProps, ReactNode } from "react";
import { cx } from "./cx";
import { Sparkline } from "./sparkline";

/** One row of key figures that wraps on small screens. Put <Stat> inside. */
export function StatStrip({ className, children, "aria-label": label = "Key figures", ...props }: ComponentProps<"section">) {
  return <section aria-label={label} className={cx("ab-stats", className)} {...props}><dl>{children}</dl></section>;
}

/** `tone` marks a figure that needs attention. Say why in the label or value: the color alone is not read out. */
export function Stat({ label, value, unit, trend, tone, className }: { label: string; value: ReactNode; unit?: ReactNode; trend?: number[]; tone?: "warning" | "critical"; className?: string }) {
  return (
    <div data-tone={tone} className={cx("ab-stat", className)}>
      <dt title={label}>{label}</dt>
      <dd>{value}{unit ? <small>{unit}</small> : null}</dd>
      {trend ? <dd className="ab-stat-trend"><Sparkline values={trend} width={36} height={16} /></dd> : null}
    </div>
  );
}
