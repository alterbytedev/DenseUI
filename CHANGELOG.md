# Changelog

All notable changes to this project are listed here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/).

Versions 0.1.0 to 0.4.0 were numbered afterwards from the git history, so they have no tags. Tags start at 0.5.0.

## [1.0.0] - 2027-01-01

The first stable release. From here on a breaking change raises the major number.

### Changed

- The kit is now called Dense UI by Alterbyte. Install commands, the `@alterbyte` registry, the `components/alterbyte/` folder and the `ab-` names are unchanged.

## [0.15.0] - 2026-12-30

### Added

- `AppBrand` takes a `logo`, shown instead of the first letter and the name. The name is still read out.

## [0.14.1] - 2026-12-30

### Fixed

- Focus ring: a combobox, a number field and a field with text or a button beside it are ringed as one control, and joined buttons ring inside their own edge.
- Combobox: the list is as wide as the whole control, not only the field, also with several choices.

## [0.14.0] - 2026-12-30

### Changed

- Text sizes: on phones every density uses 14px text and 13px small text, with fields kept at 16px. Page titles have one size, and there are no more fractional sizes. The demo sales screen uses the same density as the other screens.

### Fixed

- Phones no longer zoom into the chips field or a grid cell that is being edited.

## [0.13.0] - 2026-12-30

### Added

- Stat: `onOpen` makes the whole row a button, to go to what is behind the figure.

### Changed

- Scrollbars are thin and square, without arrow buttons.
- Demo console: below 1600 px alerts, tablespaces, hosts, disk groups and jobs are tabs beside the sessions, so the page no longer scrolls; a divider sets how much room the sessions get; key figures with a problem open it; lock waits show who holds whom, and the session at the top can be ended.

### Fixed

- Data grid: passes the lint rules of a new Next.js app, and pinned columns no longer cost a second render.

## [0.12.0] - 2026-12-30

### Added

- Calendar: `language` for month and day names. By default it follows `LocaleProvider`, and the date pickers pass on their `locale`.
- Tree: the selected row scrolls into view when the selection changes.

### Fixed

- Translations: date shortcuts, calendar buttons, questionnaire errors, trace states, slider and one-time code names now go through `LocaleProvider`. `NumberField` and `Slider` use its number format.
- Right to left: tree lines, triangles, calendar arrows, page arrows, `Resizable` and `Carousel` point and move the right way.
- Combobox: the choice is kept when `options` is a new array on every render, and chips stay in the order they were picked.
- Data grid: `virtual` rows fill the grid after the window or density changes, a refused choice in an edited cell shows its message, text that is no number no longer clears a number cell, and number filters are in number order.
- Bar chart: numbers beside the axis are no longer cut off. Time chart: they no longer touch the edge.
- Settings: groups fill the width in two columns on a wide screen, and fields end at the same edge on a phone. `SettingRow` keeps a description its control already has.
- `ItemList` in a panel has no second border, an `Attachment` in a conversation is as wide as its text, and a disabled `MultiCombobox` looks disabled.

## [0.11.0] - 2026-12-30

### Added

- Data grid: `resizable` and `pinnable` columns, `virtual` rows, `exportName` for a CSV file, and cells that are edited in place with `edit` and `onEdit`.
- `PieChart`, pie or donut.
- `CollapsibleSidebar`.
- `LocaleProvider`: your own words and number and date format.
- Right-to-left pages: the styles use logical sides, and the tree's arrow keys follow.

## [0.10.0] - 2026-12-30

### Added

- `AppBrand` for the product mark, name and place in the header, and `SearchButton`, a command palette trigger that looks like a search field.

### Changed

- Header: cells cut by thin lines. `ThemeSwitch` and `DensitySwitch` show an icon and the value only. On a phone the header is one row and they show the icon only. A button with `className="ab-header-icon"` is a square cell.

## [0.9.0] - 2026-12-30

### Added

