import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { cx } from "./cx";

/** Twelve-column grid for panels. Set the row heights with style or a class. */
export function PanelGrid({ className, ...props }: ComponentProps<"div">) {
  return <div className={cx("ab-panel-grid", className)} {...props} />;
}

export type PanelProps = Omit<ComponentProps<"section">, "title"> & {
  title: string;
  /** Short text after the title: unit, period, count. */
  note?: ReactNode;
  /** Controls at the right end of the title bar. */
  actions?: ReactNode;
  /** Columns taken in a PanelGrid, 1 to 12. */
  span?: number;
};

/** Titled frame for a table, chart or list. The content fills it and scrolls inside. */
export function Panel({ title, note, actions, span, className, style, children, ...props }: PanelProps) {
  const css: CSSProperties | undefined = span ? { gridColumn: `span ${span}`, ...style } : style;
  return (
    <section aria-label={title} className={cx("ab-frame", className)} style={css} {...props}>
      <header className="ab-frame-head">
        <h2>{title}</h2>
        {note ? <small>{note}</small> : null}
        {actions ? <span className="ab-frame-actions">{actions}</span> : null}
      </header>
      {children}
    </section>
  );
}
