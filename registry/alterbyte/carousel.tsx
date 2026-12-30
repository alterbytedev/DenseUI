"use client";
import { Children, useRef, useState, type ReactNode } from "react";
import { cx } from "./cx";

export type CarouselProps = {
  label: string;
  /** One element per slide. */
  children: ReactNode;
  className?: string;
};

/** Slides side by side, moved by swiping, scrolling or the buttons. It never moves on its own. */
export function Carousel({ label, children, className }: CarouselProps) {
  const track = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const slides = Children.toArray(children);
  const go = (i: number) => {
    const slide = track.current!.children[i] as HTMLElement;
    track.current!.scrollTo({ left: slide.offsetLeft, behavior: "smooth" });
    setAt(i);
  };
  return (
    <section aria-roledescription="carousel" aria-label={label} className={cx("ab-carousel", className)}>
      <div ref={track} tabIndex={0} role="group" aria-label={`${label}, slides`} className="ab-carousel-track"
        onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
        {slides.map((slide, i) => <div key={i} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${slides.length}`}>{slide}</div>)}
      </div>
      <div className="ab-carousel-bar">
        <button type="button" className="ab-btn" aria-label="Previous slide" disabled={at <= 0} onClick={() => go(at - 1)}>‹</button>
        <span aria-live="polite">{at + 1} / {slides.length}</span>
        <button type="button" className="ab-btn" aria-label="Next slide" disabled={at >= slides.length - 1} onClick={() => go(at + 1)}>›</button>
      </div>
    </section>
  );
}
