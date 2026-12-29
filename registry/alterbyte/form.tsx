"use client";
import { useId, type ComponentProps, type ReactElement, type ReactNode, cloneElement } from "react";
import { cx } from "./cx";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cx("ab-input", className)} {...props} />;
}

export function Select({ className, ...props }: ComponentProps<"select">) {
  return <select className={cx("ab-input", className)} {...props} />;
}

export function Checkbox({ label, className, ...props }: ComponentProps<"input"> & { label?: ReactNode }) {
  return (
    <label className={cx("ab-check", className)}>
      <input type="checkbox" {...props} />
      {label}
    </label>
  );
}

type FieldControl = ReactElement<{ id?: string; "aria-invalid"?: ComponentProps<"input">["aria-invalid"]; "aria-describedby"?: string }>;

/** Label + control + hint or error, wired for screen readers. */
export function Field({ label, hint, error, children }: { label: ReactNode; hint?: ReactNode; error?: ReactNode; children: FieldControl }) {
  const auto = useId();
  const id = children.props.id ?? auto;
  const note = error || hint;
  const describedBy = [children.props["aria-describedby"], note ? `${id}-note` : null].filter(Boolean).join(" ") || undefined;
  return (
    <div className="ab-field">
      <label className="ab-label" htmlFor={id}>{label}</label>
      {cloneElement(children, { id, "aria-invalid": error ? true : children.props["aria-invalid"], "aria-describedby": describedBy })}
      {note ? <span id={`${id}-note`} className={error ? "ab-error" : "ab-hint"}>{note}</span> : null}
    </div>
  );
}
