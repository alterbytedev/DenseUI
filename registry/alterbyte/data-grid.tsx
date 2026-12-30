"use client";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import {
  columnFilteringFeature, columnVisibilityFeature, createFilteredRowModel, createPaginatedRowModel, createSortedRowModel, globalFilteringFeature,
  rowPaginationFeature, rowSelectionFeature, rowSortingFeature, tableFeatures, useTable, type ColumnDef, type RowSelectionState, type SortingState, type Updater,
} from "@tanstack/react-table";
import { Button } from "./button";
import { cx } from "./cx";
import { cellClass, cellTitle, type Column } from "./data-table";
import { Input, Select } from "./form";
import { Menu, MenuCheckboxItem, MenuContent, MenuTrigger } from "./menu";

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

/** What a server-side grid asks for. */
export type GridQuery = {
  /** Starts at 1. */
  page: number;
  pageSize: number;
  sort?: { id: string; desc: boolean };
  search: string;
  /** Column id to the chosen value. Columns with no choice are left out. */
  filters: Record<string, string>;
};

export type GridServer = {
  /** Rows that match the query, on all pages. */
  total: number;
  query: GridQuery;
  /** Fetch the rows for this query, then pass them back with it. */
  onQueryChange: (query: GridQuery) => void;
  /** Dims the rows while new ones are on the way. */
  loading?: boolean;
  /** Why the last fetch failed. The rows from before stay. */
  error?: ReactNode;
  /** Adds a Retry button beside the error. */
  onRetry?: () => void;
  /** Choices for columns with `filter`: the grid only has one page to read them from. */
  filterOptions?: Record<string, string[]>;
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
  /** Buttons for the selected rows. Rows hidden by a filter, or on another server page, are never included. */
  actions?: (selected: T[], clear: () => void) => ReactNode;
  searchable?: boolean;
  searchPlaceholder?: string;
  columnMenu?: boolean;
  /** Rows per page. Leave out to show all rows. Set it for more than a few hundred rows. */
  pageSize?: number;
  pageSizes?: number[];
  defaultSort?: { id: string; desc?: boolean };
  /** Sorting, filtering and pages are done by you: `rows` is one page. `pageSize` and `defaultSort` then come from `server.query`. */
  server?: GridServer;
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
const SEARCH_DELAY = 300;

/** The search box of a server grid: it shows each key at once and asks a little later. */
function useServerSearch(server: GridServer | undefined) {
  const given = server?.query.search ?? "";
  const [draft, setDraft] = useState(given);
  const [seen, setSeen] = useState(given);
  const [sent, setSent] = useState(given);
  // A search set from outside, for example by the Back button, replaces what is typed.
  if (given !== seen) {
    setSeen(given);
    if (given !== sent) { setDraft(given); setSent(given); }
  }
  const latest = useRef(server);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => { latest.current = server; });
  useEffect(() => () => clearTimeout(timer.current), [given]);

  const ask = (patch: Partial<GridQuery>, search = draft) => {
    clearTimeout(timer.current);
    const now = latest.current;
    if (!now) return;
    setSent(search);
    now.onQueryChange({ ...now.query, page: 1, ...patch, search });
  };
  const type = (text: string) => {
    setDraft(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => ask({}, text), SEARCH_DELAY);
  };
  return { draft, type, ask };
}

/** Arrow up and down move between the row checkboxes. */
function moveFocus(e: KeyboardEvent<HTMLElement>) {
  const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
  const target = e.target as HTMLElement;
  if (!step || !target.matches("[data-pick]")) return;
  const all = Array.from(e.currentTarget.querySelectorAll<HTMLElement>("[data-pick]"));
  const next = all[all.indexOf(target) + step];
  if (next) { e.preventDefault(); next.focus(); }
}

