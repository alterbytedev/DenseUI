import type { ComponentProps } from "react";
import { cx } from "./cx";

export type ButtonProps = ComponentProps<"button"> & { variant?: "default" | "primary" | "danger" | "ghost" };

export function Button({ variant = "default", type = "button", className, ...props }: ButtonProps) {
  return <button type={type} data-variant={variant} className={cx("ab-btn", className)} {...props} />;
}
