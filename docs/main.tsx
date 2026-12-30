import { useState, useSyncExternalStore, type ComponentType, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import "./docs.css";
import changelog from "../CHANGELOG.md?raw";
import api from "./api.json";
import { PAGES, type Page } from "./pages";
import { AppBody, AppHeader, AppShell, Main, Sidebar, StatusBar } from "../registry/alterbyte/app-shell";
import { Button } from "../registry/alterbyte/button";
import { CommandPalette } from "../registry/alterbyte/command-palette";
import { DensityProvider, DensitySwitch } from "../registry/alterbyte/density";
import { Select } from "../registry/alterbyte/form";
import { ThemeProvider, ThemeSwitch } from "../registry/alterbyte/theme";
import { Tree } from "../registry/alterbyte/tree";
import { destinations, SiteMenu } from "../demo/site-menu";

// The example that runs and the code that is shown are the same file.
const examples = import.meta.glob<ComponentType>("./examples/*.tsx", { eager: true, import: "default" });
const sources = import.meta.glob<string>("./examples/*.tsx", { eager: true, import: "default", query: "?raw" });

const files = import.meta.glob<string>("../tests/install/server-table/*", { eager: true, import: "default", query: "?raw" });

type Prop = { name: string; type: string; required: boolean; default?: string; doc?: string };
type Entry = { name: string; kind: string; doc?: string; props: Prop[]; more: boolean };

const GROUPS = [...new Set(PAGES.map((p) => p.group))];
const START = [{ id: "introduction", title: "Introduction" }, { id: "ai", title: "Use with AI" }, { id: "changelog", title: "Changelog" }];
const go = (id: string) => { location.hash = `/${id}`; };
// The registry and the files for AI agents are served next to this site, so the addresses are right wherever it is hosted.
const siteUrl = () => (location.protocol === "file:" ? "http://127.0.0.1:4877/" : location.href.replace(/#.*$/, "").replace(/[^/]*$/, ""));
const registryUrl = () => `${siteUrl()}r/{name}.json`;

function Code({ label, children }: { label: string; children: string }) {
  const [state, setState] = useState("Copy");
  const copy = async (button: HTMLElement) => {
    try {
      await navigator.clipboard.writeText(children);
      setState("Copied");
    } catch {
      // No clipboard on a plain http address: select the code instead.
      getSelection()?.selectAllChildren(button.parentElement!.querySelector("pre")!);
      setState("Press Ctrl+C");
    }
    setTimeout(() => setState("Copy"), 2000);
  };
  return (
    <div className="doc-code">
      <pre tabIndex={0} role="region" aria-label={label}><code>{children}</code></pre>
      <Button aria-label={`${state}: ${label}`} onClick={(e) => copy(e.currentTarget)}>{state}</Button>
    </div>
  );
}

function Props({ entry }: { entry: Entry }) {
  return (
    <section className="doc-api">
      <h3>{entry.name}{entry.kind === "type" ? <small> type</small> : null}</h3>
      {entry.doc ? <p>{inline(entry.doc)}</p> : null}
      {entry.props.length ? (
        <div className="doc-scroll" tabIndex={0} role="region" aria-label={`${entry.name} props`}>
          <table className="ab-table doc-props">
            <thead><tr><th>Name</th><th>Type</th><th>Default</th><th>Meaning</th></tr></thead>
            <tbody>{entry.props.map((p) => <tr key={p.name}><td className="ab-mono">{p.name}{p.required ? <b title="required">*</b> : null}</td><td className="ab-mono">{p.type}</td><td className="ab-mono">{p.default ?? ""}</td><td>{inline(p.doc ?? "")}</td></tr>)}</tbody>
          </table>
        </div>
      ) : null}
      {entry.more ? <p className="doc-note">Also takes the props of the element or Base UI part it wraps.</p> : null}
    </section>
  );
}

function Pager({ id }: { id: string }) {
  const at = PAGES.findIndex((p) => p.id === id);
  const previous = PAGES[at - 1];
  const next = PAGES[at + 1];
  return (
    <nav className="doc-pager" aria-label="Previous and next">
      {previous ? <a href={`#/${previous.id}`}>← {previous.title}</a> : <span />}
      {next ? <a href={`#/${next.id}`}>{next.title} →</a> : <span />}
    </nav>
  );
}

function Component({ page }: { page: Page }) {
  const file = `./examples/${page.id}.tsx`;
  const Example = examples[file];
  const code = sources[file].replaceAll("../../registry/alterbyte/", "@/components/alterbyte/");
  const entries = (page.api ?? [page.id]).flatMap((module) => (api as Record<string, Entry[]>)[module])
    ;
  return (
    <>
      <p className="doc-lead">{page.summary}</p>
      <h2>Try it</h2>
      {page.demo === undefined ? (
        <>
          <p>{page.tryIt} Change <b>Theme</b> and <b>Density</b> at the top to see it in every style.</p>
          <div className="doc-preview"><Example /></div>
        </>
      ) : (
        <p><a className="doc-open" href={`demo/index.html${page.demo}`}>Open the full screen</a> It fills the whole window, so it is shown in the demo. Use <b>Menu</b> there to come back.</p>
      )}
      <h2>Use it in your app</h2>
      <p><b>1.</b> Install it (first time: see <a href="#/introduction">the introduction</a>).</p>
      <Code label="Install command">{`npx shadcn@latest add @alterbyte/${page.item}`}</Code>
      <p><b>2.</b> Copy this code. It is exactly what runs above.</p>
      <Code label="Example code">{code}</Code>
      {page.files ? <><h2>In Next.js, with the query in the address</h2>{page.files.map((name) => <Code key={name} label={name}>{files[`../tests/install/${name}`]}</Code>)}</> : null}
      {page.keys ? <><h2>Keyboard</h2><table className="ab-table doc-keys"><thead><tr><th>Key</th><th>Does</th></tr></thead><tbody>{page.keys.map(([key, does]) => <tr key={key}><td><kbd>{key}</kbd></td><td>{does}</td></tr>)}</tbody></table></> : null}
      {page.notes ? <><h2>Good to know</h2><ul>{page.notes.map((n) => <li key={n}>{inline(n)}</li>)}</ul></> : null}
      <h2>All options</h2>
      <p>Every setting you can pass. <b>*</b> means required.</p>
      {entries.map((e) => <Props key={e.name} entry={e} />)}
      <Pager id={page.id} />
    </>
  );
}

const SCREENS = [
  { href: "demo/index.html", title: "Demo console", text: "A database operations console with simulated data. Start here." },
  { href: "demo/index.html#settings", title: "Settings screen", text: "Change values, save and discard." },
  { href: "demo/index.html#login", title: "Sign-in screen", text: "Any name and password works." },
  { href: "demo/index.html#sample-low", title: "Low density, 1 column", text: "A status page anyone can read." },
  { href: "demo/index.html#sample-medium", title: "Medium density, 2 columns", text: "A network overview." },
  { href: "demo/index.html#sample-high", title: "High density, 4 columns", text: "An operations wall with many panels." },
  { href: "demo/index.html#list", title: "List and detail", text: "Search, filter, add and remove, with details from the side." },
  { href: "demo/index.html#server", title: "Server table", text: "100,000 orders, sorted and paged by a pretend server." },
  { href: "demo/index.html#form", title: "Long form", text: "Sections of fields, checks and a summary." },
  { href: "demo/index.html#explorer", title: "Explorer", text: "Folder tree, contents and properties." },
  { href: "demo/index.html#logs", title: "Log viewer", text: "Many lines with filters and a count per hour." },
];

function Cards({ items }: { items: { href: string; title: string; text: string }[] }) {
  return (
    <ul className="doc-cards">
      {items.map((c) => <li key={c.href}><a href={c.href}><b>{c.title}</b><span>{c.text}</span></a></li>)}
    </ul>
  );
}

function Introduction() {
  return (
    <>
      <p className="doc-lead">Ready-made React parts for building dense admin screens, like monitoring and operations consoles. Free, MIT license.</p>
      <h2>1. See what you can build</h2>
      <Cards items={SCREENS} />
      <h2>2. Pick a component</h2>
      <p>Click one to try it, copy its code and read its options.</p>
      {GROUPS.map((group) => (
        <section key={group} className="doc-group" aria-label={group}>
          <h3>{group}</h3>
          <Cards items={PAGES.filter((p) => p.group === group).map((p) => ({ href: `#/${p.id}`, title: p.title, text: p.summary }))} />
        </section>
      ))}
      <h2>3. Use it in your app</h2>
      <p><b>Once:</b> in a Next.js app with shadcn set up (<code>npx shadcn@latest init</code>), connect it to this site.</p>
      <Code label="Add the registry">{`npx shadcn@latest registry add @alterbyte=${registryUrl()}`}</Code>
      <p><b>Then</b> install everything, or one component with the command on its page.</p>
      <Code label="Install everything">npx shadcn@latest add @alterbyte/all</Code>
      <p><b>Last,</b> add the second line to your global stylesheet.</p>
      <Code label="Stylesheet">{`@import "tailwindcss";\n@import "../components/alterbyte/tailwind.css";`}</Code>
      <p>To let people switch theme and density, wrap your app in the two providers. See <a href="#/theme">Theme</a> and <a href="#/density">Density</a>.</p>
      <Code label="Providers">{`<ThemeProvider defaultTheme="light">\n  <DensityProvider defaultDensity="ultra">{children}</DensityProvider>\n</ThemeProvider>`}</Code>
      <p>Coding with an AI agent? See <a href="#/ai">Use with AI</a>.</p>
      <h2>Accessibility</h2>
      <p>Every component can be used with the keyboard, and every click target is at least 24 px. Browser tests run automated accessibility checks in all densities and both themes. It has not been tested with real screen readers, in Firefox or Safari, or on real phones.</p>
    </>
  );
}

function UseWithAi() {
  return (
    <>
      <p className="doc-lead">Give your coding agent one file and it knows every part of the kit: the rules, how to install it, the TypeScript types and a working example of each.</p>
      <h2>1. Paste this into your agent</h2>
      <p>Replace the last line with what you want built.</p>
      <Code label="Prompt">{`Use the Alterbyte UI kit. First read all of ${siteUrl()}llms-full.txt\nand follow its rules. You are done when "npx tsc --noEmit" passes.\n\nBuild: <describe your screen>`}</Code>
      <h2>2. Or keep a copy in your project</h2>
      <p>Some agents shorten web pages and lose details. A local file is read as it is.</p>
      <Code label="Download command">{`curl -o alterbyte-ui.txt ${siteUrl()}llms-full.txt`}</Code>
      <p>Then tell the agent to read <code>alterbyte-ui.txt</code>. Download it again after an update.</p>
      <h2>The files</h2>
      <Cards items={[
        { href: "llms-full.txt", title: "llms-full.txt", text: "Everything, about 150 KB. Give this one to agents that write code." },
        { href: "llms.txt", title: "llms.txt", text: "Rules, install steps and the list of parts." },
      ]} />
      <h2>What to check</h2>
      <p>No file makes an agent always right. The type check catches props and parts that do not exist. It does not judge the layout: look at the screen yourself.</p>
    </>
  );
}

/** Links and code spans inside a line of text. */
const inline = (text: string): ReactNode[] => text.split(/(\[[^\]]+\]\([^)]+\)|`[^`]+`)/).map((part, i) => {
  const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
  if (link) return <a key={i} href={link[2]}>{link[1]}</a>;
  return part.startsWith("`") ? <code key={i}>{part.slice(1, -1)}</code> : part;
});