export function DataGrid<T>({ label, columns, rows, rowId, selectable, actions, searchable = true, searchPlaceholder = "Filter rows...", columnMenu = true, pageSize, pageSizes = PAGE_SIZES, defaultSort, server, empty = "No rows match", className }: DataGridProps<T>) {
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: pageSize ?? Number.MAX_SAFE_INTEGER });
  const search = useServerSearch(server);
  const query = server?.query;
  // A selection belongs to one view: on a server grid it is dropped when the query changes.
  const view = query ? JSON.stringify(query) : "";
  const [picked, setPicked] = useState<{ view: string; rows: RowSelectionState }>({ view, rows: {} });
  if (picked.view !== view) setPicked({ view, rows: {} });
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
    state: {
      pagination: query ? { pageIndex: query.page - 1, pageSize: query.pageSize } : pagination,
      rowSelection: picked.view === view ? picked.rows : {},
      ...(query ? { sorting: query.sort ? [query.sort] : [], globalFilter: query.search, columnFilters: Object.entries(query.filters).map(([id, value]) => ({ id, value })) } : {}),
    },
    onRowSelectionChange: (next: Updater<RowSelectionState>) => setPicked((old) => ({ view, rows: typeof next === "function" ? next(old.view === view ? old.rows : {}) : next })),
    // Left out, not set to undefined, so the table keeps its own handling in the browser.
    ...(query ? { onSortingChange: (next: Updater<SortingState>) => search.ask({ sort: (typeof next === "function" ? next(query.sort ? [query.sort] : []) : next)[0] }) } : { onPaginationChange: setPagination }),
    manualPagination: !!query,
    manualSorting: !!query,
    manualFiltering: !!query,
    rowCount: server?.total,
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

  const paged = !!query || pageSize !== undefined;
  const { pageIndex, pageSize: size } = query ? { pageIndex: query.page - 1, pageSize: query.pageSize } : pagination;
  const pages = Math.max(1, query ? Math.ceil(server.total / size) : table.getPageCount());
  // Rows went away through a filter or new data: step back to the last page that exists.
  if (!query && paged && pageIndex >= pages) setPagination({ ...pagination, pageIndex: pages - 1 });
  // On a server grid that is for the caller to do, and only once the total is known.
  const past = !!server && !server.loading && !server.error && server.total > 0 && server.query.page > pages;
  useEffect(() => { if (past) search.ask({ page: pages }); });
  const goTo = (index: number) => (query ? search.ask({ page: index + 1 }) : setPagination((p) => ({ ...p, pageIndex: index })));
  const firstPage = () => goTo(0);

  const shown = table.getRowModel().rows;
  const total = server ? server.total : table.getFilteredRowModel().rows.length;
  const selected = server ? table.getSelectedRowModel().rows : table.getFilteredSelectedRowModel().rows;
  const visible = table.getVisibleLeafColumns();
  const from = total ? pageIndex * (paged ? size : 0) + 1 : 0;
  const filterable = columns.filter((c) => c.filter);
  const sort = table.state.sorting[0];
  const count = (n: number) => (server ? n.toLocaleString("en-US") : String(n));
  const searchText = query ? search.draft : ((table.state.globalFilter as string | undefined) ?? "");
  const onSearch = (text: string) => { if (query) search.type(text); else { table.setGlobalFilter(text); firstPage(); } };
  const filterValue = (id: string) => (query ? query.filters[id] : (table.getColumn(id)?.getFilterValue() as string | undefined)) ?? "";
  const onFilter = (id: string, value: string) => {
    if (!query) { table.getColumn(id)?.setFilterValue(value || undefined); firstPage(); return; }
    const filters = { ...query.filters, [id]: value };
    if (!value) delete filters[id];
    search.ask({ filters });
  };
  const options = (c: GridColumn<T>) => {
    if (!server) return [...new Set(rows.map((r) => String(c.value(r) ?? "")))].filter(Boolean).sort();
    const given = server.filterOptions?.[c.id] ?? [];
    const chosen = server.query.filters[c.id];
    return chosen && !given.includes(chosen) ? [chosen, ...given] : given;
  };

  return (
    <div className={cx("ab-grid", className)}>
      <div className="ab-grid-bar">
        {searchable ? <Input type="search" aria-label={`Filter ${label}`} placeholder={searchPlaceholder} value={searchText} onChange={(e) => onSearch(e.target.value)} /> : null}
        {filterable.map((c) => (
          <Select key={c.id} aria-label={c.header} value={filterValue(c.id)} onChange={(e) => onFilter(c.id, e.target.value)}>
            <option value="">{c.header}: all</option>
            {options(c).map((v) => <option key={v} value={v}>{v}</option>)}
          </Select>
        ))}
        {actions?.(selected.map((r) => r.original), () => table.setRowSelection({}))}
        <span className="ab-grid-end">
          <span role="status">{selectable ? `${selected.length} selected, ` : ""}{server?.loading ? "Loading..." : server || total === rows.length ? `${count(total)} rows` : `${total} of ${rows.length} rows`}</span>
          {columnMenu ? (
            <Menu>
              <MenuTrigger>Columns</MenuTrigger>
              <MenuContent align="end">
                {table.getAllLeafColumns().filter((c) => c.getCanHide()).map((c) => (
                  <MenuCheckboxItem key={c.id} checked={c.getIsVisible()} disabled={c.getIsVisible() && visible.length === 1} onCheckedChange={(on) => c.toggleVisibility(on)}>{byId.get(c.id)?.header}</MenuCheckboxItem>
                ))}
              </MenuContent>
            </Menu>
          ) : null}
        </span>
      </div>
      {server?.error ? <div role="alert" className="ab-grid-error"><span>{server.error}</span>{server.onRetry ? <Button onClick={server.onRetry}>Retry</Button> : null}</div> : null}
      <div role="group" aria-label={`${label}, table`} tabIndex={0} className="ab-scroll" aria-busy={server?.loading || undefined}>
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
            {shown.length === 0 ? <tr><td colSpan={visible.length + (selectable ? 1 : 0)} className="ab-empty">{server?.loading ? "Loading..." : empty}</td></tr> : null}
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
          <Select aria-label="Rows per page" value={size} onChange={(e) => (query ? search.ask({ pageSize: Number(e.target.value) }) : setPagination({ pageIndex: 0, pageSize: Number(e.target.value) }))}>
            {[...new Set([...pageSizes, query ? size : pageSize!])].sort((a, b) => a - b).map((n) => <option key={n} value={n}>{n} per page</option>)}
          </Select>
          <span>{count(from)}–{count(Math.min(from + shown.length - 1, total))} of {count(total)}</span>
          <Button aria-label="First page" disabled={pageIndex === 0} onClick={firstPage}>«</Button>
          <Button aria-label="Previous page" disabled={pageIndex === 0} onClick={() => goTo(pageIndex - 1)}>‹</Button>
          <span>Page {count(pageIndex + 1)} of {count(pages)}</span>
          <Button aria-label="Next page" disabled={pageIndex >= pages - 1} onClick={() => goTo(pageIndex + 1)}>›</Button>
          <Button aria-label="Last page" disabled={pageIndex >= pages - 1} onClick={() => goTo(pages - 1)}>»</Button>
        </nav>
      ) : null}
    </div>
  );
}
