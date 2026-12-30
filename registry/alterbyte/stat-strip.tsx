import type { ComponentProps, ReactNode } from "react";
import { cx } from "./cx";
import { Sparkline } from "./sparkline";

/** Key figures, in one of four looks. Put <StatGroup> inside. */
export function StatStrip({ variant = "tables", className, children, "aria-label": label = "Key figures", ...props }: ComponentProps<"section"> & {
  /** "tables": one titled table per group. "grid": one column per figure. "lines": one line of text per group. "problems": figures with a tone first, as a list, then the rest. */
  variant?: "tables" | "grid" | "lines" | "problems";
}) {
  return <section aria-label={label} className={cx("ab-stats", className)} data-variant={variant} {...props}><div>{children}</div></section>;
}

/** One titled table of figures. Put <Stat> inside. */
export function StatGroup({ title, className, children }: { title: string; className?: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={title} className={cx("ab-stat-group", className)}>
      <div aria-hidden="true" className="ab-stat-title">{title}</div>
      <dl>{children}</dl>
    </div>
  );
}

/** One row. `tone` marks a figure that needs attention. Say why in the label or value: the color alone is not read out. */
export function Stat({ label, value, unit, trend, tone, action, onOpen, className }: {
  label: string; value: ReactNode; unit?: ReactNode; trend?: number[]; tone?: "warning" | "critical";
  /** A link or button to deal with it. Only the "problems" variant shows it. */
  action?: ReactNode;
  /** Makes the whole row a button, to go to what is behind the figure. */
  onOpen?: () => void; className?: string;
}) {
  return (
    <div data-tone={tone} className={cx("ab-stat", className)}>
      <dt title={label}>{onOpen ? <button type="button" className="ab-stat-open" onClick={onOpen}>{label}</button> : label}</dt>
      {trend ? <dd className="ab-stat-trend"><Sparkline values={trend} width={36} height={14} /></dd> : null}
      <dd className="ab-stat-value">{value}{unit ? <small>{unit}</small> : null}</dd>
      {action ? <dd className="ab-stat-action">{action}</dd> : null}
    </div>
  );
}
