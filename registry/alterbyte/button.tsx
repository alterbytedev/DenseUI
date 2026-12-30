import type { ComponentProps } from "react";
import { cx } from "./cx";

export type ButtonProps = ComponentProps<"button"> & { variant?: "default" | "primary" | "danger" | "ghost" };

export function Button({ variant = "default", type = "button", className, ...props }: ButtonProps) {
  return <button type={type} data-variant={variant} className={cx("ab-btn", className)} {...props} />;
}

/** Buttons that belong together, joined into one bar. Needs an aria-label. */
export function ButtonGroup({ className, ...props }: ComponentProps<"div">) {
  return <div role="group" className={cx("ab-btn-group", className)} {...props} />;
}
