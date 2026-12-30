import { existsSync, readdirSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import api from "../../docs/api.json";
import { PAGES } from "../../docs/pages";

const json = (file: string) => JSON.parse(readFileSync(file, "utf8"));
const items: string[] = json("registry.json").items.map((i: { name: string }) => i.name);

it("documents every part that can be installed", () => {
  const documented = new Set(PAGES.map((p) => p.item));
  expect(items.filter((name) => !["all", "chart-parts"].includes(name) && !documented.has(name))).toEqual([]);
  expect(PAGES.filter((p) => !items.includes(p.item)).map((p) => p.id)).toEqual([]);
});

it("has one example for every page, and no stray ones", () => {
  expect(readdirSync("docs/examples").sort()).toEqual(PAGES.map((p) => `${p.id}.tsx`).sort());
});

it("shows the API of every module", () => {
  const shown = new Set(PAGES.flatMap((p) => p.api ?? [p.id]));
  expect(Object.keys(api).filter((module) => !shown.has(module))).toEqual([]);
  expect([...shown].filter((module) => !(module in api))).toEqual([]);
});

it("says what every prop means", () => {
  const entries = Object.values(api).flat() as { name: string; props: { name: string; doc?: string }[] }[];
  expect(entries.flatMap((e) => e.props.filter((p) => !p.doc).map((p) => `${e.name}.${p.name}`))).toEqual([]);
});

it("has the same version in package.json and at the top of the changelog", () => {
  const top = /^## \[(\d+\.\d+\.\d+)\]/m.exec(readFileSync("CHANGELOG.md", "utf8"))?.[1];
  expect(top).toBe(json("package.json").version);
});

it("ships the files a public repository needs", () => {
  for (const file of ["LICENSE", "README.md", "CHANGELOG.md", "CONTRIBUTING.md", "SECURITY.md", "THIRD_PARTY.md"]) expect(existsSync(file), file).toBe(true);
});
