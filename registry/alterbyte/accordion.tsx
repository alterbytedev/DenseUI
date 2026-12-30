"use client";
import type { ReactNode } from "react";
import { Accordion as Base } from "@base-ui/react/accordion";
import { Collapsible as Fold } from "@base-ui/react/collapsible";
import { cx } from "./cx";

type Plain<P> = Omit<P, "className"> & { className?: string };

/** Sections that open and close. `multiple` lets several stay open. */
export function Accordion({ className, ...props }: Plain<Base.Root.Props>) {
  return <Base.Root className={cx("ab-accordion", className)} {...props} />;
}

export function AccordionItem({ value, title, disabled, children }: { value: string; title: ReactNode; disabled?: boolean; children: ReactNode }) {
  return (
    <Base.Item value={value} disabled={disabled} className="ab-fold">
      <Base.Header>
        <Base.Trigger className="ab-fold-head"><span aria-hidden="true" className="ab-fold-mark" />{title}</Base.Trigger>
      </Base.Header>
      <Base.Panel className="ab-fold-body">{children}</Base.Panel>
    </Base.Item>
  );
}

/** One section that opens and closes. */
export function Collapsible({ title, open, defaultOpen, onOpenChange, className, children }: { title: ReactNode; open?: boolean; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void; className?: string; children: ReactNode }) {
  return (
    <Fold.Root open={open} defaultOpen={defaultOpen} onOpenChange={(next) => onOpenChange?.(next)} className={cx("ab-fold", className)}>
      <Fold.Trigger className="ab-fold-head"><span aria-hidden="true" className="ab-fold-mark" />{title}</Fold.Trigger>
      <Fold.Panel className="ab-fold-body">{children}</Fold.Panel>
    </Fold.Root>
  );
}
