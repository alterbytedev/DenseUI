"use client";
import { useMemo, useState } from "react";
import { Bar, BarChart as Chart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "./button";
import { colored, formatAxis, formatNumber, niceMax, type Series } from "./chart-parts";
import { DataTable } from "./data-table";
import { Panel, type PanelProps } from "./panel";
import { useText } from "./locale";

export type BarChartProps = {
  label: string;
  /** What each group of bars stands for. */
  categories: string[];
  /** Up to 8. Values are zero or more. */
  series: Series[];
  unit?: string;
  digits?: number;
  /** Segments of one bar, for parts of a whole. Default: bars side by side. */
  stacked?: boolean;
  /** Bars that run to the right, for long category names. One series gets its values written. */
  horizontal?: boolean;
  /** Shows the numbers as a table instead. */
  table?: boolean;
};

export function BarChart({ label, categories, series, unit = "", digits = 0, stacked, horizontal, table }: BarChartProps) {
  const { t, locale } = useText();
  const number = (v: number, d: number) => formatNumber(v, d, locale);
  const axis = (v: number) => formatAxis(v, locale);
  const bars = colored(series);
  const data = useMemo(() => categories.map((name, i) => ({ i, name, ...Object.fromEntries(series.map((s, k) => [`s${k}`, s.values[i]])) })), [categories, series]);

  if (table) {
    return <DataTable label={label} rows={categories.map((_, i) => i)} rowId={String} columns={[
      { id: "name", header: t("Name"), value: (i) => categories[i] },
      ...bars.map((s) => ({ id: s.key, header: s.name, align: "end" as const, value: (i: number) => number(s.values[i], digits) })),
    ]} />;
  }

  const tops = stacked ? categories.map((_, i) => bars.reduce((sum, s) => sum + s.values[i], 0)) : bars.flatMap((s) => s.values);
  const max = niceMax(tops.reduce((a, b) => Math.max(a, b), 0) * 1.03);
  const written = horizontal && bars.length === 1;
  const names = Math.min(160, 10 + 7 * categories.reduce((n, c) => Math.max(n, c.length), 0));
  // Recharts writes its own grey on labels as an inline style, so the color has to be passed in.
  const text = { fill: "var(--ab-muted)" };
  const ticks = { tick: text, tickSize: 0, tickMargin: 4 };
  const values = { ...ticks, type: "number" as const, domain: [0, max], ticks: [0, max / 2, max], tickFormatter: axis, axisLine: false, tickLine: false, interval: 0 as const };
  const groups = { ...ticks, type: "category" as const, dataKey: "name", tickLine: false, axisLine: { stroke: "var(--ab-frame)" } };

  return (
    <div className="ab-chart">
      {bars.length > 1 ? <ul className="ab-legend">{bars.map((s) => <li key={s.key}><i style={{ background: s.color }} />{s.name}</li>)}</ul> : null}
      <div className="ab-plot">
        <ResponsiveContainer width="100%" height="100%">
          <Chart data={data} layout={horizontal ? "vertical" : "horizontal"} margin={{ top: 6, right: written ? 44 : 10, bottom: 0, left: 0 }} barGap={2} barCategoryGap="20%" title={`${label}. ${t("Use the left and right arrow keys to read values.")}`} accessibilityLayer>
            <CartesianGrid horizontal={!horizontal} vertical={!!horizontal} stroke="var(--ab-grid)" />
            {horizontal
              ? <><XAxis {...values} height={17} /><YAxis {...groups} width={names} interval={0} /></>
              : <><XAxis {...groups} height={17} /><YAxis {...values} width={Math.max(30, 8 + 7 * Math.max(axis(max).length, axis(max / 2).length))} /></>}
            <Tooltip isAnimationActive={false} cursor={{ fill: "var(--ab-hover)" }} content={({ active, payload }) => {
              // By position: two categories may have the same name.
              const i = (payload?.[0]?.payload as { i: number } | undefined)?.i;
              return active && i !== undefined ? (
                <div className="ab-tip">
                  <div>{categories[i]}</div>
                  {bars.map((s) => <div key={s.key}><i style={{ background: s.color }} /><b>{number(s.values[i], digits)}{unit}</b> {s.name}</div>)}
                </div>
              ) : null;
            }} />
            {bars.map((s) => (
              <Bar key={s.key} dataKey={s.key} name={s.name} stackId={stacked ? "all" : undefined} fill={s.color} maxBarSize={24} isAnimationActive={false}
                stroke={stacked ? "var(--ab-surface)" : undefined} strokeWidth={stacked ? 1 : 0}
                radius={stacked ? 0 : horizontal ? [0, 3, 3, 0] : [3, 3, 0, 0]}>
                {written ? <LabelList dataKey={s.key} position="right" fill="var(--ab-muted)" formatter={(v) => number(Number(v), digits)} /> : null}
              </Bar>
            ))}
          </Chart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

/** BarChart in a Panel, with a button that shows the same numbers as a table. */
export function BarChartPanel({ title, note, span, className, actions, ...chart }: Pick<PanelProps, "title" | "note" | "span" | "className" | "actions"> & Omit<BarChartProps, "label" | "table">) {
  const { t } = useText();
  const [table, setTable] = useState(false);
  return (
    <Panel title={title} note={note} span={span} className={className} actions={<>{actions}<Button variant="ghost" aria-pressed={table} aria-label={t("{title}: show as table", { title })} onClick={() => setTable(!table)}>{t(table ? "Chart" : "Table")}</Button></>}>
      <BarChart label={title} table={table} {...chart} />
    </Panel>
  );
}
