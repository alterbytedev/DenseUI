import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "../../registry/alterbyte/menu";
import { Menubar } from "../../registry/alterbyte/menubar";

export default function Example() {
  return (
    <Menubar aria-label="Application">
      <Menu>
        <MenuTrigger>File</MenuTrigger>
        <MenuContent><MenuItem shortcut="Ctrl N">New query</MenuItem><MenuItem>Open</MenuItem><MenuSeparator /><MenuItem>Close</MenuItem></MenuContent>
      </Menu>
      <Menu>
        <MenuTrigger>Edit</MenuTrigger>
        <MenuContent><MenuItem>Undo</MenuItem><MenuItem>Redo</MenuItem></MenuContent>
      </Menu>
      <Menu>
        <MenuTrigger>View</MenuTrigger>
        <MenuContent><MenuItem>Refresh</MenuItem></MenuContent>
      </Menu>
    </Menubar>
  );
}
