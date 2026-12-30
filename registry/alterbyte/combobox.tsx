"use client";
import { Combobox as Base } from "@base-ui/react/combobox";
import { useRef, type RefObject } from "react";
import { cx } from "./cx";
import { usePlace } from "./density";
import { useText } from "./locale";

export type ComboboxOption = { value: string; label: string };

type Shared = {
  /** Name of the control, read by screen readers. */
  label: string;
  options: ComboboxOption[];
  placeholder?: string;
  /** Shown when nothing matches what was typed. */
  empty?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
};

// Options may be new objects on every render: the value decides, not the object.
const same = (a: ComboboxOption, b: ComboboxOption) => a.value === b.value;

function List({ adopt, empty, anchor }: { adopt: (el: HTMLElement | null) => void; empty: string; anchor?: RefObject<HTMLElement | null> }) {
  const { t } = useText();
  return (
    <Base.Portal>
      <Base.Positioner anchor={anchor} sideOffset={4} className="ab-positioner">
        <Base.Popup ref={adopt} className="ab-popup ab-listbox">
          <Base.Empty className="ab-listbox-empty">{t(empty)}</Base.Empty>
          <Base.List>
            {(o: ComboboxOption) => (
              <Base.Item key={o.value} value={o} className="ab-menu-item">
                <span className="ab-menu-check"><Base.ItemIndicator>✓</Base.ItemIndicator></span>{o.label}
              </Base.Item>
            )}
          </Base.List>
        </Base.Popup>
      </Base.Positioner>
    </Base.Portal>
  );
}

export type ComboboxProps = Shared & {
  value?: string | null;
  defaultValue?: string;
  onValueChange?: (value: string | null) => void;
};

/** Type to find one option in a long list. */
export function Combobox({ label, options, value, defaultValue, onValueChange, placeholder = "Type to search", empty = "Nothing matches", disabled, id, className }: ComboboxProps) {
  const { t } = useText();
  const { marker, adopt } = usePlace();
  const box = useRef<HTMLSpanElement>(null);
  const find = (v: string | null | undefined) => options.find((o) => o.value === v) ?? null;
  return (
    <>
      {marker}
      <Base.Root items={options} isItemEqualToValue={same} disabled={disabled} {...(value === undefined ? { defaultValue: find(defaultValue) } : { value: find(value) })}
        onValueChange={(next: ComboboxOption | null) => onValueChange?.(next?.value ?? null)}>
        <span ref={box} className={cx("ab-combobox", className)}>
          <Base.Input id={id} aria-label={label} placeholder={t(placeholder)} className="ab-input" />
          <Base.Clear className="ab-btn" aria-label={t("Clear {label}", { label })}>×</Base.Clear>
          <Base.Trigger className="ab-btn" aria-label={t("Show {label}", { label })}>▾</Base.Trigger>
        </span>
        <List adopt={adopt} empty={empty} anchor={box} />
      </Base.Root>
    </>
  );
}

export type MultiComboboxProps = Shared & {
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
};

/** Pick several options; each one becomes a chip that can be removed. */
export function MultiCombobox({ label, options, value, defaultValue, onValueChange, placeholder = "Type to add", empty = "Nothing matches", disabled, id, className }: MultiComboboxProps) {
  const { t } = useText();
  const { marker, adopt } = usePlace();
  const box = useRef<HTMLDivElement>(null);
  // In the order they were picked.
  const find = (values: string[]) => values.flatMap((v) => options.find((o) => o.value === v) ?? []);
  return (
    <>
      {marker}
      <Base.Root multiple items={options} isItemEqualToValue={same} disabled={disabled} {...(value === undefined ? { defaultValue: find(defaultValue ?? []) } : { value: find(value) })}
        onValueChange={(next: ComboboxOption[]) => onValueChange?.(next.map((o) => o.value))}>
        <Base.Chips ref={box} className={cx("ab-chips", className)} data-disabled={disabled || undefined}>
          <Base.Value>
            {(chosen: ComboboxOption[]) => (
              <>
                {chosen.map((o) => (
                  <Base.Chip key={o.value} className="ab-chip" aria-label={o.label}>
                    {o.label}<Base.ChipRemove aria-label={t("Remove {name}", { name: o.label })}>×</Base.ChipRemove>
                  </Base.Chip>
                ))}
                <Base.Input id={id} aria-label={label} placeholder={chosen.length ? "" : t(placeholder)} />
              </>
            )}
          </Base.Value>
        </Base.Chips>
        <List adopt={adopt} empty={empty} anchor={box} />
      </Base.Root>
    </>
  );
}
