import type { ReactNode } from "react";
import { cx } from "./cx";

export type Column<T> = {
  id: string;
  header: string;
  /** Plain value: shown as is, and used by DataGrid to sort and filter. */
  value: (row: T) => string | number | null | undefined;
  /** Custom content. Default: the value. */
  cell?: (row: T) => ReactNode;
  /** "end" for numbers. */
  align?: "start" | "end";
  /** Monospace, for ids and code. */
  mono?: boolean;
  /** Any CSS width. */
  width?: number | string;
  /** Shares the free width and cuts long text with "...". The full value shows on hover. */
  truncate?: boolean;
  className?: string;
};

export const cellClass = <T,>(c: Column<T>) => cx(c.align === "end" && "ab-end", c.mono && "ab-mono", c.truncate && "ab-cut", c.className);
export const cellTitle = <T,>(c: Column<T>, row: T) => (c.truncate ? String(c.value(row) ?? "") : undefined);

/** Read-only table with the densest rows. For sorting, filters and selection use DataGrid. */
export function DataTable<T>({ label, columns, rows, rowId, empty = "No data", className }: { label: string; columns: Column<T>[]; rows: T[]; rowId: (row: T) => string; empty?: ReactNode; className?: string }) {
  return (
    <div role="group" aria-label={`${label}, table`} tabIndex={0} className={cx("ab-scroll", className)}>
      <table className="ab-table">
        <thead><tr>{columns.map((c) => <th key={c.id} scope="col" className={cx(c.align === "end" && "ab-end", c.className)} style={{ width: c.width }}>{c.header}</th>)}</tr></thead>
        <tbody>
          {rows.length === 0 ? <tr><td colSpan={columns.length} className="ab-empty">{empty}</td></tr> : null}
          {rows.map((row) => <tr key={rowId(row)}>{columns.map((c) => <td key={c.id} title={cellTitle(c, row)} className={cellClass(c)}>{c.cell ? c.cell(row) : c.value(row)}</td>)}</tr>)}
        </tbody>
      </table>
    </div>
  );
}
