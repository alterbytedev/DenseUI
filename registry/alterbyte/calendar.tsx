"use client";
import { useSyncExternalStore, type ComponentProps } from "react";
import { DayPicker, Nav, type DayPickerProps } from "react-day-picker";
import { cx } from "./cx";

export type { DateRange } from "react-day-picker";
export type CalendarProps = DayPickerProps;

// Screen readers and voice control hear the number that is shown first: "30 November 2026, Monday".
const dayName = (date: Date, modifiers: { today?: boolean; selected?: boolean }) =>
  [new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" }).format(date), new Intl.DateTimeFormat("en-GB", { weekday: "long" }).format(date), modifiers.today && "today", modifiers.selected && "selected"].filter(Boolean).join(", ");

// Plain buttons in a plain box. The library's own is a <nav> landmark, and two calendars would have two with one name.
function Arrows({ onPreviousClick, onNextClick, previousMonth, nextMonth, className }: ComponentProps<typeof Nav>) {
  const arrow = (name: "previous" | "next", month: Date | undefined, onClick: ComponentProps<typeof Nav>["onNextClick"], path: string) => (
    <button type="button" className={`rdp-button_${name}`} aria-label={`Go to the ${name} month`} aria-disabled={month ? undefined : true} tabIndex={month ? undefined : -1} onClick={onClick}>
      <svg className="rdp-chevron" viewBox="0 0 16 16" aria-hidden="true"><path d={path} /></svg>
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
export function Calendar({ className, showOutsideDays, weekStartsOn = 1, labels, components, ...props }: CalendarProps) {
  const inBrowser = useSyncExternalStore(never, () => true, () => false);
  if (!inBrowser) return <div className={cx("ab-calendar ab-calendar-wait", className)} />;
  return (
    // With months side by side, a day from the next one would be shown, and marked, twice.
    <DayPicker showOutsideDays={showOutsideDays ?? (props.numberOfMonths ?? 1) === 1} weekStartsOn={weekStartsOn} className={cx("ab-calendar", className)}
      labels={{ labelDayButton: dayName, labelGridcell: (date, modifiers) => dayName(date, modifiers ?? {}), ...labels }} components={{ Nav: Arrows, ...components }} {...(props as DayPickerProps)} />
  );
}
