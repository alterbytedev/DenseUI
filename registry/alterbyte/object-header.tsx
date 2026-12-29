import type { ComponentProps, ReactNode } from "react";
import { cx } from "./cx";

export type Fact = { label: string; value: ReactNode };

/** Name of the thing on screen, its status, a line of facts, and actions as children. */
export function ObjectHeader({ title, status, facts = [], className, children, ...props }: Omit<ComponentProps<"section">, "title"> & { title: string; status?: ReactNode; facts?: Fact[] }) {
  return (
    <section aria-label={title} className={cx("ab-object", className)} {...props}>
      <h1>{title}</h1>
      {status}
      {facts.length ? <dl>{facts.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}</dl> : null}
      {children ? <div className="ab-object-actions">{children}</div> : null}
    </section>
  );
}