/** Just enough Markdown for the changelog: headings, lists, links and code. */
function Changelog() {
  const out: ReactNode[] = [];
  let items: string[] = [];
  const flush = () => { if (items.length) out.push(<ul key={out.length}>{items.map((t) => <li key={t}>{inline(t)}</li>)}</ul>); items = []; };
  for (const line of changelog.split("\n")) {
    if (line.startsWith("- ")) { items.push(line.slice(2)); continue; }
    flush();
    if (line.startsWith("## ")) out.push(<h2 key={out.length}>{line.slice(3).replace(/[[\]]/g, "")}</h2>);
    else if (line.startsWith("### ")) out.push(<h3 key={out.length}>{line.slice(4)}</h3>);
    else if (line.trim() && !line.startsWith("# ")) out.push(<p key={out.length}>{inline(line)}</p>);
  }
  flush();
  return <>{out}</>;
}

const onHash = (notify: () => void) => { window.addEventListener("hashchange", notify); return () => window.removeEventListener("hashchange", notify); };

function Docs() {
  const id = useSyncExternalStore(onHash, () => location.hash.replace(/^#\//, "")) || "introduction";
  const page = PAGES.find((p) => p.id === id);
  const title = page?.title ?? START.find((s) => s.id === id)?.title ?? "Page not found";
  const nodes = [
    ...START.map((s) => ({ id: s.id, label: s.title })),
    ...GROUPS.map((group) => ({ id: group, label: group, selectable: false, children: PAGES.filter((p) => p.group === group).map((p) => ({ id: p.id, label: p.title })) })),
  ];
  return (
    <AppShell>
      <AppHeader>
        <SiteMenu />
        <b>ALTERBYTE UI</b>
        <CommandPalette label="Search the docs" placeholder="Component name..." trigger={<Button variant="ghost">Search <kbd>Ctrl K</kbd></Button>}
          groups={[
            ...GROUPS.map((group) => ({ label: group, items: PAGES.filter((p) => p.group === group).map((p) => ({ id: p.id, label: p.title, keywords: p.summary, run: () => go(p.id) })) })),
            { label: "Go to", items: destinations().filter((d) => !d.here).map((d) => ({ id: d.label, label: d.label, run: d.open })) },
          ]} />
        <span className="ab-header-end"><ThemeSwitch /><DensitySwitch /></span>
      </AppHeader>
      <AppBody className="doc-body">
        <nav className="doc-pick" aria-label="Pages">
          <Select aria-label="Page" value={id} onChange={(e) => go(e.target.value)}>
            {START.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
            {GROUPS.map((group) => <optgroup key={group} label={group}>{PAGES.filter((p) => p.group === group).map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}</optgroup>)}
          </Select>
        </nav>
        <Sidebar aria-label="Contents" className="doc-side"><Tree label="Pages" nodes={nodes} selected={id} onSelect={go} searchable /></Sidebar>
        {/* The key starts each page at the top, with fresh example state. */}
        <Main key={id} className="doc-main">
          <article className="doc">
            <h1>{title}</h1>
            {page ? <Component page={page} /> : id === "introduction" ? <Introduction /> : id === "ai" ? <UseWithAi /> : id === "changelog" ? <Changelog /> : <p><a href="#/introduction">Back to the introduction</a></p>}
          </article>
        </Main>
      </AppBody>
      <StatusBar><span>Alterbyte UI {__VERSION__}</span><span>MIT license</span></StatusBar>
    </AppShell>
  );
}

createRoot(document.getElementById("root")!).render(<ThemeProvider><DensityProvider><Docs /></DensityProvider></ThemeProvider>);
