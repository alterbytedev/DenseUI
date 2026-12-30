"use client";
import { useRef, useState, type ReactNode } from "react";
import { useText } from "./locale";

/** How a cell is edited: a text box, a number box, or a list of choices. */
export type CellEditor = "text" | "number" | string[];

/** A grid cell that turns into a field on click. Enter or leaving saves, Escape cancels. */
export function EditCell({ label, editor, value, onSave, children }: {
  /** Name of the field, for screen readers. */
  label: string;
  editor: CellEditor;
  value: string;
  /** Return (or resolve to) a message to refuse the value and keep the field open. */
  onSave: (value: string) => string | void | Promise<string | void>;
  children: ReactNode;
}) {
  const { t } = useText();
  const [draft, setDraft] = useState<string>();
  const [error, setError] = useState("");
  const busy = useRef(false);
  const back = useRef(false);
  // The reader moved on while a save was running: do not pull the focus back.
  const left = useRef(false);

  const close = (focus: boolean) => { back.current = focus; setDraft(undefined); setError(""); };
  const save = async (next: string, focus: boolean) => {
    if (busy.current) return;
    if (next === value) return close(focus);
    busy.current = true;
    left.current = false;
    try {
      const message = await onSave(next);
      if (message) setError(message);
      else close(focus && !left.current);
    } catch {
      setError(t("Could not save"));
    } finally {
      busy.current = false;
    }
  };

  if (draft === undefined) {
    return (
      <button type="button" className="ab-cell-edit" title={t("Edit")} onClick={() => setDraft(value)}
        ref={(el) => { if (el && back.current) { back.current = false; el.focus(); } }}>{children}</button>
    );
  }
  const shared = {
    className: "ab-input ab-cell-input", "aria-label": label, "aria-invalid": error ? true : undefined, title: error || undefined, autoFocus: true, value: draft,
  };
  // A number box gives no value for text such as "1e", which would clear the cell.
  const saveInput = (el: HTMLInputElement, focus: boolean) => {
    if (busy.current) left.current = !focus;
    else if (el.validity.badInput) setError(t("Enter a number"));
    else void save(draft, focus);
  };
  const field = Array.isArray(editor) ? (
    <select {...shared} onChange={(e) => { setDraft(e.target.value); void save(e.target.value, true); }} onBlur={() => { if (busy.current) left.current = true; else if (!error) close(false); }}
      onKeyDown={(e) => { if (e.key === "Escape") close(true); }}>
      {(editor.includes(value) ? editor : [value, ...editor]).map((o) => <option key={o}>{o}</option>)}
    </select>
  ) : (
    <input {...shared} type={editor} onChange={(e) => setDraft(e.target.value)} onBlur={(e) => saveInput(e.currentTarget, false)}
      onKeyDown={(e) => {
        if (e.key === "Enter") { e.preventDefault(); saveInput(e.currentTarget, true); }
        // The blur that follows must not save what was cancelled.
        if (e.key === "Escape") { e.preventDefault(); busy.current = true; close(true); queueMicrotask(() => { busy.current = false; }); }
      }} />
  );
  return <>{field}{error ? <span role="alert" className="ab-error">{error}</span> : null}</>;
}
