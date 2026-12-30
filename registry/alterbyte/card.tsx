import type { ComponentProps, ReactNode } from "react";
import { cx } from "./cx";

export type CardProps = Omit<ComponentProps<"section">, "title"> & {
  title?: ReactNode;
  description?: ReactNode;
  /** Buttons in the title bar. */
  actions?: ReactNode;
  /** Bar at the bottom. */
  footer?: ReactNode;
};

/** A box of related content outside a PanelGrid. Cards side by side in a grid end on the same line. */
export function Card({ title, description, actions, footer, className, children, ...props }: CardProps) {
  return (
    <section className={cx("ab-frame ab-card", className)} {...props}>
      {title || actions ? <div className="ab-frame-head">{title ? <h2>{title}</h2> : null}{actions ? <div className="ab-frame-actions">{actions}</div> : null}</div> : null}
      <div className="ab-card-body">{description ? <p className="ab-hint">{description}</p> : null}{children}</div>
      {footer ? <div className="ab-overlay-foot">{footer}</div> : null}
    </section>
  );
}
