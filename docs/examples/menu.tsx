"use client";

import { useState } from "react";
import { Menu, MenuCheckboxItem, MenuContent, MenuItem, MenuSeparator, MenuTrigger, SubMenu } from "../../registry/alterbyte/menu";

export default function Example() {
  const [auto, setAuto] = useState(true);
  return (
    <Menu>
      <MenuTrigger>Actions</MenuTrigger>
      <MenuContent>
        <MenuItem shortcut="F5">Refresh</MenuItem>
        <MenuCheckboxItem checked={auto} onCheckedChange={setAuto}>Update automatically</MenuCheckboxItem>
        <SubMenu label="Export"><MenuItem>CSV</MenuItem><MenuItem>JSON</MenuItem></SubMenu>
        <MenuSeparator />
        <MenuItem danger>Shut down</MenuItem>
      </MenuContent>
    </Menu>
  );
}
