import { useState } from "react";
import { AppBody, AppBrand, AppHeader, AppShell, StatusBar } from "../registry/alterbyte/app-shell";
import { Wordmark } from "./logo";
import { Button } from "../registry/alterbyte/button";
import { DataTable, type Column } from "../registry/alterbyte/data-table";
import { Panel } from "../registry/alterbyte/panel";
import { DensitySwitch } from "../registry/alterbyte/density";
import { Input, Select } from "../registry/alterbyte/form";
import { SiteMenu } from "./site-menu";
import { LoginScreen } from "../registry/alterbyte/login-screen";
import { SettingRow, SettingsGroup, SettingsLayout } from "../registry/alterbyte/settings";
import { Switch } from "../registry/alterbyte/switch";
import { ThemeSwitch } from "../registry/alterbyte/theme";
import { Toaster, toast } from "../registry/alterbyte/toast";

export function Login() {
  return (
    <LoginScreen product={<><SiteMenu /><AppBrand name="ALTERBYTE" logo={<Wordmark />} title="Database Operations" /></>} header={<><ThemeSwitch /><DensitySwitch /></>}
      description='Demo screen: any name and password works, and nothing is sent. Use the password "wrong" to see the error.'
      footer={<><span>Simulated sign-in</span><span>v{__VERSION__}</span></>}
      onSubmit={async ({ password }) => {
        await new Promise((done) => setTimeout(done, 300));
        if (password === "wrong") return "Wrong user name or password";
        location.hash = "";
      }}>
      <Button onClick={() => toast({ title: "Single sign-on is not part of the demo" })}>Sign in with SSO</Button>
      <Toaster />
    </LoginScreen>
  );
}

type Values = Record<string, string | boolean>;
type Field = { id: string; label: string; hint?: string; options?: string[]; number?: [number, number] };
const SETTINGS: { id: string; label: string; groups: { title: string; fields: Field[] }[] }[] = [
  { id: "general", label: "General", groups: [
    { title: "Console", fields: [{ id: "name", label: "Console name", hint: "Shown in the header" }, { id: "zone", label: "Time zone", options: ["Asia/Jakarta", "Asia/Singapore", "UTC"] }, { id: "range", label: "Default time range", options: ["15 minutes", "1 hour", "4 hours"] }] },
    { title: "Updates", fields: [{ id: "auto", label: "Update automatically" }, { id: "every", label: "Update every, seconds", number: [5, 600] }, { id: "compactNumbers", label: "Short numbers", hint: "1.4M instead of 1,400,000" }] },
  ] },
  { id: "alerts", label: "Alerts", groups: [
    { title: "Thresholds", fields: [{ id: "cpu", label: "CPU warning, %", number: [1, 100] }, { id: "space", label: "Tablespace warning, %", number: [1, 100] }, { id: "lag", label: "Standby lag warning, s", number: [1, 3600] }] },
    { title: "Delivery", fields: [{ id: "email", label: "Send email" }, { id: "address", label: "Address" }, { id: "quiet", label: "Quiet at night", hint: "Only critical alerts from 22:00 to 06:00" }] },
  ] },
  { id: "security", label: "Security", groups: [
    { title: "Sessions", fields: [{ id: "timeout", label: "Sign out after, minutes", number: [5, 1440] }, { id: "mfa", label: "Require a second factor" }, { id: "confirm", label: "Ask before ending a session" }] },
    { title: "Sign-in", fields: [{ id: "length", label: "Shortest password", number: [8, 128] }, { id: "attempts", label: "Lock after failed tries", number: [3, 20] }, { id: "sso", label: "Allow single sign-on" }] },
  ] },
];
const START: Values = { name: "Database Operations", zone: "Asia/Jakarta", range: "1 hour", auto: true, every: "5", compactNumbers: true, cpu: "80", space: "90", lag: "60", email: true, address: "dba@example.com", quiet: false, timeout: "30", mfa: true, confirm: true, length: "12", attempts: "5", sso: false };
const problem = (f: Field, value: string | boolean) => {
  if (!f.number) return undefined;
  const n = Number(value);
  return String(value).trim() !== "" && n >= f.number[0] && n <= f.number[1] ? undefined : `Enter a number from ${f.number[0]} to ${f.number[1]}`;
};

