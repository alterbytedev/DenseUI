"use client";

import { Button } from "../../registry/alterbyte/button";
import { Drawer, DrawerClose } from "../../registry/alterbyte/drawer";

export default function Example() {
  return (
    <Drawer title="Session 354" description="ERP_APP on app-04" trigger={<Button>Show details</Button>}
      footer={<DrawerClose render={<Button>Close details</Button>} />}>
      <p>Anything about one item goes here.</p>
    </Drawer>
  );
}
