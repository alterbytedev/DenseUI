"use client";
import type { ComponentProps } from "react";
import { Toolbar as Base } from "@base-ui/react/toolbar";
import { cx } from "./cx";
import type { ButtonProps } from "./button";

type Plain<P> = Omit<P, "className"> & { className?: string };

/** Row of commands: one Tab stop, arrow keys move inside. Set `landmark` when it sits directly in AppShell. */
export function Toolbar({ landmark, className, "aria-label": label, ...props }: Plain<ComponentProps<typeof Base.Root>> & { landmark?: boolean; "aria-label": string }) {
  const bar = <Base.Root aria-label={label} className={cx("ab-toolbar", className)} {...props} />;
  return landmark ? <section aria-label={label}>{bar}</section> : bar;
}
export function ToolbarButton({ variant = "default", className, ...props }: Plain<ComponentProps<typeof Base.Button>> & Pick<ButtonProps, "variant">) {
  return <Base.Button data-variant={variant} className={cx("ab-btn", className)} {...props} />;
}
export function ToolbarGroup({ className, ...props }: Plain<ComponentProps<typeof Base.Group>>) {
  return <Base.Group className={cx("ab-toolbar-group", className)} {...props} />;
}
export function ToolbarSeparator({ className, ...props }: Plain<ComponentProps<typeof Base.Separator>>) {
  return <Base.Separator className={cx("ab-toolbar-line", className)} {...props} />;
}
