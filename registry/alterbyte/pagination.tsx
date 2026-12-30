"use client";
import { cx } from "./cx";
import { useText } from "./locale";

export type PaginationProps = {
  /** Page shown, from 1. */
  page: number;
  /** Number of pages. */
  pages: number;
  onPageChange: (page: number) => void;
  /** Pages shown on each side of the current one. */
  siblings?: number;
  label?: string;
  className?: string;
};

/** Page numbers with previous and next. DataGrid has its own: use this for lists and cards. */
export function Pagination({ page, pages, onPageChange, siblings = 1, label = "Pagination", className }: PaginationProps) {
  const { t } = useText();
  // Always the same number of slots, so the buttons do not move under the pointer.
  const slots = siblings * 2 + 5;
  const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
  const edge = siblings * 2 + 3;
  const shown: (number | null)[] = pages <= slots ? range(1, pages)
    : page <= siblings + 3 ? [...range(1, edge), null, pages]
    : page >= pages - siblings - 2 ? [1, null, ...range(pages - edge + 1, pages)]
    : [1, null, ...range(page - siblings, page + siblings), null, pages];
  return (
    <nav aria-label={t(label)} className={cx("ab-pagination", className)}>
      <button type="button" className="ab-btn" aria-label={t("Previous page")} disabled={page <= 1} onClick={() => onPageChange(page - 1)}>‹</button>
      {shown.map((n, i) => n === null
        ? <span key={`gap-${i}`} aria-hidden="true">…</span>
        : <button key={n} type="button" className="ab-btn" data-variant={n === page ? "primary" : undefined} aria-current={n === page ? "page" : undefined} aria-label={t("Page {n}", { n })} onClick={() => onPageChange(n)}>{n}</button>)}
      <button type="button" className="ab-btn" aria-label={t("Next page")} disabled={page >= pages} onClick={() => onPageChange(page + 1)}>›</button>
    </nav>
  );
}
