"use client";
import type { ReactNode } from "react";
import { Drawer as Base } from "@base-ui/react/drawer";
import { cx } from "./cx";
import { usePlace } from "./density";
import type { DialogProps } from "./dialog";
import { useText } from "./locale";

export type DrawerProps = Omit<DialogProps, "size" | "footer"> & { footer?: ReactNode; side?: "right" | "left" };

/** Panel from the side, for details of one item. Closes with Escape, a click outside or a swipe. */
export function Drawer({ open, defaultOpen, onOpenChange, trigger, title, description, children, footer, side = "right", initialFocus, className }: DrawerProps) {
  const { t } = useText();
  const { marker, adopt } = usePlace();
  return (
    <>
      {marker}
      <Base.Root open={open} defaultOpen={defaultOpen} onOpenChange={(next) => onOpenChange?.(next)} swipeDirection={side}>
        {trigger ? <Base.Trigger render={trigger} /> : null}
        <Base.Portal>
          <Base.Backdrop className="ab-backdrop" />
          <Base.Viewport>
            <Base.Popup ref={adopt} initialFocus={initialFocus} data-side={side} className={cx("ab-overlay ab-drawer", className)}>
              <div className="ab-overlay-head">
                <Base.Title>{title}</Base.Title>
                <Base.Close className="ab-btn" data-variant="ghost" aria-label={t("Close")}>×</Base.Close>
              </div>
              <Base.Content className="ab-overlay-body">
                {description ? <Base.Description>{description}</Base.Description> : null}
                {children}
              </Base.Content>
              {footer ? <div className="ab-overlay-foot">{footer}</div> : null}
            </Base.Popup>
          </Base.Viewport>
        </Base.Portal>
      </Base.Root>
    </>
  );
}

export const DrawerClose = Base.Close;
