"use client";
import { NumberField as Base } from "@base-ui/react/number-field";
import { cx } from "./cx";
import { useText } from "./locale";

export type NumberFieldProps = Omit<Base.Root.Props, "className" | "children"> & {
  /** Name of the control, read by screen readers. */
  label: string;
  className?: string;
};

/** A number with minus and plus buttons. Arrow keys step, `min` and `max` limit, `format` takes Intl options. */
export function NumberField({ label, className, ...props }: NumberFieldProps) {
  const { t, locale } = useText();
  return (
    <Base.Root locale={locale} className={cx("ab-number", className)} {...props}>
      <Base.Group className="ab-input-group">
        <Base.Decrement className="ab-btn" aria-label={t("Lower {label}", { label })}>−</Base.Decrement>
        <Base.Input className="ab-input" aria-label={label} />
        <Base.Increment className="ab-btn" aria-label={t("Raise {label}", { label })}>+</Base.Increment>
      </Base.Group>
    </Base.Root>
  );
}
