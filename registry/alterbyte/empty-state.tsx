import type { ReactNode } from "react";
import { cx } from "./cx";

/** For a place with nothing to show: say why, and what to do next. */
export function EmptyState({ title, children, action, className }: { title: string; children?: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cx("ab-blank", className)}>
      <p className="ab-blank-title">{title}</p>
      {children ? <p>{children}</p> : null}
      {action ? <div className="ab-blank-action">{action}</div> : null}
    </div>
  );
}
