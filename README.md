# Alterbyte UI

Dense UI components for ops consoles and admin apps. React 19 + TypeScript, styled by density tokens, ready for Tailwind CSS v4.

Status: v0.1 in progress. The foundation is done; data grid, tree and dialogs come next.

## Densities

| Name | Control height | Text |
| --- | --- | --- |
| ultra | 24 px | 12 px |
| compact (default) | 28 px | 13 px |
| comfortable | 32 px | 14 px |

Set it with `<html data-density="compact">`, on any container, or with `<DensityProvider>` and `<DensitySwitch />`.

## Use it in Next.js

The kit is not published yet. From a clone of this repo, in your own app:

```bash
npx shadcn@latest init
npx shadcn@latest add /path/to/alterbyte-ui/public/r/foundation.json
```

The files land in `components/alterbyte/`. Add one line to `app/globals.css`, next to the other imports:

```css
@import "tailwindcss";
@import "../components/alterbyte/tailwind.css";
```

With a `src/` folder the line is the same, because `components/` moves too.

```tsx
import { Button } from "@/components/alterbyte/button";
```

### Without Tailwind

Copy `registry/alterbyte/` into your app and import `alterbyte.css` instead of `tailwind.css`. The components look the same.

### Tailwind utilities

They follow the density of the nearest `data-density`:

| Utility | Meaning |
| --- | --- |
| `h-ab-row` | control and row height |
| `px-ab-pad`, `gap-ab-gap` | inner space, space between controls |
| `w-ab-side` | sidebar width |
| `text-ab`, `text-ab-small` | text sizes |
| `bg-ab-surface`, `text-ab-muted`, `border-ab-line`, ... | kit colors, see `tailwind.css` |

Classes you pass in `className` win over the kit: `<Button className="px-6">`.

## Components

Button, Input, Select, Checkbox, Field, Badge, DensityProvider, DensitySwitch, AppShell, AppHeader, Toolbar, AppBody, Sidebar, Main, StatusBar.

## Develop

Needs Node 22.12 or newer.

```bash
npm install
npx playwright install chromium   # once
npm run dev                       # demo: operations console; add #components for the single components
npm run check                     # types, unit tests, licenses, registry, browser and accessibility tests
npm run test:install              # installs the kit into a fresh Next.js app; needs network
```

After changing a file in `registry/`, run `npm run build:registry` and commit `public/r/`. `npm run check` fails if you forget.

## License

MIT. Packages used are listed in [THIRD_PARTY.md](THIRD_PARTY.md).
