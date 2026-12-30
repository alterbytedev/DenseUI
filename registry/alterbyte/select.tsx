"use client";
import type { ReactNode } from "react";
import { Select as Base } from "@base-ui/react/select";
import { cx } from "./cx";
import { usePlace } from "./density";
import { useText } from "./locale";

export type SelectOption = { value: string; label: string; disabled?: boolean; /** Extra mark before the label, such as a StatusDot. */ icon?: ReactNode };

export type ListSelectProps = {
  /** Name of the control, read by screen readers. */
  label: string;
  options: SelectOption[];
  value?: string | null;
  defaultValue?: string;
  onValueChange?: (value: string | null) => void;
  placeholder?: string;
  disabled?: boolean;
  /** Name in a form. */
  name?: string;
  id?: string;
  className?: string;
};

/** A list in the kit's look, with icons in the options. For plain text on forms, `Select` from form is lighter. */
export function ListSelect({ label, options, value, defaultValue, onValueChange, placeholder = "Pick one", disabled, name, id, className }: ListSelectProps) {
  const { t } = useText();
  const { marker, adopt } = usePlace();
  return (
    <>
      {marker}
      <Base.Root items={options} value={value} defaultValue={defaultValue} onValueChange={(next) => onValueChange?.(next as string | null)} disabled={disabled} name={name} modal={false}>
        <Base.Trigger id={id} aria-label={label} className={cx("ab-btn ab-picker", className)}>
          <Base.Value placeholder={t(placeholder)} />
          <Base.Icon aria-hidden="true">▾</Base.Icon>
        </Base.Trigger>
        <Base.Portal>
          <Base.Positioner sideOffset={2} alignItemWithTrigger={false} className="ab-positioner">
            <Base.Popup ref={adopt} className="ab-popup ab-listbox">
              <Base.List>
                {options.map((o) => (
                  <Base.Item key={o.value} value={o.value} disabled={o.disabled} className="ab-menu-item">
                    <span className="ab-menu-check"><Base.ItemIndicator>✓</Base.ItemIndicator></span>{o.icon}<Base.ItemText>{o.label}</Base.ItemText>
                  </Base.Item>
                ))}
              </Base.List>
            </Base.Popup>
          </Base.Positioner>
        </Base.Portal>
      </Base.Root>
    </>
  );
}
