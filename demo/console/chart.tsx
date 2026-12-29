import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

export type Series = { name: string; color: string; values: number[] };
type Props = { label: string; series: Series[]; times: string[]; unit: string; stacked?: boolean; limit?: { value: number; name: string }; table?: boolean; digits?: number };

const niceMax = (v: number) => {
  const p = 10 ** Math.floor(Math.log10(v || 1));
  return [1, 1.2, 1.6, 2, 3, 4, 5, 6, 8, 10].map((m) => m * p).find((m) => m >= v)!;
};
const L = 36, T = 5, B = 15, R = 4;

export function Chart({ label, series, times, unit, stacked, limit, table, digits = 0 }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [{ w, h }, setSize] = useState({ w: 0, h: 0 });
  const [hover, setHover] = useState<number | null>(null);
  const tipId = useId();
  useEffect(() => {
    if (!box.current) return;
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(box.current);
    return () => ro.disconnect();
  }, [table]);

  const n = times.length;
  const fmt = (v: number) => v.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
  const legend = (
    <ul className="con-legend">
      {series.map((s) => <li key={s.name}><i data-kind={stacked ? "area" : "line"} style={{ background: s.color }} />{s.name} <b>{fmt(s.values[n - 1])}</b></li>)}
    </ul>
  );

  if (table) {
    const step = Math.ceil(n / 30);
    const rows = times.map((t, i) => i).filter((i) => (n - 1 - i) % step === 0).reverse();
    return (
      <div className="con-scroll" tabIndex={0} role="group" aria-label={`${label}, table`}>
        <table className="con-table"><thead><tr><th>Time</th>{series.map((s) => <th key={s.name} className="num">{s.name}</th>)}</tr></thead>
          <tbody>{rows.map((i) => <tr key={i}><td>{times[i]}</td>{series.map((s) => <td key={s.name} className="num">{fmt(s.values[i])}</td>)}</tr>)}</tbody></table>
      </div>
    );
  }

  const tops = stacked ? times.map((_, i) => series.reduce((a, s) => a + s.values[i], 0)) : series.flatMap((s) => s.values);
  const max = niceMax(Math.max(...tops, limit?.value ?? 0) * 1.04);
  const x = (i: number) => L + (i / (n - 1)) * (w - L - R);
  const y = (v: number) => h - B - (v / max) * (h - T - B);
  const line = (v: number[]) => v.map((a, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(a).toFixed(1)}`).join("");
  const base = times.map(() => 0);
  const layers = series.map((s) => {
    const low = [...base];
    s.values.forEach((v, i) => (base[i] += v));
    return { ...s, low, high: [...base] };
  });
  const onKey = (e: KeyboardEvent) => {
    const move = { ArrowLeft: -1, ArrowRight: 1, PageUp: -10, PageDown: 10 }[e.key];
    if (e.key === "Escape") return setHover(null);
    if (!move) return;
    e.preventDefault();
    setHover((i) => Math.min(n - 1, Math.max(0, (i ?? n - 1) + move)));
  };

  return (
    <div className="con-chart">
      {legend}
      <div ref={box} className="con-plot" tabIndex={0} role="img" aria-label={`${label}. Arrow keys read values, or use the Table button.`} aria-describedby={tipId}
        onKeyDown={onKey} onFocus={() => setHover((i) => i ?? n - 1)} onBlur={() => setHover(null)} onPointerLeave={() => setHover(null)}
        onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setHover(Math.min(n - 1, Math.max(0, Math.round(((e.clientX - r.left - L) / (w - L - R)) * (n - 1))))); }}>
        {w > 0 && h > 0 && (
          <svg width={w} height={h} aria-hidden="true">
            {[0, 0.5, 1].map((f) => <g key={f}><line x1={L} x2={w - R} y1={y(max * f)} y2={y(max * f)} className={f ? "grid" : "axis"} /><text x={L - 4} y={y(max * f) + (f === 1 ? 7 : 3)} textAnchor="end">{fmt2(max * f)}</text></g>)}
            {[0, 0.25, 0.5, 0.75, 1].map((f) => { const i = Math.round(f * (n - 1)); return <text key={f} x={x(i)} y={h - 3} textAnchor={f === 0 ? "start" : f === 1 ? "end" : "middle"}>{times[i].slice(0, 5)}</text>; })}
            {stacked
              ? layers.map((s) => <g key={s.name}><path d={`${line(s.high)}${s.low.map((_, i) => `L${x(n - 1 - i).toFixed(1)},${y(s.low[n - 1 - i]).toFixed(1)}`).join("")}Z`} fill={s.color} /><path d={line(s.high)} className="gap" /></g>)
              : series.map((s) => <path key={s.name} d={line(s.values)} fill="none" stroke={s.color} strokeWidth={2} strokeLinejoin="round" />)}
            {limit && <><line x1={L} x2={w - R} y1={y(limit.value)} y2={y(limit.value)} className="limit" /><text x={w - R - 2} y={y(limit.value) - 3} textAnchor="end" className="strong">{limit.name}: {limit.value}</text></>}
            {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={T} y2={h - B} className="cross" />}
          </svg>
        )}
        <div id={tipId} className="con-tip" role="status" hidden={hover === null} style={hover === null ? undefined : { left: x(hover) + (hover > n / 2 ? -8 : 8), transform: hover > n / 2 ? "translateX(-100%)" : undefined }}>
          {hover !== null && <><div>{times[hover]}</div>{[...series].reverse().map((s) => <div key={s.name}><i data-kind="line" style={{ background: s.color }} /><b>{fmt(s.values[hover])}{unit}</b> {s.name}</div>)}</>}
        </div>
      </div>
    </div>
  );
}
const fmt2 = (v: number) => (v >= 10000 ? `${v / 1000}K` : v.toLocaleString("en-US"));

export function Spark({ values, width = 56, height = 14 }: { values: number[]; width?: number; height?: number }) {
  const max = Math.max(...values), min = Math.min(...values);
  const pts = values.map((v, i) => `${((i / (values.length - 1)) * (width - 2) + 1).toFixed(1)},${(height - 1.5 - ((v - min) / (max - min || 1)) * (height - 3)).toFixed(1)}`).join(" ");
  return <svg className="con-spark" width={width} height={height} aria-hidden="true"><polyline points={pts} /></svg>;
}
