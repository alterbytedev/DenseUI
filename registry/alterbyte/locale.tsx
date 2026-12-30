"use client";
import { createContext, useContext, useMemo, type ReactNode } from "react";

/** The kit's English text to your own, such as `{ "Close": "Tutup" }`. Keep {names} in braces as they are. */
export type Messages = Record<string, string>;

const Ctx = createContext<{ locale?: string; messages: Messages }>({ messages: {} });

/** Sets the number and date format and translates the kit's own words. Without it: English, en-US numbers, en-GB dates. */
export function LocaleProvider({ locale, messages, children }: {
  /** Number and date format, such as "id-ID". */
  locale?: string;
  /** English text of the kit to yours. Keep the object outside the component. */
  messages?: Messages;
  children: ReactNode;
}) {
  const value = useMemo(() => ({ locale, messages: messages ?? {} }), [locale, messages]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** The kit's translator: `t("{n} rows", { n: 5 })`. A text with no translation stays as written. */
export function useText() {
  const { locale, messages } = useContext(Ctx);
  const t = (text: string, values?: Record<string, string | number>) =>
    (messages[text] ?? text).replace(/\{(\w+)\}/g, (all, key: string) => (values && key in values ? String(values[key]) : all));
  return { locale, t };
}
