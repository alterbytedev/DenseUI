// One entry per documented part. The example is docs/examples/<id>.tsx, the props come from docs/api.json.
export type Page = {
  id: string;
  title: string;
  group: "Foundation" | "Layout" | "Data" | "Navigation" | "Charts" | "Overlays" | "Forms and screens";
  /** Registry item that installs it. */
  item: string;
  /** Sections of api.json to show. Default: the page id. */
  api?: string[];
  summary: string;
  /** One sentence: what to do with the live example. */
  tryIt?: string;
  keys?: [string, string][];
  notes?: string[];
  /** More files to copy, from tests/install/: the install test builds them in a Next.js app. */
  files?: string[];
  /** Set for parts that fill the whole window: the live demo shows them instead. */
  demo?: string;
};

export const PAGES: Page[] = [
  { id: "button", tryIt: "Press Tab to move between the buttons.", title: "Button", group: "Foundation", item: "foundation", summary: "Commands. Four variants, one height per density." },
  { id: "form", tryIt: "Type a space in the hostname to see an error.", title: "Form fields", group: "Foundation", item: "foundation", summary: "Input, Select, Checkbox, and Field to tie a label, hint and error to a control." },
  { id: "badge", tryIt: "Five tones.", title: "Badge", group: "Foundation", item: "foundation", summary: "Short state label. Put the state in words: color alone is not enough." },
  { id: "density", tryIt: "The same controls in all three sizes.", title: "Density", group: "Foundation", item: "foundation", summary: "Ultra 24 px (default), compact 28 px and comfortable 32 px. Set data-density on any element, or use DensityProvider and DensitySwitch. The choice is remembered." },
  { id: "theme", tryIt: "The same parts in light and dark, side by side.", title: "Theme", group: "Foundation", item: "foundation", summary: "Light (default), dark, or following the operating system. Set data-theme on any element, or use ThemeProvider and ThemeSwitch." },
  { id: "app-shell", title: "App shell", group: "Layout", item: "foundation", demo: "", summary: "Header, sidebar, main area and status bar filling the window." },
  { id: "desktop-only", title: "Desktop only", group: "Layout", item: "desktop-only", demo: "", summary: "For a screen too dense for a phone: shows a message instead.", notes: ["To see it, open the full screen and make the window narrower than 1024 px.", "Below 640 px the app shell and panel grid already stack into one column. Use DesktopOnly only where that is not enough."] },
  { id: "panel", tryIt: "Two panels sharing one row.", title: "Panel", group: "Layout", item: "panel", summary: "Titled frame on a 12-column grid. Content scrolls inside it." },
  { id: "object-header", tryIt: "The header of one database.", title: "Object header", group: "Layout", item: "object-header", summary: "What is on screen: name, status, facts and actions." },
  { id: "stat-strip", tryIt: "The same figures in all four looks: pick one with variant.", title: "Stat strip", group: "Layout", item: "stat-strip", summary: "Key figures of the thing on screen, in four looks." },
  { id: "data-grid", tryIt: "Click a column name to sort, filter by site, tick rows, hide columns.", title: "Data grid", group: "Data", item: "data-grid", summary: "Sort, filter, select, paginate and hide columns.", keys: [["Tab", "Move through filters, column headers and row checkboxes"], ["Enter or Space", "Sort by the focused column"], ["Space", "Select the focused row"], ["Arrow up, down", "Move between row checkboxes"], ["Shift + click", "Select a range"]], notes: ["It works on rows already in the browser: set pageSize for more than a few hundred rows. For large data see [Server grid](#/server-grid). Virtual scrolling is not included."] },
  { id: "server-grid", tryIt: "Sort, filter or change the page: each answer takes a moment.", title: "Server grid", group: "Data", item: "data-grid", api: ["data-grid"], summary: "The same grid for large data: your server sorts, filters and pages.", files: ["server-table/query.ts", "server-table/data.ts", "server-table/host-table.tsx", "server-table/page.tsx"], notes: ["Pass `server` and give `rows` one page. The grid only asks: fetching is yours.", "Typing in the search box asks once, 300 ms after the last key.", "The selection is dropped when the query changes, so an action never hits rows that are out of sight.", "Give `filterOptions` for columns with `filter`."] },
  { id: "data-table", tryIt: "A plain, very dense table.", title: "Data table", group: "Data", item: "data-table", summary: "Read-only table with the densest rows: 18, 21 or 25 px." },
  { id: "tree", tryIt: "Four styles: plain, indent guides, connector lines and folders. Open and close folders, filter, or move with the arrow keys.", title: "Tree", group: "Data", item: "tree", summary: "Folders and resources in any number of levels, with guide lines and a filter.", keys: [["Arrow up, down", "Previous or next row"], ["Arrow right, left", "Open or close a group, or move in and out"], ["Home, End", "First or last row"], ["Enter or Space", "Select"], ["Letters", "Jump to the next row starting with them"]] },
  { id: "status", tryIt: "Each tone has its own shape.", title: "Status", group: "Data", item: "status", summary: "Status dot and status word. The shape changes with the tone, so it does not depend on color." },
  { id: "meter", tryIt: "The colour changes as it fills up.", title: "Meter", group: "Data", item: "meter", summary: "How full something is (Meter), or how rows compare (BarValue). The number is always written." },
  { id: "sparkline", tryIt: "A trend beside its current value.", title: "Sparkline", group: "Data", item: "sparkline", summary: "Tiny trend line beside a number." },
  { id: "tabs", tryIt: "Switch tabs with the mouse or arrow keys.", title: "Tabs", group: "Navigation", item: "tabs", summary: "Switch between views in one place.", keys: [["Tab", "Into the tab list, then into the panel"], ["Arrow left, right", "Switch tabs"]] },
  { id: "toolbar", tryIt: "Press Tab once, then use the arrow keys.", title: "Toolbar", group: "Navigation", item: "toolbar", summary: "A row of commands that is a single Tab stop.", keys: [["Tab", "Into and out of the toolbar"], ["Arrow left, right", "Move between commands"]] },
  { id: "breadcrumb", tryIt: "The last step is the current page.", title: "Breadcrumb", group: "Navigation", item: "breadcrumb", summary: "Where this screen sits." },
  { id: "time-chart", tryIt: "Hover over the chart, or press Table to see the numbers.", title: "Time chart", group: "Charts", item: "time-chart", api: ["time-chart", "chart-parts"], summary: "Lines or stacked areas over time, with a limit line and a table view.", keys: [["Tab", "Focus the chart"], ["Arrow left, right", "Read values"]], notes: ["Up to 8 series. Group the rest as Other."] },
  { id: "bar-chart", tryIt: "Hover over a bar, or press Table.", title: "Bar chart", group: "Charts", item: "bar-chart", summary: "Grouped, stacked or horizontal bars, with a table view.", keys: [["Tab", "Focus the chart"], ["Arrow left, right", "Read values"]], notes: ["Values are zero or more. Up to 8 series."] },
  { id: "share-bar", tryIt: "Every part has its number and percentage.", title: "Share bar", group: "Charts", item: "share-bar", summary: "Parts of one whole with their numbers. Use it where a pie would go." },
  { id: "menu", tryIt: "Open it and look into Export.", title: "Menu", group: "Overlays", item: "menu", summary: "Commands behind a button, with checkbox items, radio items and submenus.", keys: [["Enter, Space or Arrow down", "Open"], ["Arrow up, down", "Move"], ["Arrow right, left", "Open or close a submenu"], ["Escape", "Close"]] },
  { id: "dialog", tryIt: "Press Rename, or Shut down to be asked first.", title: "Dialog", group: "Overlays", item: "dialog", summary: "A task or a question on top of the page.", keys: [["Escape", "Close"], ["Tab", "Stays inside the dialog"]], notes: ["ConfirmDialog does not close on a click outside. It stays open while onConfirm runs, and if it fails."] },
  { id: "drawer", tryIt: "Open it, then press Escape.", title: "Drawer", group: "Overlays", item: "drawer", summary: "Details of one item from the side.", keys: [["Escape", "Close"]] },
  { id: "toast", tryIt: "Press a button and watch the bottom right corner.", title: "Toast", group: "Overlays", item: "toast", summary: "Short message that does not stop the work.", keys: [["F6", "Move focus to the messages"]], notes: ["Critical messages stay until closed."] },
  { id: "command-palette", tryIt: "Open it and type backup.", title: "Command palette", group: "Overlays", item: "command-palette", summary: "Search and run anything the app can do.", keys: [["Ctrl K or Cmd K", "Open"], ["Arrow up, down", "Move"], ["Enter", "Run"], ["Escape", "Close"]] },
  { id: "progress", tryIt: "With a known and an unknown amount.", title: "Progress", group: "Overlays", item: "progress", summary: "How far a task is, also when that is not known." },
  { id: "empty-state", tryIt: "What a place with no data looks like.", title: "Empty state", group: "Overlays", item: "empty-state", summary: "Why a place is empty and what to do next." },
  { id: "switch", tryIt: "Click to turn it on and off.", title: "Switch", group: "Forms and screens", item: "switch", summary: "On or off.", keys: [["Space or Enter", "Toggle"]] },
  { id: "login-screen", title: "Sign-in screen", group: "Forms and screens", item: "login-screen", demo: "#login", summary: "A sign-in form that fills the window. It checks that both fields are filled: authentication is yours." },
  { id: "settings", title: "Settings", group: "Forms and screens", item: "settings", demo: "#settings", summary: "Sections on the left, rows of settings on the right, a save bar at the bottom. Saving is yours." },
];
