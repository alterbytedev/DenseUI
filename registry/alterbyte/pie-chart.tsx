"use client";
import type { ReactNode } from "react";
import { colored, formatNumber } from "./chart-parts";
import { useText } from "./locale";

export type PieChartProps = {
  label: string;
  /** Parts of one whole, up to 8. Values are zero or more. */
  items: { name: string; value: number; color?: string }[];
  unit?: string;
  digits?: number;
  /** A ring with room in the middle. */
  donut?: boolean;
  /** Text in the middle of a donut. Default: the total. */
  center?: ReactNode;
};

const point = (share: number, radius: number) => {
  const angle = share * 2 * Math.PI - Math.PI / 2;
  return `${(50 + radius * Math.cos(angle)).toFixed(3)} ${(50 + radius * Math.sin(angle)).toFixed(3)}`;
};

/** A pie or donut with every part's number beside it, so nothing depends on color or angle alone. */
export function PieChart({ label, items, unit = "", digits = 0, donut, center }: PieChartProps) {
  const { locale } = useText();
  const parts = colored(items);
  const total = parts.reduce((sum, p) => sum + Math.max(0, p.value), 0);
  const number = (v: number, d = digits) => formatNumber(v, d, locale);
  const outer = 50, inner = donut ? 32 : 0;
  let before = 0;
  return (
    <div className="ab-pie" role="group" aria-label={label}>
      <div className="ab-pie-plot">
        <svg viewBox="0 0 100 100" aria-hidden="true">
          {total <= 0 ? <circle cx="50" cy="50" r={(outer + inner) / 2} fill="none" stroke="var(--ab-line)" strokeWidth={outer - inner} /> : parts.filter((p) => p.value > 0).map((p) => {
            const from = before / total;
            before += p.value;
            // A whole circle cannot be one arc: stop just short of it.
            const to = Math.min(before / total, from + 0.99999);
            const big = to - from > 0.5 ? 1 : 0;
            const d = `M ${point(from, outer)} A ${outer} ${outer} 0 ${big} 1 ${point(to, outer)} ` + (inner ? `L ${point(to, inner)} A ${inner} ${inner} 0 ${big} 0 ${point(from, inner)} Z` : "L 50 50 Z");
            return <path key={p.key} d={d} fill={p.color} stroke="var(--ab-surface)" strokeWidth="0.8"><title>{`${p.name}: ${number(p.value)}${unit}`}</title></path>;
          })}
        </svg>
        {donut ? <b className="ab-pie-center">{center ?? `${number(total)}${unit}`}</b> : null}
      </div>
      <ul>
        {parts.map((p) => (
          <li key={p.key}>
            <i style={{ background: p.color }} aria-hidden />
            <span>{p.name}</span>
            <b>{number(p.value)}{unit}</b>
            <small>{number(total > 0 ? (Math.max(0, p.value) / total) * 100 : 0, 1)}%</small>
          </li>
        ))}
      </ul>
    </div>
  );
}
