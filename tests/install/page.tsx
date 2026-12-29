// Copied to app/page.tsx in the fresh Next.js app by scripts/test-install.mjs.
import { AppBody, AppHeader, AppShell, Main, Sidebar, StatusBar, Toolbar } from "@/components/alterbyte/app-shell";
import { Badge } from "@/components/alterbyte/badge";
import { Button } from "@/components/alterbyte/button";
import { DensityProvider, DensitySwitch } from "@/components/alterbyte/density";
import { Checkbox, Field, Input, Select } from "@/components/alterbyte/form";

export default function Page() {
  return (
    <DensityProvider>
      <AppShell>
        <AppHeader><b>ALTERBYTE UI</b><Badge tone="ok">INSTALLED</Badge><span className="ml-auto"><DensitySwitch /></span></AppHeader>
        <Toolbar aria-label="Actions"><Button variant="primary">Start</Button><Button className="px-6">Wide</Button></Toolbar>
        <AppBody>
          <Sidebar title="RESOURCES"><Button variant="ghost">host-01</Button></Sidebar>
          <Main>
            <h1>Fresh Next.js install</h1>
            <div className="ab-panel grid max-w-md gap-ab-pad">
              <Field label="Hostname" hint="Example: host-01.corp"><Input /></Field>
              <Field label="Environment"><Select><option>Production</option></Select></Field>
              <Checkbox label="Monitor this host" />
              <div data-testid="utility" className="flex h-ab-row items-center bg-ab-subtle px-ab-pad text-ab">h-ab-row</div>
            </div>
          </Main>
        </AppBody>
        <StatusBar><span role="status">Ready</span></StatusBar>
      </AppShell>
    </DensityProvider>
  );
}
