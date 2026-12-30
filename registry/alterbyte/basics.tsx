import type { ComponentProps } from "react";
import { cx } from "./cx";

/** A key on the keyboard. */
export function Kbd({ className, ...props }: ComponentProps<"kbd">) {
  return <kbd className={cx("ab-kbd", className)} {...props} />;
}

export function Separator({ orientation = "horizontal", className, ...props }: ComponentProps<"div"> & { orientation?: "horizontal" | "vertical" }) {
  return <div role="separator" aria-orientation={orientation} className={cx("ab-separator", className)} {...props} />;
}

/** Grey bar where content is loading. Give it the size of what will come. Set aria-busy on the area around it. */
export function Skeleton({ className, ...props }: ComponentProps<"div">) {
  return <div aria-hidden="true" className={cx("ab-skeleton", className)} {...props} />;
}

/** Something is happening and the end is not known. With a known amount use Progress. */
export function Spinner({ label = "Loading", className, ...props }: ComponentProps<"span"> & { label?: string }) {
  return <span role="status" aria-label={label} className={cx("ab-spinner", className)} {...props} />;
}

/** Keeps its content at one width to height, such as 16 / 9. */
export function AspectRatio({ ratio = 16 / 9, className, style, ...props }: ComponentProps<"div"> & { ratio?: number }) {
  return <div className={cx("ab-ratio", className)} style={{ aspectRatio: ratio, ...style }} {...props} />;
}

/** A box that scrolls, with thin scrollbars and keyboard scrolling. Give it a height and an aria-label. */
export function ScrollArea({ className, ...props }: ComponentProps<"div">) {
  return <div role="region" tabIndex={0} className={cx("ab-scroll-area", className)} {...props} />;
}

/** Styles running text: headings, lists, tables, links and code from plain HTML or Markdown. */
export function Typography({ className, ...props }: ComponentProps<"div">) {
  return <div className={cx("ab-prose", className)} {...props} />;
}