- Dates: `Calendar`, `DatePicker`, `DateRangePicker` with shortcuts, `DateTimePicker` and `TimeInput`. The calendar uses react-day-picker.
- Forms: `Textarea`, `Label`, `RadioGroup`, `InputGroup`, `FileInput`, `ListSelect`, `Combobox`, `MultiCombobox`, `Slider`, `NumberField`, `InputOTP`, `Toggle`, `ToggleGroup`, `ButtonGroup`.
- Overlays and navigation: `Popover`, `Tooltip`, `HoverCard`, `ContextMenu`, `Menubar`, `NavigationMenu`, `Pagination`.
- Layout and data: `Accordion`, `Collapsible`, `Card`, `Resizable`, `Carousel`, `Alert`, `Avatar`, `ItemList`, `Item`, `Marker`, `CodeBlock`, `Kbd`, `Separator`, `Skeleton`, `Spinner`, `AspectRatio`, `ScrollArea`, `Typography`.
- Chat and jobs: `Message`, `Bubble`, `MessageScroller`, `Attachment`, `Trace`, `Questionnaire`.

## [0.8.0] - 2026-12-30

### Added

- Data grid: `server` leaves sorting, filtering and pages to your server, for data too large for the browser. It has loading and error states, and the docs show it in Next.js with the query in the address.

## [0.7.1] - 2026-12-29

### Fixed

- Menu: the name of an open submenu was white on a light background.

## [0.7.0] - 2026-12-29

### Changed

- Density is ultra by default (it was compact), in `DensityProvider` and where no `data-density` is set. A saved choice is kept.
- Stat strip: figures are now rows in titled tables, and a row that needs attention is coloured in full instead of having a coloured edge. Breaking: wrap every `Stat` in the new `StatGroup`.
- Stat strip: `variant` picks tables, grid, lines or problems first, and `Stat` takes an `action` for the last one.

## [0.6.0] - 2026-12-29

### Added

- Tree: `guides` draws indent or connector lines, and `folders` draws folder and file icons. The docs page shows four styles with deeply nested folders.

## [0.5.2] - 2026-12-29

### Fixed

- On phones, the header is two rows at most: buttons beside the title, fields sharing the row under it.
- Demo: the settings screen is filled by a change history.
- Demo: on screens under 1600 px the statements have room, and a short laptop screen shows several sessions.
- Demo: the statement, wait and alert lists fill their panels on a full HD screen.
- Docs: every prop in the API tables says what it means.

## [0.5.1] - 2026-12-29

### Fixed

- On phones, panels given a height no longer spill over what is under them.
- On phones, the header's fields fill their row, and the grid's page buttons stay together.
- Settings groups reach the bottom of the screen, and fields are no wider than 360 px.
- Docs pages are centred on wide screens, long code lines wrap, and code marks in descriptions show as code.
- Demo: the fullest tablespace figure is no longer cut off, and the sign-in screen shows the current version.

## [0.5.0] - 2026-12-29

### Added

- Phone and tablet layout: the app shell and panel grid stack on phones, and charts show fewer labels when narrow.
- `DesktopOnly` for screens too dense for a phone.

### Fixed

- Header controls wrap on narrow touch screens.

## [0.4.0] - 2026-12-29

### Added

- Docs site with a live example and the API of every component, and this changelog.
- One menu in every header to move between the docs and the demo.
- Contributing and security guides.

### Changed

- The docs take the place of the demo's component pages.

### Fixed

- The cards on the introduction page no longer show list bullets.

## [0.3.0] - 2026-12-29

### Added

- Bar chart and share bar.
- Sign-in and settings screens, with a Switch.
- Dark theme, and a theme that follows the system.

## [0.2.0] - 2026-12-29

### Added

- Dialog, ConfirmDialog, Drawer, Menu, Toast and command palette.
- Progress and EmptyState.

## [0.1.0] - 2026-12-29

### Added

- Density tokens (ultra 24 px, compact 28 px, comfortable 32 px) with a saved density switch.
- Tailwind CSS v4 utilities and a shadcn registry.
- Foundation: Button, Input, Select, Checkbox, Field, Badge and the app shell.
- Layout: Panel, object header, stat strip, breadcrumb, toolbar and tabs.
- Data: DataGrid, DataTable, Tree, status marks, Meter, Sparkline and time chart.
- Demo operations console.
