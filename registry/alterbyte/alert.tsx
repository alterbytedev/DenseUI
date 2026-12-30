import type { ComponentProps, ReactNode } from "react";
import { cx } from "./cx";

export type AlertProps = Omit<ComponentProps<"div">, "title"> & {
  tone?: "info" | "ok" | "warning" | "critical";
  title: ReactNode;
  /** Buttons or links at the end. */
  actions?: ReactNode;
};

/** A message that stays on the page. For one that appears after an action, set `role="alert"`, or use a toast. */
export function Alert({ tone = "info", title, actions, className, children, ...props }: AlertProps) {
  return (
    <div className={cx("ab-note", className)} data-tone={tone} {...props}>
      <span aria-hidden="true" className="ab-dot" data-tone={tone === "info" ? undefined : tone}>{{ info: "i", ok: "✓", warning: "!", critical: "×" }[tone]}</span>
      <div><b>{title}</b>{children ? <div>{children}</div> : null}</div>
      {actions ? <div className="ab-note-actions">{actions}</div> : null}
    </div>
  );
}
