// Writes llms.txt (short index) and llms-full.txt (everything an AI needs to use the kit), from the sources.
// Run: npm run build:llms   (`npm run check` fails when the files are out of date)
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import ts from "typescript";
import { PAGES } from "../docs/pages.ts";

const root = path.resolve(import.meta.dirname, "..");
const read = (file) => readFileSync(path.join(root, file), "utf8");
const { items } = JSON.parse(read("registry.json"));
const { version } = JSON.parse(read("package.json"));
const SITE = "https://denseui.alterbytelabs.com";
const fence = (lang, code) => "```" + lang + "\n" + code.trim() + "\n```";
// The demo's own site menu is not part of the kit: leave its lines out of the reference screen.
const withoutSiteMenu = (code) => code.split("\n").filter((l) => !/SiteMenu|destinations|site-menu/.test(l)).join("\n");
const imports = (code) => code.replaceAll("../../registry/alterbyte/", "@/components/alterbyte/");

// The public types of every file, as TypeScript itself declares them.
const files = items.flatMap((i) => (i.files ?? []).map((f) => f.path)).filter((f) => /\.tsx?$/.test(f));
const config = ts.parseJsonConfigFileContent(ts.readConfigFile(path.join(root, "tsconfig.json"), ts.sys.readFile).config, ts.sys, root);
const program = ts.createProgram(files.map((f) => path.join(root, f)), { ...config.options, noEmit: false, declaration: true, emitDeclarationOnly: true });
const types = {};
for (const file of files) {
  program.emit(program.getSourceFile(path.join(root, file)), (name, text) => { types[file] = text; }, undefined, true);
  if (!types[file]) throw new Error(`No types for ${file}`);
}

const rules = `## Rules for AI agents

1. Use only the exports, props and values declared in the "Types" blocks below. If something is not declared there, it does not exist: do not invent it.
2. Install the parts with the shadcn CLI. Do not retype or rewrite their source.
3. Import from \`@/components/alterbyte/<file>\`. There is no barrel file and no npm package.
4. Style with the kit's tokens (\`h-ab-row\`, \`gap-ab-gap\`, \`text-ab\`, \`bg-ab-surface\`, ...). Do not hardcode heights, font sizes or colors.
5. Build dense screens: fill the window with AppShell and PanelGrid, keep panel edges aligned, leave no half-empty area.
6. Components with state or events need \`"use client"\` in Next.js.
7. Finish by running the app's type check (\`npx tsc --noEmit\`) and fix every error.`;

const setup = `## Install

React 19, TypeScript, Tailwind CSS v4.

${fence("bash", `npx shadcn@latest init
npx shadcn@latest registry add @alterbyte=${SITE}/r/{name}.json
npx shadcn@latest add @alterbyte/all        # or one part: @alterbyte/data-grid`)}

Then add to the global stylesheet (\`app/globals.css\`):

${fence("css", `@import "tailwindcss";
@import "../components/alterbyte/tailwind.css";`)}

Density: \`data-density="ultra"\` (default, 24 px), \`"compact"\` (28 px) or \`"comfortable"\` (32 px).
Theme: \`data-theme="light"\` (default), \`"dark"\` or \`"system"\`.`;

const index = `# Dense UI by Alterbyte ${version}

> Very dense React 19 components for ops consoles and admin apps. MIT. Installed with the shadcn CLI.

**Read [llms-full.txt](llms-full.txt) before writing code that uses this kit.** It has every type and a working example for each part.

${rules}

${setup}

## Parts

${PAGES.map((p) => `- ${p.title} (\`@alterbyte/${p.item}\`): ${p.summary}`).join("\n")}
`;

const part = (item) => {
  const pages = PAGES.filter((p) => p.item === item.name);
  const out = [`## ${item.name}`, item.description, `Install: \`npx shadcn@latest add @alterbyte/${item.name}\``];
  for (const p of pages) {
    out.push(`### ${p.title}`, p.summary, ...(p.notes ?? []).filter((n) => !n.includes("](#")).map((n) => `- ${n}`));
    if (p.keys) out.push(`Keyboard: ${p.keys.map(([key, does]) => `${key}: ${does}`).join("; ")}.`);
    out.push("Example:", fence("tsx", imports(read(`docs/examples/${p.id}.tsx`))));
  }
  for (const f of item.files.map((f) => f.path).filter((f) => types[f])) {
    out.push(`### Types: @/components/alterbyte/${path.basename(f).replace(/\.tsx?$/, "")}`, fence("ts", types[f]));
  }
  return out.join("\n\n");
};

const full = `# Dense UI by Alterbyte ${version}: full reference

${rules}

${setup}

## Tailwind tokens

${fence("css", read("registry/alterbyte/tailwind.css").match(/@theme inline \{[\s\S]*?\n\}/)[0])}

${items.filter((i) => i.files?.length && i.name !== "all").map(part).join("\n\n")}

## Reference screen

A full console built only from the kit. Match this density and layout. Three files.

\`console.tsx\`:

${fence("tsx", imports(withoutSiteMenu(read("demo/console/console.tsx"))))}

\`data.ts\` (sample data):

${fence("ts", read("demo/console/data.ts"))}

\`console.css\`:

${fence("css", read("demo/console/console.css"))}
`;

writeFileSync(path.join(root, "llms.txt"), index);
writeFileSync(path.join(root, "llms-full.txt"), full);
console.log(`llms.txt ${index.length} chars, llms-full.txt ${full.length} chars`);
