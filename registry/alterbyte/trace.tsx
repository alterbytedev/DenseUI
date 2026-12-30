"use client";
import { useState, type ReactNode } from "react";
import { cx } from "./cx";
import { useText } from "./locale";

export type TraceStep = {
  id: string;
  title: ReactNode;
  description?: ReactNode;
  status?: "done" | "running" | "error" | "pending";
  /** At the end of the line, such as how long it took. */
  meta?: ReactNode;
  /** Shown when the line is opened. */
  detail?: ReactNode;
  /** Opened at the start. */
  defaultOpen?: boolean;
};

const MARK = { done: "✓", running: "…", error: "×", pending: "" };
const WORD = { done: "Done", running: "Running", error: "Failed", pending: "Waiting" };

function Line({ step }: { step: TraceStep }) {
  const { t } = useText();
  const [open, setOpen] = useState(step.defaultOpen ?? false);
  const status = step.status ?? "done";
  const body = (
    <>
      <span className="ab-trace-mark" role="img" aria-label={t(WORD[status])}>{MARK[status]}</span>
      <b>{step.title}</b>
      {step.description ? <span className="ab-trace-text">{step.description}</span> : null}
      {step.meta ? <span className="ab-trace-meta">{step.meta}</span> : null}
    </>
  );
  return (
    <li data-status={status}>
      {step.detail ? <button type="button" className="ab-trace-line" aria-expanded={open} onClick={() => setOpen(!open)}>{body}</button> : <div className="ab-trace-line">{body}</div>}
      {step.detail && open ? <div className="ab-trace-detail">{step.detail}</div> : null}
    </li>
  );
}

/** Steps of a job or an agent run, in order, each with its state. */
export function Trace({ label, steps, className }: { label: string; steps: TraceStep[]; className?: string }) {
  return <ol aria-label={label} className={cx("ab-trace", className)}>{steps.map((s) => <Line key={s.id} step={s} />)}</ol>;
}
