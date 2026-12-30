"use client";
import { useState, type ReactElement, type ReactNode, type RefObject } from "react";
import { AlertDialog } from "@base-ui/react/alert-dialog";
import { Dialog as Base } from "@base-ui/react/dialog";
import { Button } from "./button";
import { cx } from "./cx";
import { usePlace } from "./density";
import { useText } from "./locale";

export type DialogProps = {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Element that opens the dialog, usually a Button. Leave out when you control `open`. */
  trigger?: ReactElement;
  title: string;
  description?: ReactNode;
  children?: ReactNode;
  /** Buttons at the bottom. Wrap a Button in DialogClose to make it close the dialog. */
  footer?: ReactNode;
  size?: "small" | "medium" | "large";
  /** What gets focus on opening. Default: the first field or button. */
  initialFocus?: RefObject<HTMLElement | null>;
  className?: string;
};

export function Dialog({ open, defaultOpen, onOpenChange, trigger, title, description, children, footer, size = "medium", initialFocus, className }: DialogProps) {
  const { t } = useText();
  const { marker, adopt } = usePlace();
  return (
    <>
      {marker}
      <Base.Root open={open} defaultOpen={defaultOpen} onOpenChange={(next) => onOpenChange?.(next)}>
        {trigger ? <Base.Trigger render={trigger} /> : null}
        <Base.Portal>
          <Base.Backdrop className="ab-backdrop" />
          <Base.Popup ref={adopt} initialFocus={initialFocus} data-size={size} className={cx("ab-overlay ab-dialog", className)}>
            <div className="ab-overlay-head">
              <Base.Title>{title}</Base.Title>
              <Base.Close className="ab-btn" data-variant="ghost" aria-label={t("Close")}>×</Base.Close>
            </div>
            <div className="ab-overlay-body">
              {description ? <Base.Description>{description}</Base.Description> : null}
              {children}
            </div>
            {footer ? <div className="ab-overlay-foot">{footer}</div> : null}
          </Base.Popup>
        </Base.Portal>
      </Base.Root>
    </>
  );
}

/** Closes the surrounding Dialog: `<DialogClose render={<Button>Cancel</Button>} />` */
export const DialogClose = Base.Close;

export type ConfirmDialogProps = Pick<DialogProps, "open" | "onOpenChange" | "trigger" | "title" | "description"> & {
  confirmLabel: string;
  cancelLabel?: string;
  /** Red confirm button, for actions that cannot be undone. */
  danger?: boolean;
  /** Return a promise to keep the dialog open until it settles. If it rejects, the dialog stays open. */
  onConfirm: () => unknown;
};

/** Asks before doing something. Clicking outside does not close it. */
export function ConfirmDialog({ open: controlled, onOpenChange, trigger, title, description, confirmLabel, cancelLabel = "Cancel", danger, onConfirm }: ConfirmDialogProps) {
  const { t } = useText();
  const { marker, adopt } = usePlace();
  const [own, setOwn] = useState(false);
  const [busy, setBusy] = useState(false);
  const open = controlled ?? own;
  const setOpen = (next: boolean) => {
    setOwn(next);
    onOpenChange?.(next);
  };
  const confirm = async () => {
    setBusy(true);
    try {
      await onConfirm();
      setOpen(false);
    } catch (error) {
      console.error(error); // the dialog stays open; report the reason in your onConfirm
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      {marker}
      <AlertDialog.Root open={open} onOpenChange={(next) => (busy ? undefined : setOpen(next))}>
        {trigger ? <AlertDialog.Trigger render={trigger} /> : null}
        <AlertDialog.Portal>
          <AlertDialog.Backdrop className="ab-backdrop" />
          <AlertDialog.Popup ref={adopt} data-size="small" className="ab-overlay ab-dialog">
            <div className="ab-overlay-head"><AlertDialog.Title>{title}</AlertDialog.Title></div>
            {description ? <div className="ab-overlay-body"><AlertDialog.Description>{description}</AlertDialog.Description></div> : null}
            <div className="ab-overlay-foot">
              <AlertDialog.Close className="ab-btn" disabled={busy}>{t(cancelLabel)}</AlertDialog.Close>
              <Button variant={danger ? "danger" : "primary"} disabled={busy} onClick={confirm}>{busy ? t("Working...") : confirmLabel}</Button>
            </div>
          </AlertDialog.Popup>
        </AlertDialog.Portal>
      </AlertDialog.Root>
    </>
  );
}
