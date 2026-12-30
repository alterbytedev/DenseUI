"use client";
import { useEffect, useState, type ReactElement } from "react";
import { Autocomplete } from "@base-ui/react/autocomplete";
import { Dialog } from "@base-ui/react/dialog";
import { Button, type ButtonProps } from "./button";
import { cx } from "./cx";
import { usePlace } from "./density";
import { useText } from "./locale";

export type Command = {
  id: string;
  label: string;
  /** Extra words that also find it. */
  keywords?: string;
  /** Short text at the right, such as a type or a key. */
  hint?: string;
  run: () => void;
};
export type CommandGroup = { label: string; items: Command[] };

export type CommandPaletteProps = {
  groups: CommandGroup[];
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: ReactElement;
  /** Ctrl+K or Cmd+K opens it. */
  hotkey?: boolean;
  placeholder?: string;
  label?: string;
};

const matches = (command: Command, query: string) => {
  const text = `${command.label} ${command.keywords ?? ""}`.toLowerCase();
  return query.toLowerCase().split(/\s+/).every((word) => text.includes(word));
};

/** A trigger that looks like a search field. On a phone only the magnifier shows. */
export function SearchButton({ children = "Search...", className, ...props }: ButtonProps) {
  const { t } = useText();
  return (
    <Button className={cx("ab-search", className)} {...props}>
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><circle cx="7" cy="7" r="4.5" /><path d="M10.5 10.5 14 14" /></svg>
      <span>{typeof children === "string" ? t(children) : children}</span>
      <kbd>Ctrl K</kbd>
    </Button>
  );
}

/** Search box for everything the app can do. Arrows move, Enter runs, Escape closes. */
export function CommandPalette({ groups, open: controlled, onOpenChange, trigger, hotkey = true, placeholder = "Type a command or a name...", label = "Command palette" }: CommandPaletteProps) {
  const { t } = useText();
  const { marker, adopt } = usePlace();
  const [own, setOwn] = useState(false);
  const open = controlled ?? own;
  const setOpen = (next: boolean) => {
    setOwn(next);
    onOpenChange?.(next);
  };

  useEffect(() => {
    if (!hotkey) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "k" || !(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey) return;
      e.preventDefault();
      setOwn(true);
      onOpenChange?.(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hotkey, onOpenChange]);

  return (
    <>
      {marker}
      <Dialog.Root open={open} onOpenChange={setOpen}>
        {trigger ? <Dialog.Trigger render={trigger} /> : null}
        <Dialog.Portal>
          <Dialog.Backdrop className="ab-backdrop" />
          <Dialog.Popup ref={adopt} className="ab-overlay ab-palette" aria-label={t(label)}>
            <Autocomplete.Root inline open items={groups} autoHighlight="always" keepHighlight itemToStringValue={(c: Command) => c.label} filter={matches}>
              <Autocomplete.Input className="ab-input" aria-label={t(label)} placeholder={t(placeholder)} />
              <Autocomplete.Empty className="ab-palette-empty">{t("Nothing matches")}</Autocomplete.Empty>
              <Autocomplete.List className="ab-palette-list">
                {(group: CommandGroup) => (
                  <Autocomplete.Group key={group.label} items={group.items}>
                    <Autocomplete.GroupLabel className="ab-menu-label">{group.label}</Autocomplete.GroupLabel>
                    <Autocomplete.Collection>
                      {(command: Command) => (
                        <Autocomplete.Item key={command.id} value={command} className="ab-menu-item" onClick={() => { setOpen(false); command.run(); }}>
                          {command.label}{command.hint ? <span className="ab-menu-end">{command.hint}</span> : null}
                        </Autocomplete.Item>
                      )}
                    </Autocomplete.Collection>
                  </Autocomplete.Group>
                )}
              </Autocomplete.List>
            </Autocomplete.Root>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
