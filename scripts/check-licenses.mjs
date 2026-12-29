// Fails when a package in package-lock.json has a license we have not accepted, and keeps
// THIRD_PARTY.md in step with package.json. Run with --write to update that file.
import { readFileSync, writeFileSync } from "node:fs";

// MPL-2.0, CC-BY and OFL (fonts) are accepted for development tools only: nothing from node_modules ships with the kit.
const ALWAYS = ["MIT", "MIT-0", "ISC", "Apache-2.0", "BSD-2-Clause", "BSD-3-Clause", "0BSD", "BlueOak-1.0.0", "CC0-1.0", "Unlicense", "Python-2.0"];
const DEV_ONLY = ["MPL-2.0", "CC-BY-4.0", "CC-BY-3.0", "OFL-1.1"];

const { packages } = JSON.parse(readFileSync("package-lock.json", "utf8"));
const manifest = JSON.parse(readFileSync("package.json", "utf8"));

const allowed = (license, dev) => {
  const ok = (id) => ALWAYS.includes(id) || (dev && DEV_ONLY.includes(id));
  return license.replace(/[()]/g, "").split(" OR ").some((option) => option.split(" AND ").every(ok));
};
const bad = Object.entries(packages).filter(([name, p]) => name && !p.link && !allowed(p.license ?? "unknown", p.dev || p.devOptional));
if (bad.length) {
  for (const [name, p] of bad) console.error(`${name} ${p.version}: ${p.license ?? "no license field"}`);
  process.exit(1);
}

const table = (deps = {}) => Object.keys(deps).sort().map((n) => `| ${n} | ${deps[n]} | ${packages[`node_modules/${n}`].license} |`).join("\n");
const head = "| Package | Version | License |\n| --- | --- | --- |\n";
const registry = JSON.parse(readFileSync("registry.json", "utf8"));
const shipped = [...new Set(registry.items.flatMap((i) => i.dependencies ?? []))];
const text = `# Third-party packages

Made by \`npm run licenses -- --write\`. Do not edit by hand.

## Installed with the kit

${shipped.length ? shipped.map((d) => `- ${d}`).join("\n") : "None. The components need only React 19, which your app already has."}

## Used to develop and test the kit

None of these are copied into your app.

${head}${table({ ...manifest.dependencies, ...manifest.devDependencies })}

@axe-core/playwright is MPL-2.0. That license covers changes to its own files; using it as a test tool puts no condition on this MIT code.
`;
if (process.argv.includes("--write")) writeFileSync("THIRD_PARTY.md", text);
else if (readFileSync("THIRD_PARTY.md", "utf8") !== text) {
  console.error("THIRD_PARTY.md is out of date. Run: npm run licenses -- --write");
  process.exit(1);
}
console.log(`Licenses ok: ${Object.keys(packages).length - 1} packages`);
