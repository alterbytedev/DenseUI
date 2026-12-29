"use client";
import { useMemo, useState, type KeyboardEvent, type ReactNode } from "react";
import { Menu } from "@base-ui/react/menu";
import {
  columnFilteringFeature, columnVisibilityFeature, createFilteredRowModel, createPaginatedRowModel, createSortedRowModel, globalFilteringFeature,
  rowPaginationFeature, rowSelectionFeature, rowSortingFeature, tableFeatures, useTable, type ColumnDef,
} from "@tanstack/react-table";
import { Button } from "./button";
import { cx } from "./cx";
import { cellClass, cellTitle, type Column } from "./data-table";
import { densityOf } from "./density";
import { Input, Select } from "./form";

export type GridColumn<T> = Column<T> & {
  /** Adds a list above the grid to show only rows with one value. */
  filter?: boolean;
  /** Default: true. */
  sortable?: boolean;
  /** Starts hidden. Users can show it from the Columns menu. */
  hidden?: boolean;
  /** False keeps it out of the Columns menu, so it is always visible. */
  hideable?: boolean;
};

export type DataGridProps<T> = {
  label: string;
  /** Keep this array outside the component or in useMemo. */
  columns: GridColumn<T>[];
  rows: T[];
  /** A stable id from your data, not the row index: selection depends on it. */
  rowId: (row: T) => string;
  /** Row checkboxes. Shift-click selects a range. */
  selectable?: boolean;
  /** Buttons for the selected rows. Rows hidden by a filter are never included. */
  actions?: (selected: T[], clear: () => void) => ReactNode;
  searchable?: boolean;
  searchPlaceholder?: string;
  columnMenu?: boolean;
  /** Rows per page. Leave out to show all rows. Set it for more than a few hundred rows. */
  pageSize?: number;
  pageSizes?: number[];
  defaultSort?: { id: string; desc?: boolean };
  empty?: ReactNode;
  className?: string;
};

const features = tableFeatures({
  rowSortingFeature, sortedRowModel: createSortedRowModel(),
  columnFilteringFeature, globalFilteringFeature, filteredRowModel: createFilteredRowModel(),
  rowPaginationFeature, paginatedRowModel: createPaginatedRowModel(),
  rowSelectionFeature, columnVisibilityFeature,
});
type Value = string | number | undefined;
const compare = (a: Value, b: Value) =>
  typeof a === "number" && typeof b === "number" ? a - b : String(a).localeCompare(String(b), undefined, { numeric: true });
const PAGE_SIZES = [25, 50, 100, 250];

/** Arrow up and down move between the row checkboxes. */
function moveFocus(e: KeyboardEvent<HTMLElement>) {
  const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
  const target = e.target as HTMLElement;
  if (!step || !target.matches("[data-pick]")) return;
  const all = Array.from(e.currentTarget.querySelectorAll<HTMLElement>("[data-pick]"));
  const next = all[all.indexOf(target) + step];
  if (next) { e.preventDefault(); next.focus(); }
}

