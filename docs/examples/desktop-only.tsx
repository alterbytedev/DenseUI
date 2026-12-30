"use client";

import { DesktopOnly } from "../../registry/alterbyte/desktop-only";

export default function Example() {
  return (
    <DesktopOnly minWidth={1024} action={<a href="/help">Read the help instead</a>}>
      <div>Your dense screen</div>
    </DesktopOnly>
  );
}
