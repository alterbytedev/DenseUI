// One menu in every header, so all parts of the site are a click away. Used by the demo and the docs.
import { Button } from "../registry/alterbyte/button";
import { Menu, MenuContent, MenuGroup, MenuItem, MenuTrigger, SubMenu } from "../registry/alterbyte/menu";

const GROUPS = [
  { group: "Monitoring", items: [
    { hash: "", label: "Demo console" },
    { hash: "#sample-low", label: "Sample: low density, 1 column" },
    { hash: "#sample-medium", label: "Sample: medium density, 2 columns" },
    { hash: "#sample-high", label: "Sample: high density, 4 columns" },
  ] },
  { group: "Working with data", items: [
    { hash: "#list", label: "List and detail" },
    { hash: "#server", label: "Server table, 100,000 rows" },
    { hash: "#form", label: "Long form" },
    { hash: "#explorer", label: "Explorer" },
    { hash: "#logs", label: "Log viewer" },
  ] },
  { group: "Account", items: [
    { hash: "#settings", label: "Settings screen" },
    { hash: "#login", label: "Sign-in screen" },
  ] },
];
const DEMO = GROUPS.flatMap((g) => g.items);

// The built site has the docs at its root and the demo in demo/. The demo run on its own has no docs.
const inDocs = () => !!document.querySelector("[data-site=docs]");
const hasDocs = () => inDocs() || /\/demo\/(index\.html)?$/.test(location.pathname);
const openDemo = (hash: string) => (inDocs() ? location.assign(`demo/index.html${hash}`) : (location.hash = hash));
const openDocs = () => (inDocs() ? (location.hash = "/introduction") : location.assign("../index.html#/introduction"));

/** Everything the menu can open, for the command palette too. */
export const destinations = () => [
  ...(hasDocs() ? [{ label: "Documentation", here: inDocs(), open: openDocs }] : []),
  ...DEMO.map((d) => ({ label: d.label, here: !inDocs() && location.hash === d.hash, open: () => openDemo(d.hash) })),
];

function Items() {
  const all = destinations();
  const item = (d: (typeof all)[number]) => <MenuItem key={d.label} shortcut={d.here ? "●" : undefined} onClick={d.open}>{d.label}</MenuItem>;
  return (
    <>
      {all.filter((d) => d.label === "Documentation").map(item)}
      <SubMenu label="Demo">
        {GROUPS.map((g) => <MenuGroup key={g.group} label={g.group}>{all.filter((d) => g.items.some((i) => i.label === d.label)).map(item)}</MenuGroup>)}
      </SubMenu>
    </>
  );
}

export function SiteMenu() {
  return (
    <Menu>
      <MenuTrigger render={<Button variant="ghost" />}>Menu</MenuTrigger>
      {/* A component, so the list is read each time the menu opens. */}
      <MenuContent><Items /></MenuContent>
    </Menu>
  );
}
