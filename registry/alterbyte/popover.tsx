"use client";
import type { ReactElement, ReactNode } from "react";
import { Popover as Base } from "@base-ui/react/popover";
import { PreviewCard } from "@base-ui/react/preview-card";
import { Tooltip as Tip } from "@base-ui/react/tooltip";
import { cx } from "./cx";
import { usePlace } from "./density";

type Side = "top" | "bottom" | "left" | "right";

export type PopoverProps = {
  /** Element that opens it, usually a Button. */
  trigger: ReactElement;
  children: ReactNode;
  /** Heading inside, also read as its name. */
  title?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  side?: Side;
  align?: "start" | "center" | "end";
  className?: string;
};

/** A small panel beside its trigger, for a short form or details. */
export function Popover({ trigger, children, title, open, defaultOpen, onOpenChange, side = "bottom", align = "start", className }: PopoverProps) {
  const { marker, adopt } = usePlace();
  return (
    <>
      {marker}
      <Base.Root open={open} defaultOpen={defaultOpen} onOpenChange={(next) => onOpenChange?.(next)}>
        <Base.Trigger render={trigger} />
        <Base.Portal>
          <Base.Positioner side={side} align={align} sideOffset={2} className="ab-positioner">
            <Base.Popup ref={adopt} className={cx("ab-popup ab-popover", className)}>
              {title ? <Base.Title className="ab-popover-title">{title}</Base.Title> : null}
              {children}
            </Base.Popup>
          </Base.Positioner>
        </Base.Portal>
      </Base.Root>
    </>
  );
}

export const PopoverClose = Base.Close;

/** Short hint on hover and keyboard focus. Never the only place for something important: touch screens do not show it. */
export function Tooltip({ text, side = "top", children }: { text: ReactNode; side?: Side; children: ReactElement }) {
  const { marker, adopt } = usePlace();
  return (
    <>
      {marker}
      <Tip.Root>
        <Tip.Trigger render={children} delay={300} />
        <Tip.Portal>
          <Tip.Positioner side={side} sideOffset={4} className="ab-positioner">
            <Tip.Popup ref={adopt} className="ab-popup ab-tooltip">{text}</Tip.Popup>
          </Tip.Positioner>
        </Tip.Portal>
      </Tip.Root>
    </>
  );
}

/** A preview of where a link goes, on hover and keyboard focus. */
export function HoverCard({ trigger, side = "bottom", children }: { trigger: ReactElement; side?: Side; children: ReactNode }) {
  const { marker, adopt } = usePlace();
  return (
    <>
      {marker}
      <PreviewCard.Root>
        <PreviewCard.Trigger render={trigger} delay={300} />
        <PreviewCard.Portal>
          <PreviewCard.Positioner side={side} sideOffset={4} className="ab-positioner">
            <PreviewCard.Popup ref={adopt} className="ab-popup ab-popover">{children}</PreviewCard.Popup>
          </PreviewCard.Positioner>
        </PreviewCard.Portal>
      </PreviewCard.Root>
    </>
  );
}
