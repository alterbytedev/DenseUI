// Copied to app/login/page.tsx in the fresh Next.js app by scripts/test-install.mjs.
"use client";
import { LoginScreen } from "@/components/alterbyte/login-screen";
import { ThemeProvider, ThemeSwitch } from "@/components/alterbyte/theme";

export default function Login() {
  return (
    <ThemeProvider>
      <LoginScreen product="ALTERBYTE UI" header={<ThemeSwitch />} onSubmit={({ password }) => (password === "right" ? "Signed in" : "Wrong password")} />
    </ThemeProvider>
  );
}
