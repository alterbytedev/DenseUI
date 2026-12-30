"use client";
import { cloneElement, useId, type ReactElement, type ReactNode } from "react";
import { cx } from "./cx";
import { useText } from "./locale";

export type SettingsSection = { id: string; label: string };

export type SettingsLayoutProps = {
  sections: SettingsSection[];
  current: string;
  onSelect: (id: string) => void;
  /** SettingsGroup elements. They fill the width in one or two columns. */
  children: ReactNode;
  /** The save bar: status on the left, buttons on the right. */
  footer?: ReactNode;
  className?: string;
};

/** Sections on the left, their settings on the right. Place it in an AppBody: it holds the page's <main>. */
export function SettingsLayout({ sections, current, onSelect, children, footer, className }: SettingsLayoutProps) {
  const { t } = useText();
  return (
    <div className={cx("ab-settings", className)}>
      <nav className="ab-settings-nav" aria-label={t("Settings sections")}>
        {sections.map((s) => <button key={s.id} type="button" aria-current={s.id === current ? "page" : undefined} onClick={() => onSelect(s.id)}>{s.label}</button>)}
      </nav>
      <main className="ab-settings-main">
        <div className="ab-settings-groups">{children}</div>
        {footer ? <div className="ab-settings-foot">{footer}</div> : null}
      </main>
    </div>
  );
}

export function SettingsGroup({ title, children }: { title: string; children: ReactNode }) {
  const id = useId();
  return (
    <section className="ab-frame" aria-labelledby={id}>
      <div className="ab-frame-head"><h2 id={id}>{title}</h2></div>
      {children}
    </section>
  );
}

type Control = ReactElement<{ id?: string; "aria-labelledby"?: string; "aria-describedby"?: string; "aria-invalid"?: boolean }>;

/** One setting: name on the left, control on the right. */
export function SettingRow({ label, hint, error, children }: { label: string; hint?: ReactNode; error?: ReactNode; children: Control }) {
  const auto = useId();
  const id = children.props.id ?? auto;
  const note = error || hint;
  const describedBy = [children.props["aria-describedby"], note ? `${id}-note` : null].filter(Boolean).join(" ") || undefined;
  return (
    <div className="ab-setting">
      <label id={`${id}-label`} htmlFor={id}>{label}</label>
      <div>
        {cloneElement(children, { id, "aria-labelledby": `${id}-label`, "aria-describedby": describedBy, "aria-invalid": error ? true : children.props["aria-invalid"] })}
        {note ? <span id={`${id}-note`} className={error ? "ab-error" : "ab-hint"}>{note}</span> : null}
      </div>
    </div>
  );
}
