"use client";
import { useState, type ReactNode } from "react";
import { cx } from "./cx";
import { useText } from "./locale";

export type CodeBlockProps = {
  code: string;
  /** Name in the title bar, such as a file name. Also read as the name of the block. */
  title: string;
  lineNumbers?: boolean;
  /** Number of the first line. */
  startLine?: number;
  /** Line numbers, counted as shown, to mark. */
  highlight?: number[];
  /** Shows lines starting with + and - as added and removed. */
  diff?: boolean;
  /** Wraps long lines instead of scrolling sideways. */
  wrap?: boolean;
  /** Your highlighter: gets one line and returns it colored. */
  renderLine?: (line: string) => ReactNode;
  className?: string;
};

/** Code, terminal output, logs or a diff, with a copy button. */
export function CodeBlock({ code, title, lineNumbers, startLine = 1, highlight, diff, wrap, renderLine, className }: CodeBlockProps) {
  const [state, setState] = useState("Copy");
  const { t } = useText();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setState("Copied");
    } catch {
      setState("Cannot copy here"); // no clipboard on a plain http address
    }
    setTimeout(() => setState("Copy"), 2000);
  };
  return (
    <figure className={cx("ab-frame ab-codeblock", className)} data-wrap={wrap || undefined}>
      <figcaption className="ab-frame-head">
        <b>{title}</b>
        <div className="ab-frame-actions"><button type="button" className="ab-btn" onClick={copy} aria-label={`${t(state)} ${title}`}>{t(state)}</button></div>
      </figcaption>
      <pre tabIndex={0} role="region" aria-label={title}>
        <code>
          {code.replace(/\n$/, "").split("\n").map((line, i) => {
            const number = startLine + i;
            const kind = highlight?.includes(number) ? "mark" : diff && line.startsWith("+") ? "added" : diff && line.startsWith("-") ? "removed" : undefined;
            return (
              <span key={i} className="ab-line" data-kind={kind}>
                {lineNumbers ? <span aria-hidden="true" className="ab-line-number">{number}</span> : null}
                {renderLine ? renderLine(line) : line}{"\n"}
              </span>
            );
          })}
        </code>
      </pre>
    </figure>
  );
}
