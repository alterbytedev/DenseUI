"use client";
import { useState, type ComponentProps, type ReactNode } from "react";
import { Popover } from "@base-ui/react/popover";
import { Button } from "./button";
import { Calendar, type CalendarProps, type DateRange } from "./calendar";
import { cx } from "./cx";
import { usePlace } from "./density";
import { useText } from "./locale";

export type { DateRange };

type Shared = {
  /** Name of the control, read by screen readers. */
  label: string;
  /** Shown while nothing is chosen. */
  placeholder?: string;
  /** Language and order of the date shown, such as "id-ID". */
  locale?: string;
  disabled?: boolean;
  /** Days that cannot be picked: the same values as Calendar's `disabled`. */
  disabledDays?: CalendarProps["disabled"];
  /** First and last month offered in the month and year lists. */
  startMonth?: Date;
  endMonth?: Date;
  id?: string;
  className?: string;
  "aria-invalid"?: ComponentProps<"button">["aria-invalid"];
  "aria-describedby"?: string;
};

const format = (date: Date, locale: string) => new Intl.DateTimeFormat(locale, { day: "2-digit", month: "short", year: "numeric" }).format(date);
const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

function useOwn<T>(value: T | undefined, controlled: boolean, initial: T | undefined, onChange?: (value: T | undefined) => void) {
  const [own, setOwn] = useState(initial);
  return [controlled ? value : own, (next: T | undefined) => { setOwn(next); onChange?.(next); }] as const;
}

/** The button that shows the value, and the panel under it. */
function Drop({ text, placeholder, label, disabled, id, className, open, onOpenChange, children, ...aria }: Shared & { text?: string; open: boolean; onOpenChange: (open: boolean) => void; children: ReactNode }) {
  const { marker, adopt } = usePlace();
  return (
    <>
      {marker}
      <Popover.Root open={open} onOpenChange={onOpenChange}>
        <Popover.Trigger id={id} disabled={disabled} className={cx("ab-btn ab-picker", className)} aria-label={`${label}: ${text ?? placeholder}`} aria-invalid={aria["aria-invalid"]} aria-describedby={aria["aria-describedby"]}>
          <span data-empty={text ? undefined : true}>{text ?? placeholder}</span>
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 3.5h12v11H2zM2 6.5h12M5 1.5v3M11 1.5v3" /></svg>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Positioner align="start" sideOffset={2} className="ab-positioner">
            <Popover.Popup ref={adopt} aria-label={label} className="ab-popup ab-picker-popup">{children}</Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    </>
  );
}

export type DatePickerProps = Shared & {
  value?: Date;
  defaultValue?: Date;
  /** Called with the day, or undefined when it is cleared. */
  onValueChange?: (value: Date | undefined) => void;
};

/** One day. */
export function DatePicker(props: DatePickerProps) {
  const kit = useText();
  const { t } = kit;
  const { locale = kit.locale ?? "en-GB", placeholder = t("Pick a date"), disabledDays, startMonth, endMonth } = props;
  const [value, setValue] = useOwn(props.value, "value" in props, props.defaultValue, props.onValueChange);
  const [open, setOpen] = useState(false);
  return (
    <Drop {...props} placeholder={placeholder} text={value && format(value, locale)} open={open} onOpenChange={setOpen}>
      <Calendar mode="single" language={props.locale} autoFocus captionLayout="dropdown" startMonth={startMonth} endMonth={endMonth} disabled={disabledDays} defaultMonth={value} selected={value}
        onSelect={(day) => { setValue(day); setOpen(false); }} />
    </Drop>
  );
}

export type DatePreset = { label: string; range: () => DateRange };

/** The usual choices for reports and logs. */
export const DATE_PRESETS: DatePreset[] = [
  { label: "Today", range: () => ({ from: addDays(new Date(), 0), to: addDays(new Date(), 0) }) },
  { label: "Yesterday", range: () => ({ from: addDays(new Date(), -1), to: addDays(new Date(), -1) }) },
  { label: "Last 7 days", range: () => ({ from: addDays(new Date(), -6), to: addDays(new Date(), 0) }) },
  { label: "Last 30 days", range: () => ({ from: addDays(new Date(), -29), to: addDays(new Date(), 0) }) },
  { label: "This month", range: () => { const now = new Date(); return { from: new Date(now.getFullYear(), now.getMonth(), 1), to: addDays(now, 0) }; } },
  { label: "Last month", range: () => { const now = new Date(); return { from: new Date(now.getFullYear(), now.getMonth() - 1, 1), to: new Date(now.getFullYear(), now.getMonth(), 0) }; } },
];

