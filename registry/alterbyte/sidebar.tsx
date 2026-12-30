"use client";
import type { ComponentProps, ReactNode } from "react";
import { cx } from "./cx";
import { useText } from "./locale";
import { useSaved } from "./saved";

export type CollapsibleSidebarProps = Omit<ComponentProps<"aside">, "title"> & {
  title?: ReactNode;
  /** Where the choice is remembered. Give each sidebar its own. */
  storageKey?: string;
};

const STATES = ["open", "closed"] as const;

/** A Sidebar that folds to a thin rail and remembers it. */
export function CollapsibleSidebar({ title, storageKey = "ab-sidebar", className, children, ...props }: CollapsibleSidebarProps) {
  const [state, setState] = useSaved(storageKey, [...STATES], "open");
  const { t } = useText();
  const open = state === "open";
  return (
    <aside className={cx("ab-sidebar", className)} data-collapsed={!open || undefined} {...props}>
      <div className="ab-sidebar-bar">
        {open && title ? <h2>{title}</h2> : null}
        <button type="button" className="ab-btn" data-variant="ghost" aria-expanded={open} aria-label={open ? t("Collapse sidebar") : t("Expand sidebar")} onClick={() => setState(open ? "closed" : "open")}>{open ? "«" : "»"}</button>
      </div>
      {/* Hidden, not removed, so a tree or a filter keeps its state. */}
      <div className="ab-sidebar-body" hidden={!open}>{children}</div>
    </aside>
  );
}
