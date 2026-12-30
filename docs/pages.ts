// One entry per documented part. The example is docs/examples/<id>.tsx, the props come from docs/api.json.
export type Page = {
  id: string;
  title: string;
  group: "Foundation" | "Layout" | "Data" | "Navigation" | "Charts" | "Overlays" | "Forms and screens" | "Chat and jobs";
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
  { id: "locale", title: "Language and direction", group: "Foundation", item: "foundation", summary: "Your own words and number format, and right-to-left pages.", tryIt: "A grid in Indonesian.", notes: ["The keys are the kit's English texts, such as \"Close\" or \"{n} selected\". A text you leave out stays English.", "Right to left: set `dir=\"rtl\"` on the page, and wrap it in the DirectionProvider of Base UI so its arrow keys follow. Numbers, charts and code stay left to right."] },
  { id: "sidebar", title: "Collapsible sidebar", group: "Layout", item: "foundation", summary: "A sidebar that folds to a thin rail and remembers it.", tryIt: "Press the arrow button." },
  { id: "app-shell", title: "App shell", group: "Layout", item: "foundation", demo: "", summary: "Header, sidebar, main area and status bar filling the window." },
  { id: "desktop-only", title: "Desktop only", group: "Layout", item: "desktop-only", demo: "", summary: "For a screen too dense for a phone: shows a message instead.", notes: ["To see it, open the full screen and make the window narrower than 1024 px.", "Below 640 px the app shell and panel grid already stack into one column. Use DesktopOnly only where that is not enough."] },
  { id: "panel", tryIt: "Two panels sharing one row.", title: "Panel", group: "Layout", item: "panel", summary: "Titled frame on a 12-column grid. Content scrolls inside it." },
  { id: "object-header", tryIt: "The header of one database.", title: "Object header", group: "Layout", item: "object-header", summary: "What is on screen: name, status, facts and actions." },
  { id: "stat-strip", tryIt: "The same figures in all four looks: pick one with variant.", title: "Stat strip", group: "Layout", item: "stat-strip", summary: "Key figures of the thing on screen, in four looks." },
  { id: "data-grid", tryIt: "Click a column name to sort, filter by site, tick rows, hide columns.", title: "Data grid", group: "Data", item: "data-grid", summary: "Sort, filter, select, paginate and hide columns.", keys: [["Tab", "Move through filters, column headers and row checkboxes"], ["Enter or Space", "Sort by the focused column"], ["Space", "Select the focused row"], ["Arrow up, down", "Move between row checkboxes"], ["Shift + click", "Select a range"], ["Arrow left, right on a column edge", "Change the width"], ["Enter, Escape in a cell", "Save or cancel an edit"]], notes: ["It works on rows already in the browser: use pageSize or virtual for more than a few hundred rows. For large data see [Server grid](#/server-grid).", "`resizable`, `pinnable` and a column's `pin` control the columns. `exportName` adds the CSV button. `edit` with `onEdit` makes a column editable.", "`virtual` needs a grid with a fixed height and rows of one height."] },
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
  { id: "pie-chart", tryIt: "Every part has its number and percentage.", title: "Pie chart", group: "Charts", item: "pie-chart", summary: "Pie or donut of up to 8 parts, with the numbers beside it." },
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
  { id: "textarea", title: "Textarea", group: "Forms and screens", item: "foundation", summary: "Several lines of text.", tryIt: "Type and drag the corner.", api: ["form"] },
  { id: "radio-group", title: "Radio group", group: "Forms and screens", item: "foundation", summary: "One choice out of a few.", tryIt: "Move with the arrow keys.", api: ["form"], keys: [["Arrow keys", "Choose"]] },
  { id: "input-group", title: "Input group and file", group: "Forms and screens", item: "foundation", summary: "An input with text or buttons joined to it, a label and a file field.", tryIt: "Four fields.", api: ["form"] },
  { id: "date-picker", title: "Date picker", group: "Forms and screens", item: "date-picker", summary: "A day, a range with shortcuts, a day with time, or a time.", tryIt: "Pick a period with a shortcut or two clicks.", api: ["date-picker"], keys: [["Enter or Space", "Open, and pick a day"], ["Arrow keys", "Move between days"], ["Page up, Page down", "Previous or next month"], ["Escape", "Close"]], notes: ["Dates are `Date` objects in the browser's time zone. A range counts both ends.", "Pass `locale=\"id-ID\"` for Indonesian dates on the buttons. The calendar follows it, and so does LocaleProvider."] },
  { id: "calendar", title: "Calendar", group: "Forms and screens", item: "calendar", summary: "A month grid for one day, a range or several days.", tryIt: "Pick a day, or a range.", keys: [["Arrow keys", "Move between days"], ["Page up, Page down", "Previous or next month"], ["Enter or Space", "Pick"]], notes: ["All react-day-picker props work."] },
  { id: "select", title: "List select", group: "Forms and screens", item: "select", summary: "A select with a styled list and icons.", tryIt: "Open it and pick.", keys: [["Enter or Space", "Open and pick"], ["Arrow up, down", "Move"], ["Escape", "Close"]], notes: ["For plain text on a form, `Select` under Form fields is lighter."] },
  { id: "combobox", title: "Combobox", group: "Forms and screens", item: "combobox", summary: "Type to find one or several options.", tryIt: "Type db.", keys: [["Arrow up, down", "Move"], ["Enter", "Pick"], ["Escape", "Close"], ["Backspace", "Remove the last chip"]] },
  { id: "slider", title: "Slider", group: "Forms and screens", item: "slider", summary: "A number or a range.", tryIt: "Drag, or use the arrow keys.", keys: [["Arrow keys", "One step"], ["Home, End", "Smallest or largest"]] },
  { id: "number-field", title: "Number field", group: "Forms and screens", item: "number-field", summary: "A number with minus and plus.", tryIt: "Press the buttons or the arrow keys.", keys: [["Arrow up, down", "One step"]] },
  { id: "input-otp", title: "One-time code", group: "Forms and screens", item: "input-otp", summary: "A code, one box per character.", tryIt: "Type or paste 6 digits." },
  { id: "toggle", title: "Toggle and button group", group: "Forms and screens", item: "toggle", summary: "Buttons that stay pressed, and buttons joined into a bar.", tryIt: "Press them.", api: ["toggle"] },
  { id: "popover", title: "Popover and tooltip", group: "Overlays", item: "popover", summary: "Small panels beside their trigger: Popover, Tooltip and HoverCard.", tryIt: "Press, hover or focus.", keys: [["Escape", "Close"]] },
  { id: "context-menu", title: "Context menu", group: "Overlays", item: "context-menu", summary: "Commands for the thing under the pointer.", tryIt: "Right-click the box." },
  { id: "menubar", title: "Menubar", group: "Navigation", item: "menubar", summary: "A row of menus, like a desktop app.", tryIt: "Open File, then press the right arrow.", keys: [["Arrow left, right", "Move between menus"], ["Enter or Arrow down", "Open"], ["Escape", "Close"]] },
  { id: "navigation-menu", title: "Navigation menu", group: "Navigation", item: "navigation-menu", summary: "Site navigation with panels of links.", tryIt: "Open Databases." },
  { id: "pagination", title: "Pagination", group: "Navigation", item: "pagination", summary: "Page numbers for lists and cards.", tryIt: "Jump around." },
  { id: "accordion", title: "Accordion", group: "Layout", item: "accordion", summary: "Sections that open and close.", tryIt: "Open and close them.", keys: [["Enter or Space", "Open or close"]] },
  { id: "card", title: "Card", group: "Layout", item: "card", summary: "A box of related content.", tryIt: "Two cards ending on the same line." },
  { id: "resizable", title: "Resizable panes", group: "Layout", item: "resizable", summary: "Panes with dividers to drag.", tryIt: "Drag a divider.", keys: [["Arrow keys", "Move the divider"], ["Home, End", "Smallest or largest"]], notes: ["Give the area around it a height."] },
  { id: "carousel", title: "Carousel", group: "Layout", item: "carousel", summary: "Slides to swipe through.", tryIt: "Press the arrows." },
  { id: "basics", title: "Basics", group: "Layout", item: "basics", summary: "Kbd, Separator, Skeleton, Spinner, AspectRatio, ScrollArea and Typography.", tryIt: "The small parts." },
  { id: "alert", title: "Alert", group: "Data", item: "alert", summary: "A message that stays on the page.", tryIt: "Four tones." },
  { id: "avatar", title: "Avatar", group: "Data", item: "avatar", summary: "A person or thing, by picture or initials.", tryIt: "One, and a group." },
  { id: "item-list", title: "Item list and marker", group: "Data", item: "item-list", summary: "Rows with a picture, text and actions.", tryIt: "A short team list." },
  { id: "code-block", title: "Code block", group: "Data", item: "code-block", summary: "Code, logs and diffs with a copy button.", tryIt: "Copy one.", notes: ["Coloring is yours: pass `renderLine`."] },
  { id: "trace", title: "Trace", group: "Chat and jobs", item: "trace", summary: "Steps of a job or an agent run.", tryIt: "Open a step." },
  { id: "chat", title: "Chat", group: "Chat and jobs", item: "chat", summary: "Messages, a scroller that follows them, and attachments.", tryIt: "Send a message." },
  { id: "questionnaire", title: "Questionnaire", group: "Chat and jobs", item: "questionnaire", summary: "Questions one at a time, with progress.", tryIt: "Answer them." },
];
