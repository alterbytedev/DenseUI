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
  keys?: [string, string][];
  notes?: string[];
  /** Set for parts that fill the whole window: the live demo shows them instead. */
  demo?: string;
};

export const PAGES: Page[] = [
  { id: "button", title: "Button", group: "Foundation", item: "foundation", summary: "Commands. Four variants, one height per density." },
  { id: "form", title: "Form fields", group: "Foundation", item: "foundation", summary: "Input, Select, Checkbox, and Field to tie a label, hint and error to a control." },
  { id: "badge", title: "Badge", group: "Foundation", item: "foundation", summary: "Short state label. Put the state in words: color alone is not enough." },
  { id: "density", title: "Density", group: "Foundation", item: "foundation", summary: "Ultra 24 px, compact 28 px (default) and comfortable 32 px. Set data-density on any element, or use DensityProvider and DensitySwitch. The choice is remembered." },
  { id: "theme", title: "Theme", group: "Foundation", item: "foundation", summary: "Light (default), dark, or following the operating system. Set data-theme on any element, or use ThemeProvider and ThemeSwitch." },
  { id: "app-shell", title: "App shell", group: "Layout", item: "foundation", demo: "", summary: "Header, sidebar, main area and status bar filling the window." },
  { id: "panel", title: "Panel", group: "Layout", item: "panel", summary: "Titled frame on a 12-column grid. Content scrolls inside it." },
  { id: "object-header", title: "Object header", group: "Layout", item: "object-header", summary: "What is on screen: name, status, facts and actions." },
  { id: "stat-strip", title: "Stat strip", group: "Layout", item: "stat-strip", summary: "One row of key figures that wraps on small screens." },
  { id: "data-grid", title: "Data grid", group: "Data", item: "data-grid", summary: "Sort, filter, select, paginate and hide columns.", keys: [["Tab", "Move through filters, column headers and row checkboxes"], ["Enter or Space", "Sort by the focused column"], ["Space", "Select the focused row"], ["Arrow up, down", "Move between row checkboxes"], ["Shift + click", "Select a range"]], notes: ["It works on rows already in the browser. Server-side paging and virtual scrolling are not included: set pageSize for more than a few hundred rows."] },
  { id: "data-table", title: "Data table", group: "Data", item: "data-table", summary: "Read-only table with the densest rows: 18, 21 or 25 px." },
  { id: "tree", title: "Tree", group: "Data", item: "tree", summary: "Levels of resources with a filter.", keys: [["Arrow up, down", "Previous or next row"], ["Arrow right, left", "Open or close a group, or move in and out"], ["Home, End", "First or last row"], ["Enter or Space", "Select"], ["Letters", "Jump to the next row starting with them"]] },
  { id: "status", title: "Status", group: "Data", item: "status", summary: "Status dot and status word. The shape changes with the tone, so it does not depend on color." },
  { id: "meter", title: "Meter", group: "Data", item: "meter", summary: "How full something is (Meter), or how rows compare (BarValue). The number is always written." },
  { id: "sparkline", title: "Sparkline", group: "Data", item: "sparkline", summary: "Tiny trend line beside a number." },
  { id: "tabs", title: "Tabs", group: "Navigation", item: "tabs", summary: "Switch between views in one place.", keys: [["Tab", "Into the tab list, then into the panel"], ["Arrow left, right", "Switch tabs"]] },
  { id: "toolbar", title: "Toolbar", group: "Navigation", item: "toolbar", summary: "A row of commands that is a single Tab stop.", keys: [["Tab", "Into and out of the toolbar"], ["Arrow left, right", "Move between commands"]] },
  { id: "breadcrumb", title: "Breadcrumb", group: "Navigation", item: "breadcrumb", summary: "Where this screen sits." },
  { id: "time-chart", title: "Time chart", group: "Charts", item: "time-chart", api: ["time-chart", "chart-parts"], summary: "Lines or stacked areas over time, with a limit line and a table view.", keys: [["Tab", "Focus the chart"], ["Arrow left, right", "Read values"]], notes: ["Up to 8 series. Group the rest as Other."] },
  { id: "bar-chart", title: "Bar chart", group: "Charts", item: "bar-chart", summary: "Grouped, stacked or horizontal bars, with a table view.", keys: [["Tab", "Focus the chart"], ["Arrow left, right", "Read values"]], notes: ["Values are zero or more. Up to 8 series."] },
  { id: "share-bar", title: "Share bar", group: "Charts", item: "share-bar", summary: "Parts of one whole with their numbers. Use it where a pie would go." },
  { id: "menu", title: "Menu", group: "Overlays", item: "menu", summary: "Commands behind a button, with checkbox items, radio items and submenus.", keys: [["Enter, Space or Arrow down", "Open"], ["Arrow up, down", "Move"], ["Arrow right, left", "Open or close a submenu"], ["Escape", "Close"]] },
  { id: "dialog", title: "Dialog", group: "Overlays", item: "dialog", summary: "A task or a question on top of the page.", keys: [["Escape", "Close"], ["Tab", "Stays inside the dialog"]], notes: ["ConfirmDialog does not close on a click outside. It stays open while onConfirm runs, and if it fails."] },
  { id: "drawer", title: "Drawer", group: "Overlays", item: "drawer", summary: "Details of one item from the side.", keys: [["Escape", "Close"]] },
  { id: "toast", title: "Toast", group: "Overlays", item: "toast", summary: "Short message that does not stop the work.", keys: [["F6", "Move focus to the messages"]], notes: ["Critical messages stay until closed."] },
  { id: "command-palette", title: "Command palette", group: "Overlays", item: "command-palette", summary: "Search and run anything the app can do.", keys: [["Ctrl K or Cmd K", "Open"], ["Arrow up, down", "Move"], ["Enter", "Run"], ["Escape", "Close"]] },
  { id: "progress", title: "Progress", group: "Overlays", item: "progress", summary: "How far a task is, also when that is not known." },
  { id: "empty-state", title: "Empty state", group: "Overlays", item: "empty-state", summary: "Why a place is empty and what to do next." },
  { id: "switch", title: "Switch", group: "Forms and screens", item: "switch", summary: "On or off.", keys: [["Space or Enter", "Toggle"]] },
  { id: "login-screen", title: "Sign-in screen", group: "Forms and screens", item: "login-screen", demo: "#login", summary: "A sign-in form that fills the window. It checks that both fields are filled: authentication is yours." },
  { id: "settings", title: "Settings", group: "Forms and screens", item: "settings", demo: "#settings", summary: "Sections on the left, rows of settings on the right, a save bar at the bottom. Saving is yours." },
];
