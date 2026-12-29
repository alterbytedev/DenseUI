# Alterbyte UI

Dense UI components for ops consoles and admin apps. React + TypeScript, plain CSS driven by density tokens.

Status: v0.1 in progress (Phase 1: foundation).

## Densities

| Name | Control height | Text |
| --- | --- | --- |
| ultra | 24 px | 12 px |
| compact (default) | 28 px | 13 px |
| comfortable | 32 px | 14 px |

Set it with `<html data-density="compact">`, on any container, or with `<DensityProvider>` and `<DensitySwitch />`.

## Use it in Next.js

Copy `registry/alterbyte/` into `components/alterbyte/`, then:

```tsx
// app/layout.tsx
import "@/components/alterbyte/alterbyte.css";
```

```tsx
import { Button } from "@/components/alterbyte/button";
```

A shadcn registry file is built at `public/r/foundation.json`. Installing through the shadcn CLI is not tested yet.

## Components

Button, Input, Select, Checkbox, Field, Badge, DensityProvider, DensitySwitch, AppShell, AppHeader, Toolbar, AppBody, Sidebar, Main, StatusBar.

## Develop

```bash
npm install
npm run dev             # demo
npm run typecheck
npm run build:demo
npm run build:registry
python3 scripts/check-density.py   # needs Python Playwright
```

## License

MIT
