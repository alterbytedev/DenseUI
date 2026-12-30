"use client";
import { NavigationMenu as Base } from "@base-ui/react/navigation-menu";
import { cx } from "./cx";
import { usePlace } from "./density";

export type NavLink = { label: string; href: string; description?: string; current?: boolean };
/** A link, or a heading that opens a panel of links. */
export type NavItem = NavLink | { label: string; links: NavLink[] };

const Link = ({ link }: { link: NavLink }) => (
  <Base.Link href={link.href} active={link.current} className="ab-nav-link">
    {link.label}{link.description ? <small>{link.description}</small> : null}
  </Base.Link>
);

/** Site navigation with panels of links. For commands use Menu instead. */
export function NavigationMenu({ label, items, className }: { label: string; items: NavItem[]; className?: string }) {
  const { marker, adopt } = usePlace();
  return (
    <>
      {marker}
      <Base.Root aria-label={label} className={cx("ab-nav", className)}>
        <Base.List className="ab-nav-list">
          {items.map((item) => (
            <Base.Item key={item.label}>
              {"links" in item ? (
                <>
                  <Base.Trigger className="ab-nav-link">{item.label}<Base.Icon aria-hidden="true">▾</Base.Icon></Base.Trigger>
                  <Base.Content className="ab-nav-panel">{item.links.map((l) => <Link key={l.href} link={l} />)}</Base.Content>
                </>
              ) : <Link link={item} />}
            </Base.Item>
          ))}
        </Base.List>
        <Base.Portal>
          <Base.Positioner sideOffset={2} align="start" className="ab-positioner">
            <Base.Popup ref={adopt} className="ab-popup"><Base.Viewport /></Base.Popup>
          </Base.Positioner>
        </Base.Portal>
      </Base.Root>
    </>
  );
}
