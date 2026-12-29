"use client";
import { useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "./cx";
import { Input } from "./form";

export type TreeNode = {
  id: string;
  label: string;
  /** Before the label, for example a StatusDot. */
  icon?: ReactNode;
  /** At the right end, for example a count. */
  note?: ReactNode;
  children?: TreeNode[];
  /** False for a plain group: a click opens and closes it. Default: true. */
  selectable?: boolean;
};

export type TreeProps = {
  label: string;
  nodes: TreeNode[];
  selected?: string;
  onSelect?: (id: string) => void;
  /** Ids open at the start. Default: all. */
  defaultExpanded?: string[];
  /** Shows a filter box above the tree. */
  searchable?: boolean;
  searchPlaceholder?: string;
  className?: string;
};

type Row = { node: TreeNode; level: number; parent?: string; index: number; count: number; open?: boolean; indent: boolean };

const parentsOf = (nodes: TreeNode[]): string[] => nodes.flatMap((n) => (n.children?.length ? [n.id, ...parentsOf(n.children)] : []));
const prune = (nodes: TreeNode[], text: string): TreeNode[] =>
  nodes.flatMap((n) => {
    if (n.label.toLowerCase().includes(text)) return [n];
    const children = prune(n.children ?? [], text);
    return children.length ? [{ ...n, children }] : [];
  });

/** Resource tree. Keys: arrows, Home, End, Enter or Space, and typing the first letters. */
export function Tree({ label, nodes, selected, onSelect, defaultExpanded, searchable, searchPlaceholder = "Filter...", className }: TreeProps) {
  // Store what the user closed, so nodes that arrive later start open, like the rest.
  const [closed, setClosed] = useState<Set<string>>(() => new Set(defaultExpanded ? parentsOf(nodes).filter((id) => !defaultExpanded.includes(id)) : []));
  const [filter, setFilter] = useState("");
  const [focused, setFocused] = useState<string>();
  const root = useRef<HTMLDivElement>(null);
  const typed = useRef({ text: "", at: 0 });

  const text = filter.trim().toLowerCase();
  const rows = useMemo(() => {
    const out: Row[] = [];
    const walk = (list: TreeNode[], level: number, parent?: string) => {
      const indent = list.some((n) => n.children?.length);
      list.forEach((node, i) => {
        const open = node.children?.length ? !!text || !closed.has(node.id) : undefined;
        out.push({ node, level, parent, index: i + 1, count: list.length, open, indent });
        if (open) walk(node.children!, level + 1, node.id);
      });
    };
    walk(text ? prune(nodes, text) : nodes, 1);
    return out;
  }, [nodes, text, closed]);

  const has = (id?: string) => id !== undefined && rows.some((r) => r.node.id === id);
  const tabStop = has(focused) ? focused : has(selected) ? selected : rows[0]?.node.id;

  const toggle = (id: string) => setClosed((old) => { const next = new Set(old); if (!next.delete(id)) next.add(id); return next; });
  const activate = ({ node, open }: Row) => {
    if (node.selectable !== false) onSelect?.(node.id);
    else if (open !== undefined && !text) toggle(node.id);
  };
  const focus = (row?: Row) => {
    if (!row) return;
    setFocused(row.node.id);
    root.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(row.node.id)}"]`)?.focus();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const at = rows.findIndex((r) => r.node.id === tabStop);
    const row = rows[at];
    if (!row || e.ctrlKey || e.metaKey || e.altKey) return;
    const typing = Date.now() - typed.current.at < 600;
    if (e.key === "ArrowDown") focus(rows[at + 1]);
    else if (e.key === "ArrowUp") focus(rows[at - 1]);
    else if (e.key === "Home") focus(rows[0]);
    else if (e.key === "End") focus(rows[rows.length - 1]);
    else if (e.key === "ArrowRight") { if (row.open === false) toggle(row.node.id); else if (row.open) focus(rows[at + 1]); }
    else if (e.key === "ArrowLeft") { if (row.open && !text) toggle(row.node.id); else focus(rows.find((r) => r.node.id === row.parent)); }
    else if (e.key === "Enter" || (e.key === " " && !typing)) activate(row);
    else if (e.key.length === 1) {
      typed.current = { text: (typing ? typed.current.text : "") + e.key.toLowerCase(), at: Date.now() };
      const start = typed.current.text.length > 1 ? at : at + 1;
      focus([...rows.slice(start), ...rows.slice(0, start)].find((r) => r.node.label.toLowerCase().startsWith(typed.current.text)));
    } else return;
    e.preventDefault();
  };

  return (
    <div className={cx("ab-tree", className)}>
      {searchable ? <Input type="search" aria-label={`Filter ${label}`} placeholder={searchPlaceholder} value={filter} onChange={(e) => setFilter(e.target.value)} /> : null}
      <div ref={root} role="tree" aria-label={label} className="ab-tree-rows" onKeyDown={onKeyDown}>
        {rows.map((row) => {
          const { node, level, open } = row;
          return (
            <div key={node.id} role="treeitem" data-id={node.id} tabIndex={node.id === tabStop ? 0 : -1} aria-level={level} aria-setsize={row.count} aria-posinset={row.index} aria-expanded={open}
              aria-selected={node.selectable === false ? undefined : node.id === selected} data-group={node.selectable === false || undefined} className="ab-tree-row" style={{ paddingLeft: (level - 1) * 12 + (row.indent ? 0 : 8) }}
              onFocus={() => setFocused(node.id)} onClick={() => activate(row)}>
              {row.indent ? <span aria-hidden="true" className="ab-tree-twisty" onClick={open === undefined ? undefined : (e) => { e.stopPropagation(); if (!text) toggle(node.id); }}>{open === undefined ? "" : open ? "▾" : "▸"}</span> : null}
              {node.icon}
              <span className="ab-tree-label">{node.label}</span>
              {node.note !== undefined ? <span className="ab-tree-note">{node.note}</span> : null}
            </div>
          );
        })}
      </div>
      {rows.length === 0 ? <p role="status" className="ab-empty">Nothing matches</p> : null}
    </div>
  );
}
