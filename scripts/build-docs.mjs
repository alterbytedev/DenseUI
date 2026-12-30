// Builds docs/dist: the docs site, the demo console (demo/) and the registry (r/), ready to put on any web server.
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const run = (...args) => execFileSync("npm", ["run", ...args], { cwd: root, stdio: "inherit" });
run("build:demo");
run("build:registry");
run("build:llms");
run("build:docs-pages");
const out = path.join(root, "docs/dist");
mkdirSync(path.join(out, "demo"), { recursive: true });
cpSync(path.join(root, "demo/dist/index.html"), path.join(out, "demo/index.html"));
cpSync(path.join(root, "public/r"), path.join(out, "r"), { recursive: true });
for (const f of ["llms.txt", "llms-full.txt"]) cpSync(path.join(root, f), path.join(out, f));
console.log("Site in docs/dist. Try it: npx vite preview docs");
