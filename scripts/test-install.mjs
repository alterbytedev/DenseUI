// Creates a fresh Next.js app in .sandbox/next-app, installs the kit into it with the real shadcn CLI
// over HTTP, then lints, builds and opens it. Needs network access. Deletes the previous test app.
import { spawn } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { serveRegistry } from "./serve-registry.mjs";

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

const server = await serveRegistry(0);
try {
  await run(app, shadcn, "registry", "add", `@alterbyte=http://127.0.0.1:${server.address().port}/r/{name}.json`);
  await run(app, shadcn, "add", "@alterbyte/all", "--yes");
} finally {
  server.close();
}

// The one manual step from the README.
edit(path.join(app, "app/globals.css"), '@import "tailwindcss";', '@import "tailwindcss";\n@import "../components/alterbyte/tailwind.css";');
cpSync(path.join(root, "tests/install/page.tsx"), path.join(app, "app/page.tsx"));
mkdirSync(path.join(app, "app/login"));
cpSync(path.join(root, "tests/install/login.tsx"), path.join(app, "app/login/page.tsx"));
cpSync(path.join(root, "tests/install/server-table"), path.join(app, "app/hosts"), { recursive: true });
mkdirSync(path.join(app, "app/more"));
cpSync(path.join(root, "tests/install/more.tsx"), path.join(app, "app/more/page.tsx"));

await run(app, "npm", "run", "lint");
await run(app, "npm", "run", "build");
await run(root, "npx", "playwright", "test", "--config", "playwright.install.config.ts");
