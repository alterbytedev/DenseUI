"use client";
import type { ReactElement, ReactNode } from "react";
import { ContextMenu as Base } from "@base-ui/react/context-menu";
import { usePlace } from "./density";

export type ContextMenuProps = {
  /** Area that opens the menu: right click, long press, or the menu key on a focused element in it. */
  trigger: ReactElement;
  /** MenuItem, MenuSeparator and the other parts from menu. */
  children: ReactNode;
};

/** Commands for the thing under the pointer. Offer the same commands somewhere visible too. */
export function ContextMenu({ trigger, children }: ContextMenuProps) {
  const { marker, adopt } = usePlace();
  return (
    <>
      {marker}
      <Base.Root>
        <Base.Trigger render={trigger} />
        <Base.Portal>
          <Base.Positioner className="ab-positioner">
            <Base.Popup ref={adopt} className="ab-popup">{children}</Base.Popup>
          </Base.Positioner>
        </Base.Portal>
      </Base.Root>
    </>
  );
}
