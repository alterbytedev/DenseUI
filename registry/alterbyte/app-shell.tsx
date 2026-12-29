import type { ComponentProps, ReactNode } from "react";
import { cx } from "./cx";

export function AppShell({ className, ...props }: ComponentProps<"div">) {
  return <div className={cx("ab-root ab-shell", className)} {...props} />;
}
export function AppHeader({ className, ...props }: ComponentProps<"header">) {
  return <header className={cx("ab-header", className)} {...props} />;
}
/** Give it an aria-label: that makes it a landmark screen readers can jump to. */
export function Toolbar({ className, ...props }: ComponentProps<"div">) {
  return <div role="region" className={cx("ab-toolbar", className)} {...props} />;
}
export function AppBody({ className, ...props }: ComponentProps<"div">) {
  return <div className={cx("ab-body", className)} {...props} />;
}
export function Sidebar({ title, children, className, ...props }: ComponentProps<"aside"> & { title?: ReactNode }) {
  return (
    <aside className={cx("ab-sidebar", className)} {...props}>
      {title ? <h2 className="ab-sidebar-title">{title}</h2> : null}
      {children}
    </aside>
  );
}
export function Main({ className, ...props }: ComponentProps<"main">) {
  return <main className={cx("ab-main", className)} {...props} />;
}
export function StatusBar({ className, ...props }: ComponentProps<"footer">) {
  return <footer className={cx("ab-statusbar", className)} {...props} />;
}
