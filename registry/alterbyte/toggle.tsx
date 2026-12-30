"use client";
import { Toggle as Base } from "@base-ui/react/toggle";
import { ToggleGroup as Group } from "@base-ui/react/toggle-group";
import { cx } from "./cx";

type Plain<P> = Omit<P, "className"> & { className?: string };

/** A button that stays pressed. Its name should not change when pressed. */
export function Toggle({ className, ...props }: Plain<Base.Props>) {
  return <Base className={cx("ab-btn ab-toggle", className)} {...props} />;
}

/** Toggles joined into one bar, arrow keys move between them. `multiple` lets more than one be pressed. Needs an aria-label. */
export function ToggleGroup({ className, ...props }: Plain<Group.Props>) {
  return <Group className={cx("ab-btn-group", className)} {...props} />;
}
