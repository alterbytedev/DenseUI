"use client";
import { Toast as Base } from "@base-ui/react/toast";
import { usePlace } from "./density";
import { StatusDot, type Tone } from "./status";
import { useText } from "./locale";

const manager = Base.createToastManager();

export type ToastOptions = {
  title: string;
  description?: string;
  tone?: Exclude<Tone, "neutral">;
  /** Milliseconds before it goes away. 0 keeps it until closed. Default: 5000, critical ones stay. */
  timeout?: number;
  /** One button, for example Undo. The toast closes after it. */
  action?: { label: string; onClick: () => void };
};

/** Call from anywhere in the app. Needs one <Toaster /> on the page. */
export function toast({ title, description, tone, timeout, action }: ToastOptions) {
  const id: string = manager.add({
    title,
    description,
    type: tone,
    timeout: timeout ?? (tone === "critical" ? 0 : 5000),
    priority: tone === "critical" ? "high" : "low",
    actionProps: action ? { children: action.label, onClick: () => { action.onClick(); manager.close(id); } } : undefined,
  });
  return id;
}
toast.close = (id: string) => manager.close(id);

function List() {
  const { t } = useText();
  return Base.useToastManager().toasts.map((item) => (
    <Base.Root key={item.id} toast={item} className="ab-toast" data-tone={item.type}>
      <Base.Content className="ab-toast-content">
        {item.type ? <StatusDot tone={item.type as Tone} /> : null}
        <div className="ab-toast-text">
          <Base.Title />
          <Base.Description />
        </div>
        <Base.Action className="ab-btn" />
        <Base.Close className="ab-btn" data-variant="ghost" aria-label={t("Dismiss")}>×</Base.Close>
      </Base.Content>
    </Base.Root>
  ));
}

/** Messages in the bottom right corner. F6 moves the keyboard focus to them. */
export function Toaster({ limit = 4 }: { limit?: number }) {
  const { marker, adopt } = usePlace();
  return (
    <Base.Provider toastManager={manager} limit={limit}>
      {marker}
      <Base.Portal>
        <Base.Viewport ref={(node) => adopt(node)} className="ab-toasts">
          <List />
        </Base.Viewport>
      </Base.Portal>
    </Base.Provider>
  );
}
