"use client";
import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cx } from "./cx";
import { useText } from "./locale";

export type BubbleProps = ComponentProps<"div"> & { tone?: "default" | "own" | "critical" };

/** The colored box around what was said. */
export function Bubble({ tone = "default", className, ...props }: BubbleProps) {
  return <div className={cx("ab-bubble", className)} data-tone={tone} {...props} />;
}

export type MessageProps = Omit<ComponentProps<"article">, "title"> & {
  author: string;
  /** When it was sent, already written out. */
  time?: string;
  /** Usually an Avatar. */
  avatar?: ReactNode;
  /** Written by the reader: shown at the other side. */
  own?: boolean;
  /** Under the text, such as Copy or Retry buttons. */
  actions?: ReactNode;
};

/** One message: who, when and the text in a Bubble. */
export function Message({ author, time, avatar, own, actions, className, children, ...props }: MessageProps) {
  return (
    <article className={cx("ab-message", className)} data-own={own || undefined} {...props}>
      {avatar}
      <div>
        <header><b>{author}</b>{time ? <time>{time}</time> : null}</header>
        <Bubble tone={own ? "own" : "default"}>{children}</Bubble>
        {actions ? <div className="ab-message-actions">{actions}</div> : null}
      </div>
    </article>
  );
}

/** Scrolls a conversation or a log. It follows new lines while you are at the bottom, and stays put while you read back. */
export function MessageScroller({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  const { t } = useText();
  const box = useRef<HTMLDivElement>(null);
  const [atEnd, setAtEnd] = useState(true);
  const toEnd = () => { box.current!.scrollTop = box.current!.scrollHeight; setAtEnd(true); };
  useEffect(() => { if (atEnd) box.current!.scrollTop = box.current!.scrollHeight; }, [children, atEnd]);
  return (
    <div className={cx("ab-scroller", className)}>
      <div ref={box} role="log" aria-label={label} tabIndex={0} onScroll={(e) => { const el = e.currentTarget; setAtEnd(el.scrollHeight - el.scrollTop - el.clientHeight < 8); }}>{children}</div>
      {atEnd ? null : <button type="button" className="ab-btn" data-variant="primary" onClick={toEnd}>{t("Latest")} ↓</button>}
    </div>
  );
}

export type AttachmentProps = {
  name: string;
  /** Already written out, such as "24 KB". */
  size?: string;
  /** Makes the name a download link. */
  href?: string;
  /** 0 to 100 while it is uploading. */
  progress?: number;
  error?: string;
  onRemove?: () => void;
  className?: string;
};

/** A file that is attached or on its way. */
export function Attachment({ name, size, href, progress, error, onRemove, className }: AttachmentProps) {
  const { t } = useText();
  return (
    <div className={cx("ab-attachment", className)} data-error={error ? true : undefined}>
      <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 1.5h6.5l3.5 3.5v9.5H3zM9 1.5V5.5h4" /></svg>
      {href ? <a href={href} download>{name}</a> : <b>{name}</b>}
      <span>{error ?? (progress === undefined ? size : `${Math.round(progress)}%`)}</span>
      {onRemove ? <button type="button" className="ab-btn" data-variant="ghost" aria-label={t("Remove {name}", { name })} onClick={onRemove}>×</button> : null}
    </div>
  );
}
