"use client";
import type { ReactNode } from "react";
import { Switch as Base } from "@base-ui/react/switch";
import { cx } from "./cx";

export type SwitchProps = Omit<Base.Root.Props, "className" | "children"> & { label?: ReactNode; className?: string };

/** On or off, applied at once or with the page's Save button. For a choice in a list, use Checkbox. */
export function Switch({ label, className, ...props }: SwitchProps) {
  return (
    <label className={cx("ab-switch", className)}>
      <Base.Root className="ab-switch-track" {...props}>
        <Base.Thumb className="ab-switch-thumb" />
      </Base.Root>
      {label}
    </label>
  );
}
