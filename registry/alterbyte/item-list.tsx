import type { ComponentProps, ReactNode } from "react";
import { cx } from "./cx";

export function ItemList({ className, ...props }: ComponentProps<"ul">) {
  return <ul className={cx("ab-items", className)} {...props} />;
}

export type ItemProps = Omit<ComponentProps<"li">, "title"> & {
  /** Icon, avatar or picture before the text. */
  media?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** Buttons at the end. */
  actions?: ReactNode;
  /** Makes the title a link. */
  href?: string;
};

/** A row of an ItemList: picture, name, one line about it, and what can be done. */
export function Item({ media, title, description, actions, href, className, children, ...props }: ItemProps) {
  return (
    <li className={cx("ab-item", className)} {...props}>
      {media}
      <div className="ab-item-text">
        {href ? <a href={href}>{title}</a> : <b>{title}</b>}
        {description ? <span>{description}</span> : null}
        {children}
      </div>
      {actions ? <div className="ab-item-actions">{actions}</div> : null}
    </li>
  );
}

/** A short note inside a list or a conversation: a status, or a labelled dividing line. */
export function Marker({ variant = "plain", icon, className, children, ...props }: ComponentProps<"div"> & { variant?: "plain" | "border" | "separator"; icon?: ReactNode }) {
  return (
    <div className={cx("ab-marker", className)} data-variant={variant} {...props}>
      {icon ? <span aria-hidden="true">{icon}</span> : null}
      <span>{children}</span>
    </div>
  );
}
