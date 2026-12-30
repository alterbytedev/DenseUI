"use client";
import { useCallback, useSyncExternalStore, type ReactNode } from "react";
import { cx } from "./cx";
import { useText } from "./locale";

export type DesktopOnlyProps = {
  /** The screen that needs the room. It is not rendered at all on a narrower window. */
  children: ReactNode;
  /** In CSS pixels. 1024 lets a tablet held sideways in. */
  minWidth?: number;
  title?: string;
  message?: ReactNode;
  /** Dark bar above the message, for example your app name and menu. */
  header?: ReactNode;
  /** Under the message, for example a link to a page that does work on a phone. */
  action?: ReactNode;
  className?: string;
};

/**
 * For screens too dense for a phone: shows a message instead. It follows the window, so turning a tablet
 * sideways brings the screen back. The server renders the screen; a narrow browser swaps it after loading.
 */
export function DesktopOnly({ children, minWidth = 1024, title = "Desktop only", message = "This page is only available on desktop (wide screen). It is not supported on mobile devices.", header, action, className }: DesktopOnlyProps) {
  const { t } = useText();
  const query = `(min-width: ${minWidth}px)`;
  const subscribe = useCallback((notify: () => void) => {
    const list = window.matchMedia(query);
    list.addEventListener("change", notify);
    return () => list.removeEventListener("change", notify);
  }, [query]);
  const wide = useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => true);

  if (wide) return children;
  return (
    <div className={cx("ab-root ab-shell", className)}>
      {header ? <header className="ab-header">{header}</header> : null}
      <main className="ab-narrow">
        <div role="alert">
          <h1>{t(title)}</h1>
          <p>{typeof message === "string" ? t(message) : message}</p>
        </div>
        <p className="ab-hint">{t("It needs a window at least {width} px wide.", { width: minWidth })}</p>
        {action}
      </main>
    </div>
  );
}
