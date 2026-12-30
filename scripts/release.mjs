// npm run release: dates the [Unreleased] changes and raises the version. Commit and tag stay manual.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { nextVersion } from "./version.mjs";

const root = path.resolve(import.meta.dirname, "..");
const file = path.join(root, "CHANGELOG.md");
const fail = (message) => { console.error(message); process.exit(1); };
const current = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8")).version;

const log = readFileSync(file, "utf8");
const pending = /^## \[Unreleased\]\n([\s\S]*?)(?=^## |(?![\s\S]))/m.exec(log)?.[1] ?? "";
if (!/^- /m.test(pending)) fail("Nothing to release: add changes under '## [Unreleased]' in CHANGELOG.md.");

// The number follows from the headings; 1.0.0 and later majors are asked for by name.
const next = nextVersion(current, [...pending.matchAll(/^### (\w+)/gm)].map((m) => m[1]));
const version = process.argv[2] ?? next;
const major = `${Number(current.split(".")[0]) + 1}.0.0`;
if (version !== next && version !== major) fail(`These changes make ${next} (or ${major}), not ${version}.`);

execFileSync("npm", ["version", version, "--no-git-tag-version"], { cwd: root, stdio: "inherit" });
const today = new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD, local time
writeFileSync(file, log.replace("## [Unreleased]", `## [${version}] - ${today}`));
console.log(`\nNext: npm run check && npm run test:install, then\n  git commit -am "Release ${version}" && git tag -a v${version} -m "v${version}"`);