type Change = { id: number; at: string; user: string; setting: string; from: string; to: string };
const HISTORY: Column<Change>[] = [
  { id: "at", header: "When", value: (c) => c.at }, { id: "user", header: "User", value: (c) => c.user }, { id: "setting", header: "Setting", value: (c) => c.setting, width: "40%" },
  { id: "from", header: "From", value: (c) => c.from }, { id: "to", header: "To", value: (c) => c.to },
];
const shown = (v: string | boolean) => (typeof v === "boolean" ? (v ? "On" : "Off") : v);
/** Made-up earlier changes of one section, newest first. */
const history = (fields: Field[]): Change[] => Array.from({ length: 40 }, (_, i) => {
  const field = fields[i % fields.length];
  const now = START[field.id];
  const before = typeof now === "boolean" ? !now : field.options ? field.options[(field.options.indexOf(now) + 1) % field.options.length] : field.number ? String(Number(now) + 1) : `${now} (old)`;
  const [from, to] = Math.floor(i / fields.length) % 2 ? [now, before] : [before, now];
  return { id: i, at: `${String(28 - Math.floor(i / 2)).padStart(2, "0")} Dec, ${i % 2 ? "09:15" : "16:40"}`, user: ["dba.ops", "dba.lead", "sec.admin"][i % 3], setting: field.label, from: shown(from), to: shown(to) };
});

export function Settings() {
  const [section, setSection] = useState("general");
  const [saved, setSaved] = useState(START);
  const [values, setValues] = useState(START);
  const changed = Object.keys(START).filter((k) => values[k] !== saved[k]).length;
  const invalid = SETTINGS.flatMap((s) => s.groups.flatMap((g) => g.fields)).filter((f) => problem(f, values[f.id])).length;
  const set = (id: string, value: string | boolean) => setValues((v) => ({ ...v, [id]: value }));
  return (
    <AppShell>
      <AppHeader>
        <SiteMenu />
        <AppBrand name="ALTERBYTE" logo={<Wordmark />} title={<h1>Settings</h1>} />
        <span className="ab-header-end"><ThemeSwitch /><DensitySwitch /></span>
      </AppHeader>
      <AppBody>
        <SettingsLayout sections={SETTINGS} current={section} onSelect={setSection} footer={<>
          <span role="status">{invalid ? `${invalid} value${invalid > 1 ? "s" : ""} to correct` : changed ? `${changed} unsaved change${changed > 1 ? "s" : ""}` : "All changes saved"}</span>
          <Button disabled={!changed} onClick={() => setValues(saved)}>Discard</Button>
          <Button variant="primary" disabled={!changed || !!invalid} onClick={() => { setSaved(values); toast({ title: "Settings saved (demo only)", tone: "ok" }); }}>Save</Button>
        </>}>
          {SETTINGS.find((s) => s.id === section)!.groups.map((group) => (
            <SettingsGroup key={group.title} title={group.title}>
              {group.fields.map((f) => (
                <SettingRow key={f.id} label={f.label} hint={f.hint} error={problem(f, values[f.id])}>
                  {typeof START[f.id] === "boolean" ? <Switch checked={values[f.id] as boolean} onCheckedChange={(on) => set(f.id, on)} />
                    : f.options ? <Select value={values[f.id] as string} onChange={(e) => set(f.id, e.target.value)}>{f.options.map((o) => <option key={o}>{o}</option>)}</Select>
                      : <Input inputMode={f.number ? "numeric" : undefined} value={values[f.id] as string} onChange={(e) => set(f.id, e.target.value)} />}
                </SettingRow>
              ))}
            </SettingsGroup>
          ))}
          <Panel className="settings-history" title="Change history" note="simulated, newest first">
            <DataTable label="Change history" columns={HISTORY} rows={history(SETTINGS.find((s) => s.id === section)!.groups.flatMap((g) => g.fields))} rowId={(c) => String(c.id)} />
          </Panel>
        </SettingsLayout>
      </AppBody>
      <StatusBar><span>Simulated settings</span><span>Nothing leaves this page</span></StatusBar>
      <Toaster />
    </AppShell>
  );
}