export type DateRangePickerProps = Shared & {
  value?: DateRange;
  defaultValue?: DateRange;
  onValueChange?: (value: DateRange | undefined) => void;
  /** Shortcuts beside the calendar. An empty list hides them. */
  presets?: DatePreset[];
  /** Months side by side. */
  numberOfMonths?: number;
};

/** A first and last day, both counted. The first click starts, the second ends. */
export function DateRangePicker(props: DateRangePickerProps) {
  const kit = useText();
  const { t } = kit;
  const { locale = kit.locale ?? "en-GB", placeholder = t("Pick dates"), disabledDays, startMonth, endMonth, presets = DATE_PRESETS, numberOfMonths = 2 } = props;
  const [value, setValue] = useOwn(props.value, "value" in props, props.defaultValue, props.onValueChange);
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState<Date>();
  // Reports look back: the month of the last day goes on the right.
  const leftmost = (last: Date) => new Date(last.getFullYear(), last.getMonth() - numberOfMonths + 1, 1);
  const text = value?.from && `${format(value.from, locale)} – ${value.to ? format(value.to, locale) : "…"}`;
  return (
    <Drop {...props} placeholder={placeholder} text={text} open={open} onOpenChange={(next) => { setOpen(next); if (next) setMonth(leftmost(value?.to ?? value?.from ?? new Date())); }}>
      {presets.length ? (
        <div className="ab-presets" role="group" aria-label={t("Shortcuts")}>
          {presets.map((p) => <Button key={p.label} variant="ghost" onClick={() => { setValue(p.range()); setOpen(false); }}>{t(p.label)}</Button>)}
        </div>
      ) : null}
      <div>
        <Calendar mode="range" language={props.locale} autoFocus numberOfMonths={numberOfMonths} month={month} onMonthChange={setMonth} startMonth={startMonth} endMonth={endMonth} disabled={disabledDays} selected={value}
          onSelect={(_range, day) => {
            // A click on a finished range starts a new one, so no click is ever a surprise.
            if (!value?.from || value.to) setValue({ from: day, to: undefined });
            else setValue(day < value.from ? { from: day, to: value.from } : { from: value.from, to: day });
          }} />
        <div className="ab-picker-foot">
          <Button variant="ghost" onClick={() => setValue(undefined)}>{t("Clear")}</Button>
          <Button variant="primary" disabled={Boolean(value?.from && !value.to)} onClick={() => setOpen(false)}>{t("Done")}</Button>
        </div>
      </div>
    </Drop>
  );
}

/** Hours and minutes, with the browser's own time field. The value is "HH:mm". */
export function TimeInput({ className, ...props }: Omit<ComponentProps<"input">, "type">) {
  return <input type="time" className={cx("ab-input ab-time", className)} {...props} />;
}

export type DateTimePickerProps = DatePickerProps;

/** A day and a time of day in one Date, in the browser's time zone. */
export function DateTimePicker(props: DateTimePickerProps) {
  const kit = useText();
  const { t } = kit;
  const { label, disabled, className } = props;
  const [value, setValue] = useOwn(props.value, "value" in props, props.defaultValue, props.onValueChange);
  const two = (n: number) => String(n).padStart(2, "0");
  const at = (day: Date, hours: number, minutes: number) => new Date(day.getFullYear(), day.getMonth(), day.getDate(), hours, minutes);
  return (
    <div className={cx("ab-datetime", className)}>
      <DatePicker {...props} className={undefined} value={value} onValueChange={(day) => setValue(day && at(day, value?.getHours() ?? 0, value?.getMinutes() ?? 0))} />
      <TimeInput aria-label={t("{label}, time", { label })} disabled={disabled || !value} value={value ? `${two(value.getHours())}:${two(value.getMinutes())}` : ""}
        onChange={(e) => { const [h, m] = e.target.value.split(":").map(Number); if (value && h !== undefined && m !== undefined) setValue(at(value, h, m)); }} />
    </div>
  );
}
