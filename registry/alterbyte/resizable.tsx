"use client";
import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { cx } from "./cx";

export type ResizableProps = {
  /** Name of the divider, read by screen readers. */
  label: string;
  /** Exactly two panes. */
  children: [ReactNode, ReactNode];
  /** "horizontal": side by side. "vertical": one above the other. */
  direction?: "horizontal" | "vertical";
  /** Size of the first pane at the start, in percent. */
  defaultSize?: number;
  min?: number;
  max?: number;
  onSizeChange?: (size: number) => void;
  className?: string;
};

/** Two panes with a divider to drag, or to move with the arrow keys. Nest it for more panes. */
export function Resizable({ label, children, direction = "horizontal", defaultSize = 50, min = 10, max = 90, onSizeChange, className }: ResizableProps) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(defaultSize);
  const across = direction === "horizontal";
  const set = (next: number) => {
    const kept = Math.min(max, Math.max(min, Math.round(next)));
    setSize(kept);
    onSizeChange?.(kept);
  };
  const drag = (e: PointerEvent<HTMLDivElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const r = box.current!.getBoundingClientRect();
    set(across ? ((e.clientX - r.left) / r.width) * 100 : ((e.clientY - r.top) / r.height) * 100);
  };
  const key = (e: KeyboardEvent) => {
    const next = { [across ? "ArrowLeft" : "ArrowUp"]: size - 5, [across ? "ArrowRight" : "ArrowDown"]: size + 5, Home: min, End: max }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    set(next);
  };
  return (
    <div ref={box} className={cx("ab-split", className)} data-direction={direction}>
      <div style={{ flexBasis: `${size}%` }}>{children[0]}</div>
      <div role="separator" tabIndex={0} aria-label={label} aria-orientation={across ? "vertical" : "horizontal"} aria-valuenow={size} aria-valuemin={min} aria-valuemax={max}
        onPointerDown={(e) => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); }} onPointerMove={drag} onKeyDown={key} />
      <div style={{ flexBasis: 0, flexGrow: 1 }}>{children[1]}</div>
    </div>
  );
}
