import { cx } from "./cx";

export type MeterProps = {
  /** From 0 to max. */
  value: number;
  max?: number;
  /** Turns amber at or above this share of max, in percent. */
  warnAt?: number;
  /** Turns red at or above this share of max, in percent. */
  criticalAt?: number;
  /** Text beside the bar. Default: the percentage. */
  text?: string;
  className?: string;
};

/** How full something is. The number is always shown, so the bar itself is hidden from screen readers. */
export function Meter({ value, max = 100, warnAt = 80, criticalAt = 92, text, className }: MeterProps) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <span data-tone={pct >= criticalAt ? "critical" : pct >= warnAt ? "warning" : undefined} className={cx("ab-meter", className)}>
      <span aria-hidden="true" className="ab-meter-track"><i style={{ width: `${pct}%` }} /></span>
      <span className="ab-meter-text">{text ?? `${pct.toFixed(1)}%`}</span>
    </span>
  );
}

/** Bar for comparing rows, with no track: 100% is the longest row, not a limit. */
export function BarValue({ value, max, text, className }: { value: number; max: number; text: string; className?: string }) {
  return (
    <span className={cx("ab-meter", className)}>
      <span aria-hidden="true" className="ab-meter-bar"><i style={{ width: `${max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0}%` }} /></span>
      <span className="ab-meter-text">{text}</span>
    </span>
  );
}
