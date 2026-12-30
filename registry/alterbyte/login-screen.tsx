"use client";
import { useState, type FormEvent, type ReactNode } from "react";
import { AppBrand } from "./app-shell";
import { Button } from "./button";
import { cx } from "./cx";
import { Checkbox, Field, Input } from "./form";
import { useText } from "./locale";

export type Credentials = { username: string; password: string; remember: boolean };

export type LoginScreenProps = {
  /** Shown in the dark bar. A name gets the product mark; anything else is shown as it is. */
  product: ReactNode;
  title?: string;
  description?: ReactNode;
  /** Your sign-in. Return (or resolve to) a message to show it, for example "Wrong password". */
  onSubmit: (credentials: Credentials) => string | void | Promise<string | void>;
  /** Right side of the dark bar, for example a theme switch. */
  header?: ReactNode;
  /** Under the form: single sign-on button, help link. */
  children?: ReactNode;
  footer?: ReactNode;
  className?: string;
};

/** A sign-in screen. It checks that both fields are filled and nothing else: authentication is yours. */
export function LoginScreen({ product, title = "Sign in", description, onSubmit, header, children, footer, className }: LoginScreenProps) {
  const { t } = useText();
  const [missing, setMissing] = useState<{ username?: string; password?: string }>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const credentials = { username: String(data.get("username")).trim(), password: String(data.get("password")), remember: data.has("remember") };
    const next = { username: credentials.username ? undefined : t("Enter your user name"), password: credentials.password ? undefined : t("Enter your password") };
    setMissing(next);
    setError("");
    const first = next.username ? "username" : next.password ? "password" : "";
    if (first) return (form.elements.namedItem(first) as HTMLInputElement).focus();
    setBusy(true);
    try {
      setError((await onSubmit(credentials)) || "");
    } catch {
      setError(t("Sign-in failed. Try again."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={cx("ab-root ab-shell", className)}>
      <header className="ab-header">{typeof product === "string" ? <AppBrand name={product} /> : product}<span className="ab-header-end">{header}</span></header>
      <main className="ab-login">
        <form className="ab-frame ab-login-box" method="post" onSubmit={submit} noValidate aria-labelledby="ab-login-title">
          <div className="ab-frame-head"><h1 id="ab-login-title">{t(title)}</h1></div>
          <div className="ab-login-body">
            {description ? <p>{description}</p> : null}
            <p role="alert" className="ab-alert">{error}</p>
            <Field label={t("User name")} error={missing.username}><Input name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} /></Field>
            <Field label={t("Password")} error={missing.password}><Input name="password" type="password" autoComplete="current-password" /></Field>
            <Checkbox name="remember" label={t("Keep me signed in")} />
            <Button type="submit" variant="primary" disabled={busy}>{t(busy ? "Signing in…" : "Sign in")}</Button>
            {children}
          </div>
        </form>
      </main>
      {footer ? <footer className="ab-statusbar">{footer}</footer> : null}
    </div>
  );
}
