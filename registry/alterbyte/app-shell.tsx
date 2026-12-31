import type { ComponentProps, ReactNode } from "react";
import { cx } from "./cx";

export function AppShell({ className, ...props }: ComponentProps<"div">) {
  return <div className={cx("ab-root ab-shell", className)} {...props} />;
}
export function AppHeader({ className, ...props }: ComponentProps<"header">) {
  return <header className={cx("ab-header", className)} {...props} />;
}
/** Top left of the header: the product mark and name, and where the person is (`title`). */
export function AppBrand({ name, logo, title, className, ...props }: Omit<ComponentProps<"span">, "title"> & { name: string; logo?: ReactNode; title?: ReactNode }) {
  return (
    <>
      <span className={cx("ab-brand", className)} {...props}>
        {logo
          ? <span className="ab-brand-logo" role="img" aria-label={name}>{logo}</span>
          : <><span className="ab-brand-mark" aria-hidden="true">{name.charAt(0)}</span><b>{name}</b></>}
      </span>
      {title ? <span className="ab-header-title">{title}</span> : null}
    </>
  );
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
