"use client";
import type { ComponentProps } from "react";
import { Tabs as Base } from "@base-ui/react/tabs";
import { cx } from "./cx";

type Plain<P> = Omit<P, "className"> & { className?: string };

/** `framed` gives it the border and title bar of a Panel. */
export function Tabs({ framed, className, ...props }: Plain<ComponentProps<typeof Base.Root>> & { framed?: boolean }) {
  return <Base.Root data-framed={framed || undefined} className={cx("ab-tabs", framed && "ab-frame", className)} {...props} />;
}
/** Needs an aria-label. Arrow keys switch tabs. */
export function TabList({ className, activateOnFocus = true, ...props }: Plain<ComponentProps<typeof Base.List>>) {
  return <Base.List activateOnFocus={activateOnFocus} className={cx("ab-tablist", className)} {...props} />;
}
export function Tab({ className, ...props }: Plain<ComponentProps<typeof Base.Tab>>) {
  return <Base.Tab className={cx("ab-tab", className)} {...props} />;
}
export function TabPanel({ className, ...props }: Plain<ComponentProps<typeof Base.Panel>>) {
  return <Base.Panel className={cx("ab-tabpanel", className)} {...props} />;
}
