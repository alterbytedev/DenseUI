import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { nextVersion, releases } from "../../scripts/version.mjs";

/** What people install with the shadcn CLI. A change here is a change to the release. */
const SHIPPED = ["registry", "registry.json"];

const git = (...args: string[]) => execFileSync("git", args, { encoding: "utf8" }).split("\n").filter(Boolean);
const { version } = JSON.parse(readFileSync("package.json", "utf8")) as { version: string };
const newer = (a: string, b: string) => a.localeCompare(b, "en", { numeric: true }) > 0;

it("has a new version when the kit changed since the last tag", () => {
  const tag = git("tag", "--list", "v*", "--sort=-v:refname")[0];
  expect(tag, "no release tag found; fetch the tags (git fetch --tags)").toBeDefined();
  const changed = [...git("diff", "--name-only", tag!, "--", ...SHIPPED), ...git("ls-files", "--others", "--exclude-standard", "--", ...SHIPPED)];
  if (changed.length) expect(newer(version, tag!.slice(1)), `${changed.join(", ")} changed since ${tag}: add it under [Unreleased] in CHANGELOG.md, then npm run release`).toBe(true);
});

it("raised the number the right way in every release", () => {
  const all = releases(readFileSync("CHANGELOG.md", "utf8"));
  for (const [i, release] of all.slice(0, -1).entries()) {
    const before = all[i + 1]!.version;
    const major = `${Number(before.split(".")[0]) + 1}.0.0`;
    expect([nextVersion(before, release.kinds), major], release.version).toContain(release.version);
  }
});

it("raises the minor number for a feature and the patch number for fixes only", () => {
  expect(nextVersion("0.5.0", ["Added"])).toBe("0.6.0");
  expect(nextVersion("0.5.3", ["Fixed", "Added"])).toBe("0.6.0");
  expect(nextVersion("0.5.0", ["Changed"])).toBe("0.6.0");
  expect(nextVersion("0.5.0", ["Removed"])).toBe("0.6.0");
  expect(nextVersion("0.5.9", ["Fixed"])).toBe("0.5.10");
});
