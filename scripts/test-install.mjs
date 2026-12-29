// Creates a fresh Next.js app in .sandbox/next-app, installs the kit into it with the real shadcn CLI
// over HTTP, then lints, builds and opens it. Needs network access. Deletes the previous test app.
import { spawn } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const sandbox = path.join(root, ".sandbox");
const app = path.join(sandbox, "next-app");
const env = { ...process.env, CI: "1", NEXT_TELEMETRY_DISABLED: "1" };

const run = (cwd, command, ...args) => new Promise((resolve, reject) => {
  console.log(`\n> ${command} ${args.join(" ")}`);
  spawn(command, args, { cwd, env, stdio: "inherit" }).on("error", reject)
    .on("exit", (code) => (code === 0 ? resolve() : reject(new Error(`${command} ${args[0]} failed (${code})`))));
});
const edit = (file, from, to) => {
  const text = readFileSync(file, "utf8");
  if (!text.includes(from)) throw new Error(`${file}: expected to find ${JSON.stringify(from)}. Did the Next.js template change?`);
  writeFileSync(file, text.replace(from, () => to));
};

rmSync(app, { recursive: true, force: true });
mkdirSync(sandbox, { recursive: true });
await run(root, "npm", "run", "build:registry");
await run(sandbox, "npx", "-y", "create-next-app@16", "next-app", "--ts", "--tailwind", "--app", "--no-src-dir", "--eslint", "--use-npm", "--import-alias", "@/*", "--yes");
// Keep the app from finding packages in this repo's node_modules: a missing dependency must fail here.
edit(path.join(app, "next.config.ts"), "turbopack: {", "turbopack: {\n    root: import.meta.dirname,");

const shadcn = path.join(root, "node_modules/.bin/shadcn");
await run(app, shadcn, "init", "--defaults", "--yes");

const server = createServer((req, res) => {
  if (req.url !== "/r/foundation.json") return void res.writeHead(404).end();
  res.setHeader("content-type", "application/json");
  res.end(readFileSync(path.join(root, "public/r/foundation.json")));
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
try {
  await run(app, shadcn, "add", `http://127.0.0.1:${server.address().port}/r/foundation.json`, "--yes");
} finally {
  server.close();
}

// The one manual step from the README.
edit(path.join(app, "app/globals.css"), '@import "tailwindcss";', '@import "tailwindcss";\n@import "../components/alterbyte/tailwind.css";');
cpSync(path.join(root, "tests/install/page.tsx"), path.join(app, "app/page.tsx"));

await run(app, "npm", "run", "lint");
await run(app, "npm", "run", "build");
await run(root, "npx", "playwright", "test", "--config", "playwright.install.config.ts");
