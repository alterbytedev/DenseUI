import { NavigationMenu, type NavItem } from "../../registry/alterbyte/navigation-menu";

const ITEMS: NavItem[] = [
  { label: "Overview", href: "#/navigation-menu", current: true },
  { label: "Databases", links: [{ label: "Production", href: "#/card", description: "12 instances" }, { label: "Testing", href: "#/alert", description: "4 instances" }] },
  { label: "Reports", href: "#/code-block" },
];

export default function Example() {
  return <NavigationMenu label="Main" items={ITEMS} />;
}
