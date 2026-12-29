import type { ComponentProps, ReactNode } from "react";
import { cx } from "./cx";

/** Wrap the steps: `<Breadcrumb><BreadcrumbItem href="/">Home</BreadcrumbItem>...</Breadcrumb>` */
export function Breadcrumb({ className, children, "aria-label": label = "Breadcrumb", ...props }: ComponentProps<"nav">) {
  return <nav aria-label={label} className={cx("ab-breadcrumb", className)} {...props}><ol>{children}</ol></nav>;
}

/** With `href` it is a link, with `onClick` a button, with neither the current page. For a router link, pass it as `render`. */
export function BreadcrumbItem({ href, onClick, render, children }: { href?: string; onClick?: () => void; render?: ReactNode; children?: ReactNode }) {
  return (
    <li>
      {render ?? (href ? <a href={href} onClick={onClick}>{children}</a>
        : onClick ? <button type="button" onClick={onClick}>{children}</button>
        : <span aria-current="page">{children}</span>)}
    </li>
  );
}
