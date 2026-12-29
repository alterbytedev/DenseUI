import { cx } from "./cx";

/** Tiny trend line. Decoration beside a number: always show the value as text too. */
export function Sparkline({ values, width = 44, height = 14, className }: { values: number[]; width?: number; height?: number; className?: string }) {
  if (values.length < 2) return null;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const points = values
    .map((v, i) => `${(1 + (i / (values.length - 1)) * (width - 2)).toFixed(1)},${(height - 1.5 - ((v - min) / (max - min || 1)) * (height - 3)).toFixed(1)}`)
    .join(" ");
  return <svg aria-hidden="true" width={width} height={height} className={cx("ab-spark", className)}><polyline points={points} /></svg>;
}
