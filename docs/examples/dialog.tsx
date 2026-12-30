"use client";

import { Button } from "../../registry/alterbyte/button";
import { ConfirmDialog, Dialog, DialogClose } from "../../registry/alterbyte/dialog";
import { Field, Input } from "../../registry/alterbyte/form";

export default function Example() {
  return (
    <div className="flex flex-wrap gap-ab-gap">
      <Dialog title="Rename host" trigger={<Button>Rename</Button>}
        footer={<><DialogClose render={<Button>Cancel</Button>} /><DialogClose render={<Button variant="primary">Save</Button>} /></>}>
        <Field label="Hostname"><Input defaultValue="host-01" /></Field>
      </Dialog>
      <ConfirmDialog danger title="Shut down host-01?" description="Sessions on it are ended." confirmLabel="Shut down"
        trigger={<Button>Shut down</Button>} onConfirm={() => new Promise((done) => setTimeout(done, 600))} />
    </div>
  );
}
