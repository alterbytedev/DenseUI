// Shared by the chart components.

export type Series = {
  name: string;
  /** One value per time or category. */
  values: number[];
  /** Default: the next --ab-series color. Set it to keep a series on its color when others are hidden. */
  color?: string;
};

export const niceMax = (v: number) => {
  if (!(v > 0)) return 1;
  const p = 10 ** Math.floor(Math.log10(v));
  return [1, 1.2, 1.6, 2, 3, 4, 5, 6, 8, 10].map((m) => m * p).find((m) => m >= v * 0.9999) ?? 10 * p;
};
export const formatNumber = (v: number, digits: number, locale = "en-US") => v.toLocaleString(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits });
export const formatAxis = (v: number, locale = "en-US") => (v >= 10000 ? `${formatNumber(v / 1000, 0, locale)}K` : v.toLocaleString(locale, { maximumFractionDigits: 2 }));

/** Up to 8 series, each with its key and color. */
export const colored = <T extends { color?: string }>(series: T[]) => series.slice(0, 8).map((s, i) => ({ ...s, key: `s${i}`, color: s.color ?? `var(--ab-series-${i + 1})` }));
