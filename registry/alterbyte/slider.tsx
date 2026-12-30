"use client";
import { Slider as Base } from "@base-ui/react/slider";
import { cx } from "./cx";
import { useText } from "./locale";

export type SliderProps = {
  label: string;
  /** A number, or two for a range. */
  value?: number | number[];
  defaultValue?: number | number[];
  onValueChange?: (value: number | number[]) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Written after the value. */
  unit?: string;
  disabled?: boolean;
  className?: string;
};

/** A number or range picked by dragging or with the arrow keys. The value is always written. */
export function Slider({ label, value, defaultValue, onValueChange, min = 0, max = 100, step = 1, unit = "", disabled, className }: SliderProps) {
  const { t, locale } = useText();
  const thumbs = [value ?? defaultValue ?? min].flat().length;
  return (
    <Base.Root value={value} defaultValue={defaultValue ?? (value === undefined ? min : undefined)} onValueChange={(next) => onValueChange?.(next as number | number[])}
      locale={locale} min={min} max={max} step={step} disabled={disabled} thumbAlignment="edge" className={cx("ab-slider", className)}>
      <Base.Label>{label}</Base.Label>
      <Base.Value className="ab-slider-value">{(formatted) => `${formatted.join(" – ")}${unit}`}</Base.Value>
      <Base.Control className="ab-slider-control">
        <Base.Track className="ab-slider-track">
          <Base.Indicator className="ab-slider-fill" />
          {Array.from({ length: thumbs }, (_, i) => <Base.Thumb key={i} index={i} className="ab-slider-thumb" aria-label={thumbs > 1 ? t(i ? "{label}, to" : "{label}, from", { label }) : label} />)}
        </Base.Track>
      </Base.Control>
    </Base.Root>
  );
}