export function DataGrid<T>({ label, columns, rows, rowId, selectable, actions, searchable = true, searchPlaceholder = "Filter rows...", columnMenu = true, pageSize, pageSizes = PAGE_SIZES, defaultSort, empty = "No rows match", className }: DataGridProps<T>) {
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: pageSize ?? Number.MAX_SAFE_INTEGER });
  const [popupDensity, setPopupDensity] = useState<string>();
  const byId = useMemo(() => new Map(columns.map((c) => [c.id, c])), [columns]);
  const defs = useMemo<ColumnDef<typeof features, T & object>[]>(() => columns.map((c) => ({
    id: c.id,
    accessorFn: (row: T) => c.value(row) ?? undefined,
    enableSorting: c.sortable !== false,
    enableHiding: c.hideable !== false,
    sortDescFirst: c.align === "end",
    sortUndefined: "last" as const,
    sortFn: (a, b, id) => compare(a.getValue<Value>(id), b.getValue<Value>(id)),
    filterFn: (row, id, wanted) => String(row.getValue<Value>(id) ?? "") === wanted,
  })), [columns]);

  const table = useTable({
    features,
    columns: defs,
    data: rows as (T & object)[],
    getRowId: (row) => rowId(row),
    state: { pagination },
    onPaginationChange: setPagination,
    autoResetPageIndex: false, // live data must not throw the reader back to page 1
    enableMultiSort: false,
    enableSortingRemoval: false,
    globalFilterFn: (row, id, text: string) => String(row.getValue<Value>(id) ?? "").toLowerCase().includes(text.toLowerCase()),
    getColumnCanGlobalFilter: () => true,
    initialState: {
      sorting: defaultSort ? [{ id: defaultSort.id, desc: !!defaultSort.desc }] : [],
      columnVisibility: Object.fromEntries(columns.filter((c) => c.hidden).map((c) => [c.id, false])),
    },
  });

  const paged = pageSize !== undefined;
  const pages = Math.max(1, table.getPageCount());
  // Rows went away through a filter or new data: step back to the last page that exists.
  if (paged && pagination.pageIndex >= pages) setPagination({ ...pagination, pageIndex: pages - 1 });
  const firstPage = () => setPagination((p) => ({ ...p, pageIndex: 0 }));

  const shown = table.getRowModel().rows;
  const total = table.getFilteredRowModel().rows.length;
  const selected = table.getFilteredSelectedRowModel().rows;
  const visible = table.getVisibleLeafColumns();
  const from = total ? (paged ? pagination.pageIndex * pagination.pageSize + 1 : 1) : 0;
  const filterable = columns.filter((c) => c.filter);
  const sort = table.state.sorting[0];

  return (
    <div className={cx("ab-grid", className)}>
      <div className="ab-grid-bar">
        {searchable ? <Input type="search" aria-label={`Filter ${label}`} placeholder={searchPlaceholder} value={(table.state.globalFilter as string | undefined) ?? ""} onChange={(e) => { table.setGlobalFilter(e.target.value); firstPage(); }} /> : null}
        {filterable.map((c) => (
          <Select key={c.id} aria-label={c.header} value={(table.getColumn(c.id)?.getFilterValue() as string | undefined) ?? ""} onChange={(e) => { table.getColumn(c.id)?.setFilterValue(e.target.value || undefined); firstPage(); }}>
            <option value="">{c.header}: all</option>
            {[...new Set(rows.map((r) => String(c.value(r) ?? "")))].filter(Boolean).sort().map((v) => <option key={v} value={v}>{v}</option>)}
          </Select>
        ))}
        {actions?.(selected.map((r) => r.original), () => table.setRowSelection({}))}
        <span className="ab-grid-end">
          <span role="status">{selectable ? `${selected.length} selected, ` : ""}{total === rows.length ? `${total} rows` : `${total} of ${rows.length} rows`}</span>
          {columnMenu ? (
            <Menu.Root modal={false}>
              <Menu.Trigger className="ab-btn" onPointerDown={(e) => setPopupDensity(densityOf(e.currentTarget))} onFocus={(e) => setPopupDensity(densityOf(e.currentTarget))}>Columns <span aria-hidden="true">▾</span></Menu.Trigger>
              <Menu.Portal>
                <Menu.Positioner align="end" sideOffset={2} className="ab-positioner">
                  <Menu.Popup data-density={popupDensity} className="ab-popup">
                    {table.getAllLeafColumns().filter((c) => c.getCanHide()).map((c) => (
                      <Menu.CheckboxItem key={c.id} className="ab-menu-item" checked={c.getIsVisible()} disabled={c.getIsVisible() && visible.length === 1} onCheckedChange={(on) => c.toggleVisibility(on)}>
                        <span className="ab-menu-check"><Menu.CheckboxItemIndicator>✓</Menu.CheckboxItemIndicator></span>{byId.get(c.id)?.header}
                      </Menu.CheckboxItem>
                    ))}
                  </Menu.Popup>
                </Menu.Positioner>
              </Menu.Portal>
            </Menu.Root>
          ) : null}
        </span>
      </div>
      <div role="group" aria-label={`${label}, table`} tabIndex={0} className="ab-scroll">
        <table className="ab-table ab-table-grid" onKeyDown={moveFocus}>
          <thead><tr>
            {selectable ? (
              <th scope="col" className="ab-pick"><label>
                <input type="checkbox" data-pick aria-label={paged ? "Select all rows on this page" : "Select all rows"} checked={total > 0 && table.getIsAllPageRowsSelected()} ref={(el) => { if (el) el.indeterminate = table.getIsSomePageRowsSelected() && !table.getIsAllPageRowsSelected(); }} onChange={table.getToggleAllPageRowsSelectedHandler()} />
              </label></th>
            ) : null}
            {visible.map((col) => {
              const c = byId.get(col.id)!;
              const on = sort?.id === col.id;
              return (
                <th key={col.id} scope="col" className={cx(c.align === "end" && "ab-end", c.className)} style={{ width: c.width }} aria-sort={on ? (sort.desc ? "descending" : "ascending") : undefined}>
                  {col.getCanSort() ? <button type="button" onClick={col.getToggleSortingHandler()}>{c.header}{on ? <span aria-hidden="true">{sort.desc ? " ▾" : " ▴"}</span> : null}</button> : <span className="ab-th-text">{c.header}</span>}
                </th>
              );
            })}
          </tr></thead>
          <tbody>
            {shown.length === 0 ? <tr><td colSpan={visible.length + (selectable ? 1 : 0)} className="ab-empty">{empty}</td></tr> : null}
            {shown.map((row) => (
              <tr key={row.id} data-selected={row.getIsSelected() || undefined}>
                {selectable ? <td className="ab-pick"><label><input type="checkbox" data-pick aria-label={`Select ${row.id}`} checked={row.getIsSelected()} onChange={row.getToggleSelectedHandler()} /></label></td> : null}
                {visible.map((col) => { const c = byId.get(col.id)!; return <td key={col.id} title={cellTitle(c, row.original)} className={cellClass(c)}>{c.cell ? c.cell(row.original) : c.value(row.original)}</td>; })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {paged ? (
        <nav aria-label={`${label} pages`} className="ab-grid-pages">
          <Select aria-label="Rows per page" value={pagination.pageSize} onChange={(e) => setPagination({ pageIndex: 0, pageSize: Number(e.target.value) })}>
            {[...new Set([...pageSizes, pageSize])].sort((a, b) => a - b).map((n) => <option key={n} value={n}>{n} per page</option>)}
          </Select>
          <span>{from}–{Math.min(from + shown.length - 1, total)} of {total}</span>
          <Button aria-label="First page" disabled={!table.getCanPreviousPage()} onClick={firstPage}>«</Button>
          <Button aria-label="Previous page" disabled={!table.getCanPreviousPage()} onClick={() => table.previousPage()}>‹</Button>
          <span>Page {pagination.pageIndex + 1} of {pages}</span>
          <Button aria-label="Next page" disabled={!table.getCanNextPage()} onClick={() => table.nextPage()}>›</Button>
          <Button aria-label="Last page" disabled={!table.getCanNextPage()} onClick={() => setPagination((p) => ({ ...p, pageIndex: pages - 1 }))}>»</Button>
        </nav>
      ) : null}
    </div>
  );
}
