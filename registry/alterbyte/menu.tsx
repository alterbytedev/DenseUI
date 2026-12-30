"use client";
import { createContext, useContext, type ComponentProps, type ReactNode } from "react";
import { Menu as Base } from "@base-ui/react/menu";
import { cx } from "./cx";
import { usePlace } from "./density";

type Plain<P> = Omit<P, "className"> & { className?: string };
const Place = createContext<ReturnType<typeof usePlace>["adopt"] | undefined>(undefined);

export function Menu({ modal = false, ...props }: ComponentProps<typeof Base.Root>) {
  const place = usePlace();
  return (
    <Place.Provider value={place.adopt}>
      {place.marker}
      <Base.Root modal={modal} {...props} />
    </Place.Provider>
  );
}

/** A button by default. In a Toolbar use `<MenuTrigger render={<ToolbarButton />}>`. */
export function MenuTrigger({ className, render, children, ...props }: Plain<ComponentProps<typeof Base.Trigger>>) {
  return <Base.Trigger render={render} className={cx(!render && "ab-btn", className)} {...props}>{children} <span aria-hidden="true">▾</span></Base.Trigger>;
}

export function MenuContent({ className, align = "start", side = "bottom", children }: { className?: string; align?: "start" | "center" | "end"; side?: "top" | "bottom" | "left" | "right"; children: ReactNode }) {
  const adopt = useContext(Place);
  return (
    <Base.Portal>
      <Base.Positioner align={align} side={side} sideOffset={2} className="ab-positioner">
        <Base.Popup ref={adopt} className={cx("ab-popup", className)}>{children}</Base.Popup>
      </Base.Positioner>
    </Base.Portal>
  );
}

export function MenuItem({ className, shortcut, danger, children, ...props }: Plain<ComponentProps<typeof Base.Item>> & { shortcut?: string; danger?: boolean }) {
  return (
    <Base.Item className={cx("ab-menu-item", className)} data-tone={danger ? "danger" : undefined} {...props}>
      <span className="ab-menu-check" />{children}{shortcut ? <kbd className="ab-menu-end">{shortcut}</kbd> : null}
    </Base.Item>
  );
}

export function MenuCheckboxItem({ className, children, ...props }: Plain<ComponentProps<typeof Base.CheckboxItem>>) {
  return (
    <Base.CheckboxItem className={cx("ab-menu-item", className)} {...props}>
      <span className="ab-menu-check"><Base.CheckboxItemIndicator>✓</Base.CheckboxItemIndicator></span>{children}
    </Base.CheckboxItem>
  );
}

export const MenuRadioGroup = Base.RadioGroup;
export function MenuRadioItem({ className, children, ...props }: Plain<ComponentProps<typeof Base.RadioItem>>) {
  return (
    <Base.RadioItem className={cx("ab-menu-item", className)} {...props}>
      <span className="ab-menu-check"><Base.RadioItemIndicator>●</Base.RadioItemIndicator></span>{children}
    </Base.RadioItem>
  );
}

export function MenuGroup({ label, children }: { label: string; children: ReactNode }) {
  return <Base.Group><Base.GroupLabel className="ab-menu-label">{label}</Base.GroupLabel>{children}</Base.Group>;
}

export function MenuSeparator() {
  return <Base.Separator className="ab-menu-line" />;
}

export function SubMenu({ label, children }: { label: ReactNode; children: ReactNode }) {
  const adopt = useContext(Place);
  return (
    <Base.SubmenuRoot>
      <Base.SubmenuTrigger className="ab-menu-item"><span className="ab-menu-check" />{label}<span aria-hidden="true" className="ab-menu-end"><span className="ab-flip">▸</span></span></Base.SubmenuTrigger>
      <Base.Portal>
        <Base.Positioner className="ab-positioner" sideOffset={2}>
          <Base.Popup ref={adopt} className="ab-popup">{children}</Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.SubmenuRoot>
  );
}
