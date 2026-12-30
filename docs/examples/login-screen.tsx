"use client";

import { LoginScreen } from "../../registry/alterbyte/login-screen";

export default function Example() {
  return (
    <LoginScreen
      product="My console"
      onSubmit={async (credentials) => {
        const response = await fetch("/api/sign-in", { method: "POST", body: JSON.stringify(credentials) });
        if (!response.ok) return "Wrong user name or password";
        location.assign("/");
      }}
    />
  );
}
