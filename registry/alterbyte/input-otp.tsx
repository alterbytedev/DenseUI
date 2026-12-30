"use client";
import { useId } from "react";
import { OTPField as Base } from "@base-ui/react/otp-field";
import { cx } from "./cx";
import { useText } from "./locale";

export type InputOTPProps = Omit<Base.Root.Props, "className" | "children"> & {
  /** Name of the control, read by screen readers. */
  label: string;
  className?: string;
};

/** A one-time code, one box per character. Pasting fills all boxes. `onValueComplete` runs when it is full. */
export function InputOTP({ label, className, length, ...props }: InputOTPProps) {
  const id = useId();
  const { t } = useText();
  const name = (i: number) => t("{label}, character {n} of {total}", { label, n: i + 1, total: length });
  return (
    <Base.Root length={length} aria-label={label} className={cx("ab-otp", className)} {...props}>
      {/* Base UI names the first box only from a label element, not from aria-label. */}
      <span id={id} hidden>{name(0)}</span>
      {Array.from({ length }, (_, i) => <Base.Input key={i} className="ab-input" {...(i ? { "aria-label": name(i) } : { "aria-labelledby": id })} />)}
    </Base.Root>
  );
}
