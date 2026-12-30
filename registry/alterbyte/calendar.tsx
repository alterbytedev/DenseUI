"use client";
import { useSyncExternalStore, type ComponentProps } from "react";
import { DayPicker, Nav, type DayPickerProps } from "react-day-picker";
import { cx } from "./cx";
import { useText } from "./locale";

export type { DateRange } from "react-day-picker";
export type CalendarProps = DayPickerProps & {
  /** Language of the month and day names, such as "id-ID". Default: the LocaleProvider's. */
  language?: string;
};

// Screen readers and voice control hear the number that is shown first: "30 November 2026, Monday".
const write = (date: Date, language: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(language, options).format(date);

// Plain buttons in a plain box. The library's own is a <nav> landmark, and two calendars would have two with one name.
function Arrows({ onPreviousClick, onNextClick, previousMonth, nextMonth, className }: ComponentProps<typeof Nav>) {
  const { t } = useText();
  const arrow = (name: "previous" | "next", month: Date | undefined, onClick: ComponentProps<typeof Nav>["onNextClick"], path: string) => (
    <button type="button" className={`rdp-button_${name}`} aria-label={t(name === "next" ? "Go to the next month" : "Go to the previous month")} aria-disabled={month ? undefined : true} tabIndex={month ? undefined : -1} onClick={onClick}>
      <svg className="rdp-chevron ab-flip" viewBox="0 0 16 16" aria-hidden="true"><path d={path} /></svg>
    </button>
  );
  return <div className={className}>{arrow("previous", previousMonth, onPreviousClick, "M10.5 2.5 5 8l5.5 5.5 1-1L7 8l4.5-4.5z")}{arrow("next", nextMonth, onNextClick, "M5.5 2.5 11 8l-5.5 5.5-1-1L9 8 4.5 3.5z")}</div>;
}

const never = () => () => {};

/**
 * A month grid, built on react-day-picker, so all its props work: `mode` ("single", "range" or "multiple"),
 * `selected`, `onSelect`, `disabled`, `numberOfMonths`, `captionLayout="dropdown"`, `showWeekNumber`, `locale`.
 * Weeks start on Monday. It is drawn in the browser only: "today" is not known when a page is built.
 */
export function Calendar({ className, showOutsideDays, weekStartsOn = 1, language, labels, formatters, components, ...props }: CalendarProps) {
  const kit = useText();
  const { t } = kit;
  const inBrowser = useSyncExternalStore(never, () => true, () => false);
  if (!inBrowser) return <div className={cx("ab-calendar ab-calendar-wait", className)} />;
  const chosen = language ?? kit.locale;
  const spoken = chosen ?? "en-GB";
  const dayName = (date: Date, modifiers: { today?: boolean; selected?: boolean }) =>
    [write(date, spoken, { day: "numeric", month: "long", year: "numeric" }), write(date, spoken, { weekday: "long" }), modifiers.today && t("today"), modifiers.selected && t("selected")].filter(Boolean).join(", ");
  const caption = (month: Date) => write(month, spoken, { month: "long", year: "numeric" });
  // A react-day-picker locale brings its own names.
  const names = chosen && !props.locale ? {
    formatCaption: caption, formatMonthDropdown: (month: Date) => write(month, chosen, { month: "long" }), formatWeekdayName: (day: Date) => write(day, chosen, { weekday: "short" }),
  } : undefined;
  return (
    // With months side by side, a day from the next one would be shown, and marked, twice.
    <DayPicker showOutsideDays={showOutsideDays ?? (props.numberOfMonths ?? 1) === 1} weekStartsOn={weekStartsOn} className={cx("ab-calendar", className)}
      formatters={{ ...names, ...formatters }}
      labels={{ labelGrid: caption, labelMonthDropdown: () => t("Choose the month"), labelYearDropdown: () => t("Choose the year"), labelDayButton: dayName, labelGridcell: (date, modifiers) => dayName(date, modifiers ?? {}), ...labels }} components={{ Nav: Arrows, ...components }} {...(props as DayPickerProps)} />
  );
}
