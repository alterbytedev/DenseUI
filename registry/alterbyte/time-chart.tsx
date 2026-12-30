"use client";
import { useMemo, useState } from "react";
import { Area, CartesianGrid, ComposedChart, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "./button";
import { colored, formatAxis, formatNumber, niceMax, type Series } from "./chart-parts";
import { DataTable } from "./data-table";
import { Panel, type PanelProps } from "./panel";
import { useText } from "./locale";

export type { Series };

export type TimeChartProps = {
  label: string;
  /** Up to 8. More than that is unreadable: group the rest as "Other". */
  series: Series[];
  /** Labels along the bottom, oldest first. */
  times: string[];
  unit?: string;
  digits?: number;
  /** Areas on top of each other, for parts of a whole. Default: lines. */
  stacked?: boolean;
  /** Dashed line for a limit or target. */
  limit?: { value: number; name: string };
  /** Shows the numbers as a table instead. */
  table?: boolean;
  /** Shortens a time for the axis. Default: as given. */
  formatTick?: (time: string) => string;
};

const TABLE_ROWS = 30;

export function TimeChart({ label, series, times, unit = "", digits = 0, stacked, limit, table, formatTick = (time) => time }: TimeChartProps) {
  const { t, locale } = useText();
  const number = (v: number, d: number) => formatNumber(v, d, locale);
  const axis = (v: number) => formatAxis(v, locale);
  const last = times.length - 1;
  const lines = colored(series);
  // Fewer time labels in a narrow chart, so they do not run into each other.
  const [width, setWidth] = useState(600);
  const data = useMemo(() => times.map((time, i) => ({ i, time, ...Object.fromEntries(series.map((s, k) => [`s${k}`, s.values[i]])) })), [times, series]);

  if (table) {
    const step = Math.max(1, Math.ceil(times.length / TABLE_ROWS));
    const rows = times.map((_, i) => i).filter((i) => (last - i) % step === 0).reverse();
    return <DataTable label={label} rows={rows} rowId={String} columns={[
      { id: "time", header: t("Time"), value: (i) => times[i] },
      ...lines.map((s) => ({ id: s.key, header: s.name, align: "end" as const, value: (i: number) => number(s.values[i], digits) })),
    ]} />;
  }

  const tops = stacked ? times.map((_, i) => lines.reduce((sum, s) => sum + s.values[i], 0)) : lines.flatMap((s) => s.values);
  const max = niceMax(tops.reduce((a, b) => Math.max(a, b), limit?.value ?? 0) * 1.03);
  const shares = width < 180 ? [0, 1] : width < 320 ? [0, 0.5, 1] : [0, 0.25, 0.5, 0.75, 1];
  const ticks = [...new Set(shares.map((f) => Math.round(f * last)))];

  return (
    <div className="ab-chart">
      <ul className="ab-legend">
        {lines.map((s) => <li key={s.key}><i data-kind={stacked ? "area" : "line"} style={{ background: s.color }} />{s.name} <b>{last >= 0 ? number(s.values[last], digits) : ""}</b></li>)}
      </ul>
      <div className="ab-plot">
        <ResponsiveContainer width="100%" height="100%" onResize={setWidth}>
          <ComposedChart data={data} margin={{ top: 6, right: 6, bottom: 0, left: 0 }} title={`${label}. ${t("Use the left and right arrow keys to read values.")}`} accessibilityLayer>
            <CartesianGrid vertical={false} stroke="var(--ab-grid)" />
            <XAxis dataKey="i" type="number" domain={[0, Math.max(1, last)]} ticks={ticks} interval={0} height={17} tickLine={false} axisLine={{ stroke: "var(--ab-frame)" }}
              tick={({ x, y, payload }: { x: number | string; y: number | string; payload: { value: number } }) => <text x={x} y={Number(y) + 6} textAnchor={payload.value === 0 ? "start" : payload.value === last ? "end" : "middle"}>{formatTick(times[payload.value] ?? "")}</text>} />
            <YAxis domain={[0, max]} ticks={[0, max / 2, max]} tickFormatter={axis} tick={{ fill: "var(--ab-muted)" }} width={Math.max(30, 8 + 7 * Math.max(axis(max).length, axis(max / 2).length))} axisLine={false} tickLine={false} tickSize={0} tickMargin={4} interval={0} />
            <Tooltip isAnimationActive={false} cursor={{ stroke: "var(--ab-text)" }} content={({ active, label: at }) => active && typeof at === "number" ? (
              <div className="ab-tip">
                <div>{times[at]}</div>
                {(stacked ? [...lines].reverse() : lines).map((s) => <div key={s.key}><i data-kind="line" style={{ background: s.color }} /><b>{number(s.values[at], digits)}{unit}</b> {s.name}</div>)}
              </div>
            ) : null} />
            {lines.map((s) => stacked
              ? <Area key={s.key} dataKey={s.key} name={s.name} stackId="all" type="linear" fill={s.color} fillOpacity={1} stroke="var(--ab-surface)" strokeWidth={1} isAnimationActive={false} activeDot={false} />
              : <Line key={s.key} dataKey={s.key} name={s.name} type="linear" stroke={s.color} strokeWidth={2} strokeLinejoin="round" dot={false} isAnimationActive={false} activeDot={{ r: 4, stroke: "var(--ab-surface)", strokeWidth: 2 }} />)}
            {limit ? <ReferenceLine y={limit.value} stroke="var(--ab-table-text)" strokeWidth={1.5} strokeDasharray="6 4" label={({ viewBox }: { viewBox?: { x?: number; y?: number; width?: number } }) => <text x={(viewBox?.x ?? 0) + (viewBox?.width ?? 0) - 2} y={(viewBox?.y ?? 0) - 4} textAnchor="end" className="ab-limit">{limit.name}: {limit.value.toLocaleString(locale ?? "en-US")}</text>} /> : null}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

/** TimeChart in a Panel, with a button that shows the same numbers as a table. */
export function TimeChartPanel({ title, note, span, className, actions, ...chart }: Pick<PanelProps, "title" | "note" | "span" | "className" | "actions"> & Omit<TimeChartProps, "label" | "table">) {
  const { t } = useText();
  const [table, setTable] = useState(false);
  return (
    <Panel title={title} note={note} span={span} className={className} actions={<>{actions}<Button variant="ghost" aria-pressed={table} aria-label={t("{title}: show as table", { title })} onClick={() => setTable(!table)}>{t(table ? "Chart" : "Table")}</Button></>}>
      <TimeChart label={title} table={table} {...chart} />
    </Panel>
  );
}
