"use client";
import type { ComponentProps } from "react";
import { Menubar as Base } from "@base-ui/react/menubar";
import { cx } from "./cx";

/** A row of menus, like a desktop app: put Menu parts from menu inside. Arrow keys move between them. Needs an aria-label. */
export function Menubar({ className, ...props }: Omit<ComponentProps<typeof Base>, "className"> & { className?: string }) {
  return <Base className={cx("ab-menubar", className)} {...props} />;
}
