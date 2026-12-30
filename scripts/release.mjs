// npm run release -- 0.6.0: dates the [Unreleased] changes and sets the version. Commit and tag stay manual.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const file = path.join(root, "CHANGELOG.md");
const version = process.argv[2] ?? "";
const fail = (message) => { console.error(message); process.exit(1); };
const parts = (v) => v.split(".").map(Number);

if (!/^\d+\.\d+\.\d+$/.test(version)) fail("Usage: npm run release -- <major.minor.patch>");
const current = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8")).version;
const [a, b] = [parts(version), parts(current)];
const i = a.findIndex((n, k) => n !== b[k]);
if (i < 0 || a[i] < b[i]) fail(`${version} is not newer than ${current}.`);

const log = readFileSync(file, "utf8");
if (!/^## \[Unreleased\]\n+(?:### .*\n+)*- /m.test(log)) fail("Nothing to release: add changes under '## [Unreleased]' in CHANGELOG.md.");

execFileSync("npm", ["version", version, "--no-git-tag-version"], { cwd: root, stdio: "inherit" });
const today = new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD, local time
writeFileSync(file, log.replace("## [Unreleased]", `## [${version}] - ${today}`));
console.log(`\nNext: npm run check && npm run test:install, then\n  git commit -am "Release ${version}" && git tag -a v${version} -m "v${version}"`);
