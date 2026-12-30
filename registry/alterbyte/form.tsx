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

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea className={cx("ab-input ab-textarea", className)} {...props} />;
}

/** A label on its own. Field already brings one. */
export function Label({ className, ...props }: ComponentProps<"label">) {
  return <label className={cx("ab-label", className)} {...props} />;
}

export type RadioGroupProps = {
  /** Question the choices answer. */
  label: ReactNode;
  options: { value: string; label: ReactNode; disabled?: boolean }[];
  /** Chosen value. Set it to control that yourself. */
  value?: string;
  /** Chosen at the start, when you do not control `value`. */
  defaultValue?: string;
  /** Called with the chosen value. */
  onValueChange?: (value: string) => void;
  /** Name in a form. Default: a unique one. */
  name?: string;
  /** Choices side by side. */
  inline?: boolean;
  className?: string;
};

/** One choice out of a few, all visible. Arrow keys move between them. */
export function RadioGroup({ label, options, value, defaultValue, onValueChange, name, inline, className }: RadioGroupProps) {
  const auto = useId();
  return (
    <fieldset className={cx("ab-radios", className)} data-inline={inline || undefined}>
      <legend className="ab-label">{label}</legend>
      {options.map((o) => (
        <label key={o.value} className="ab-check">
          <input type="radio" name={name ?? auto} value={o.value} disabled={o.disabled} onChange={() => onValueChange?.(o.value)}
            {...(value === undefined ? { defaultChecked: o.value === defaultValue } : { checked: o.value === value })} />
          {o.label}
        </label>
      ))}
    </fieldset>
  );
}

export type InputGroupProps = ComponentProps<"input"> & {
  /** Text or control joined to the start, such as https:// */
  start?: ReactNode;
  /** Text or control joined to the end, such as a unit or a Button. */
  end?: ReactNode;
};

/** An input with text or buttons joined to it. */
export function InputGroup({ start, end, className, ...props }: InputGroupProps) {
  return (
    <div className={cx("ab-input-group", className)}>
      {start ? <span className="ab-addon">{start}</span> : null}
      <input className="ab-input" {...props} />
      {end ? <span className="ab-addon">{end}</span> : null}
    </div>
  );
}

/** The browser's own file picker, in the kit's look. */
export function FileInput({ className, ...props }: Omit<ComponentProps<"input">, "type">) {
  return <input type="file" className={cx("ab-input ab-file", className)} {...props} />;
}
