import { colored, formatNumber } from "./chart-parts";

export type ShareBarProps = {
  label: string;
  /** Parts of one whole, up to 8. */
  items: { name: string; value: number; color?: string }[];
  unit?: string;
  digits?: number;
  /** Number format, such as "id-ID". */
  locale?: string;
};

/** One bar split into parts, with every part's number written below. Use it where a pie would go. */
export function ShareBar({ label, items, unit = "", digits = 0, locale }: ShareBarProps) {
  const parts = colored(items);
  const total = parts.reduce((sum, p) => sum + p.value, 0);
  return (
    <div className="ab-share" role="group" aria-label={label}>
      <div className="ab-share-bar" aria-hidden>
        {parts.filter((p) => p.value > 0).map((p) => <i key={p.key} style={{ flexGrow: p.value, background: p.color }} />)}
      </div>
      <ul>
        {parts.map((p) => (
          <li key={p.key}>
            <i style={{ background: p.color }} aria-hidden />
            <span>{p.name}</span>
            <b>{formatNumber(p.value, digits, locale)}{unit}</b>
            <small>{total > 0 ? formatNumber((p.value / total) * 100, 1, locale) : "0.0"}%</small>
          </li>
        ))}
      </ul>
    </div>
  );
}
