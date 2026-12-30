// For the browser tests: builds the site once, then serves the demo alone (4173) and the whole site (4174).
import { execFileSync } from "node:child_process";
import path from "node:path";
import { preview } from "vite";

const root = path.resolve(import.meta.dirname, "..");
execFileSync("npm", ["run", "build:docs"], { cwd: root, stdio: "inherit" });
for (const [dir, port] of [["demo", 4173], ["docs", 4174]]) {
  (await preview({ root: path.join(root, dir), preview: { port, strictPort: true } })).printUrls();
}
