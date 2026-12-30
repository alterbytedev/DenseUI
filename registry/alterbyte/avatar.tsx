"use client";
import type { ComponentProps } from "react";
import { Avatar as Base } from "@base-ui/react/avatar";
import { cx } from "./cx";

export type AvatarProps = {
  /** Person or thing shown. Also gives the initials. */
  name: string;
  /** Picture. The initials show until it loads, and if it fails. */
  src?: string;
  className?: string;
};

export function Avatar({ name, src, className }: AvatarProps) {
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => [...w][0]).join("").toUpperCase();
  return (
    <Base.Root role="img" aria-label={name} title={name} className={cx("ab-avatar", className)}>
      {src ? <Base.Image src={src} alt="" /> : null}
      <Base.Fallback>{initials}</Base.Fallback>
    </Base.Root>
  );
}

/** Avatars overlapping in a row. */
export function AvatarGroup({ className, ...props }: ComponentProps<"div">) {
  return <div role="group" className={cx("ab-avatars", className)} {...props} />;
}
