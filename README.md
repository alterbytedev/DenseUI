# Dense UI by Alterbyte

Very dense React components for operations consoles and admin apps. React 19 + TypeScript, sized by density tokens, ready for Tailwind CSS v4. Free and MIT licensed.

**[Live demo](https://denseui.alterbytelabs.com/demo/)** · **[Documentation](https://denseui.alterbytelabs.com)** · [Changelog](CHANGELOG.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md)

[![The operations console of the demo: key figures, charts, SQL list and session grid on one screen](docs/public/og.png)](https://denseui.alterbytelabs.com/demo/)

- **Dense:** 18 px read-only rows and 12 px text by default, with two roomier densities.
- **Complete:** data grid, charts, trees, date pickers, overlays, app shell, sign-in and settings screens.
- **Yours:** the shadcn CLI copies the source into your app. There is no package to depend on.
- **Keyboard and themes:** every component works from the keyboard, in light and dark, left to right and right to left.

## Quick start

In a Next.js app:

```bash
npx shadcn@latest init
npx shadcn@latest registry add @alterbyte=https://denseui.alterbytelabs.com/r/{name}.json
npx shadcn@latest add @alterbyte/all        # or one part: @alterbyte/data-grid
```

The files land in `components/alterbyte/`. A part brings along what it needs. Add the second line to `app/globals.css`:

```css
@import "tailwindcss";
@import "../components/alterbyte/tailwind.css";
```

With a `src/` folder the line is the same, because `components/` moves too.

```tsx
import { Button } from "@/components/alterbyte/button";
```

## Densities

| Name | Control height | Text |
| --- | --- | --- |
| ultra (default) | 24 px | 12 px |
| compact | 28 px | 13 px |
| comfortable | 32 px | 14 px |

Set it with `<html data-density="ultra">`, on any container, or with `<DensityProvider>` and `<DensitySwitch />`. On phones (up to 640 px) every density uses 14 px text, and fields use 16 px so the page does not zoom.

## Without Tailwind

The grid, tabs, toolbar and chart also need the packages listed in [THIRD_PARTY.md](THIRD_PARTY.md). Copy `registry/alterbyte/` into your app and import `alterbyte.css` instead of `tailwind.css`. The components look the same.

## Tailwind utilities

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

| Install | Gives you |
| --- | --- |
| `foundation` | Button, ButtonGroup, Input, Textarea, Select, Checkbox, RadioGroup, Label, InputGroup, FileInput, Field, Badge, DensityProvider, DensitySwitch, AppShell, AppHeader, AppBrand, AppBody, Sidebar, CollapsibleSidebar, Main, StatusBar, LocaleProvider |
| `data-grid` | DataGrid: sort, filter, select (Shift for a range), pages or virtual rows, server mode, resize, pin and hide columns, edit cells, CSV export |
| `data-table` | DataTable: read-only, with the densest rows |
| `tree` | Tree: levels, filter, full keyboard support |
| `tabs` | Tabs, TabList, Tab, TabPanel |
| `toolbar` | Toolbar, ToolbarButton, ToolbarGroup, ToolbarSeparator |
| `breadcrumb` | Breadcrumb, BreadcrumbItem |
| `object-header` | ObjectHeader: name, status, facts and actions |
| `stat-strip` | StatStrip, StatGroup, Stat (a figure can open what is behind it) |
| `panel` | Panel, PanelGrid (12 columns) |
| `time-chart` | TimeChart, TimeChartPanel: lines or stacked areas, limit line, table view |
| `meter`, `sparkline`, `status` | Meter, BarValue, Sparkline, StatusDot, StatusText |
| `dialog` | Dialog, DialogClose, ConfirmDialog (stays open until the action ends) |
| `drawer` | Drawer, DrawerClose: details from the left or right |
| `menu` | Menu, MenuTrigger, MenuContent, items, checkbox and radio items, submenus |
| `toast` | `toast()` and `<Toaster />`; critical messages stay until closed, F6 moves focus to them |
| `command-palette` | CommandPalette: search and run commands with Ctrl K or Cmd K |
| `progress` | Progress, with a value or without one |
| `empty-state` | EmptyState: why a place is empty and what to do |
| `bar-chart` | BarChart, BarChartPanel: grouped, stacked or horizontal bars, table view |
| `pie-chart` | PieChart: pie or donut with every number written |
| `share-bar` | ShareBar: parts of a whole with their numbers |
| `switch` | Switch |
| `login-screen` | LoginScreen: the screen only, authentication is yours |
| `settings` | SettingsLayout, SettingsGroup, SettingRow |
| `desktop-only` | DesktopOnly: a message on screens too narrow for a dense page |
| `popover` | Popover, Tooltip, HoverCard |
| `calendar`, `date-picker` | Calendar, DatePicker, DateRangePicker with shortcuts, DateTimePicker, TimeInput |
| `select`, `combobox` | ListSelect, Combobox, MultiCombobox |
| `slider`, `number-field`, `input-otp`, `toggle` | Slider, NumberField, InputOTP, Toggle, ToggleGroup |
| `context-menu`, `menubar`, `navigation-menu`, `pagination` | ContextMenu, Menubar, NavigationMenu, Pagination |
| `accordion`, `card`, `resizable`, `carousel` | Accordion, Collapsible, Card, Resizable, Carousel |
| `alert`, `avatar`, `item-list`, `code-block` | Alert, Avatar, AvatarGroup, ItemList, Item, Marker, CodeBlock |
| `basics` | Kbd, Separator, Skeleton, Spinner, AspectRatio, ScrollArea, Typography |
| `chat`, `trace`, `questionnaire` | Message, Bubble, MessageScroller, Attachment, Trace, Questionnaire |

On phones the sidebar goes on top and panels go under each other. Read-only rows (18, 21 or 25 px) are denser than rows you can click (24, 28 or 32 px).

### Build a console

```tsx
"use client";
import { AppBody, AppShell, Main, Sidebar } from "@/components/alterbyte/app-shell";
import { DataGrid, type GridColumn } from "@/components/alterbyte/data-grid";
import { Meter } from "@/components/alterbyte/meter";
import { Panel, PanelGrid } from "@/components/alterbyte/panel";
import { Stat, StatGroup, StatStrip } from "@/components/alterbyte/stat-strip";
import { TimeChartPanel } from "@/components/alterbyte/time-chart";
import { Tree } from "@/components/alterbyte/tree";

type Host = { id: string; site: string; cpu: number };

// Outside the component, so the grid does not redo its work on every render.
const columns: GridColumn<Host>[] = [
  { id: "id", header: "Host", value: (h) => h.id },
  { id: "site", header: "Site", value: (h) => h.site, filter: true },
  { id: "cpu", header: "CPU", value: (h) => h.cpu, cell: (h) => <Meter value={h.cpu} /> },
];

export function Console({ hosts, times, cpu }: { hosts: Host[]; times: string[]; cpu: number[] }) {
  return (
    <AppShell data-density="ultra">
      <StatStrip>
        <StatGroup title="Load">
          <Stat label="Hosts" value={hosts.length} />
          <Stat label="CPU" value={cpu.at(-1)} unit="%" trend={cpu} />
        </StatGroup>
      </StatStrip>
      <AppBody>
        <Sidebar aria-label="Sites"><Tree label="Sites" searchable nodes={[{ id: "jkt", label: "Jakarta" }]} /></Sidebar>
        <Main>
          <PanelGrid style={{ flex: 1, gridTemplateRows: "200px minmax(0, 1fr)" }}>
            <TimeChartPanel span={12} title="CPU" note="%" times={times} series={[{ name: "CPU", values: cpu }]} />
            <Panel span={12} title="Hosts">
              <DataGrid label="Hosts" columns={columns} rows={hosts} rowId={(h) => h.id} selectable pageSize={50} />
            </Panel>
          </PanelGrid>
        </Main>
      </AppBody>
    </AppShell>
  );
}
```

`demo/console/` is a full screen built only from these parts.

DataGrid works on rows in the browser by default. For large data, pass `server` and let your API sort, filter and page.

## Language and direction

`<LocaleProvider locale="id-ID" messages={{ "Close": "Tutup" }}>` translates the kit's own words and formats numbers and dates. For right-to-left pages set `dir="rtl"`, and wrap the app in the `DirectionProvider` of Base UI.

## Themes

Wrap the app in `ThemeProvider` and add `<ThemeSwitch />`. The themes are light (default), dark and system.
Without React, put `data-theme="dark"` (or `"system"`) on any element: everything inside it follows.

```tsx
<ThemeProvider defaultTheme="system">
  <DensityProvider>{children}</DensityProvider>
</ThemeProvider>
```

## Supported

React 19 and Tailwind CSS v4 (Tailwind is optional). Browser tests run in Chromium. Not yet tested: Firefox, Safari, screen readers, React 18.

Since 1.0.0 the kit follows [semantic versioning](https://semver.org/): removing or renaming an export, a prop, a token, a class name or a registry item raises the major number.

## For AI agents

[llms.txt](llms.txt) is the short index; [llms-full.txt](llms-full.txt) has the rules, every type and an example for each part. Both are generated: `npm run build:llms`.

## Develop

Needs Node 22.12 or newer.

```bash
git clone https://github.com/alterbytedev/DenseUI.git
cd DenseUI
npm install
npx playwright install chromium   # once
npm run dev                       # demo: operations console, settings and sign-in screens
npm run docs                      # docs site
npm run registry                  # registry for your own apps: http://127.0.0.1:4877/r/{name}.json
npm run check                     # types, unit tests, licenses, generated files, browser and accessibility tests
npm run test:install              # installs the kit into a fresh Next.js app; needs network
```

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT. Packages used are listed in [THIRD_PARTY.md](THIRD_PARTY.md).
