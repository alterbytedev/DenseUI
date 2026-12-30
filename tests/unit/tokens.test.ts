import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it } from "vitest";

const read = (file: string) => readFileSync(`registry/alterbyte/${file}`, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const css = read("alterbyte.css");
const rules = css.slice(css.indexOf("@layer components {"));

const block = (selector: string) => css.slice(css.indexOf("{", css.indexOf(selector)) + 1, css.indexOf("}", css.indexOf(selector))).trim();
const hexes = (text: string) => Object.fromEntries([...text.matchAll(/(--ab-[\w-]+):\s*(#[0-9a-f]{6})/g)].map((m) => [m[1].slice(5), m[2]]));
const light = hexes(block(':root, [data-theme="light"] {'));
const dark = { ...light, ...hexes(block('[data-theme="dark"] {')) };
let colors = light;
const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(colors[a]), luminance(colors[b])].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

describe("no hardcoded sizes or colors in component rules", () => {
  it("takes every height from a token", () => {
    const heights = [...rules.matchAll(/(?:^|[\s{;])(?:min-|max-)?height:\s*([^;]+);/g)].map((m) => m[1]);
    expect(heights.length).toBeGreaterThan(3);
    expect(heights.filter((h) => !h.includes("var(--ab-") && h !== "0" && h !== "100%" && !/^auto( !important)?$/.test(h) && !/^\d+dvh$/.test(h) && h !== "var(--available-height)")).toEqual([]);
  });
  it("takes every font size and color from a token", () => {
    expect(rules.match(/font-size:\s*[\d.]+px/g)).toBeNull();
    expect(rules.match(/#[0-9a-f]{3,8}\b/gi)).toBeNull();
  });
});

it("maps only tokens that exist into the Tailwind theme", () => {
  const used = [...read("tailwind.css").matchAll(/var\((--ab-[\w-]+)\)/g)].map((m) => m[1]);
  expect(used.length).toBeGreaterThan(20);
  expect(used.filter((name) => !css.includes(`${name}:`))).toEqual([]);
});

it("has the same dark tokens for the toggle and for the operating system", () => {
  expect(block('[data-theme="system"] {')).toBe(block('[data-theme="dark"] {'));
});

it("gives every light color a dark value, apart from those that sit on dark bars in both", () => {
  const set = block('[data-theme="dark"] {');
  expect(Object.keys(light).filter((n) => !set.includes(`--ab-${n}:`) && !n.startsWith("dark-") && n !== "on-dark")).toEqual([]);
});

describe.each([["light", light], ["dark", dark]])("contrast (WCAG AA), %s", (_, theme) => {
  beforeEach(() => { colors = theme; });

  it.each([
    ["text", "bg"], ["text", "surface"], ["text", "subtle"], ["text", "control"], ["text", "hover"],
    ["muted", "bg"], ["muted", "zebra"], ["title-muted", "title-to"], ["table-text", "table-head"], ["table-text", "title-to"], ["text", "selected"], ["ok-text", "selected"], ["warn-text", "selected"], ["crit-text", "selected"], ["ok-text", "hover"], ["warn-text", "hover"], ["crit-text", "hover"], ["muted", "hover"], ["muted", "selected"], ["link", "bg"], ["link", "surface"], ["muted", "surface"], ["crit-text", "bg"], ["crit-text", "surface"], ["ok-text", "surface"], ["warn-text", "surface"],
    ["on-dark", "head"], ["on-dark", "bar"], ["on-dark", "primary"], ["on-dark", "dark-control"], ["on-dark", "dark-hover"], ["dark-muted", "dark-control"],
    ["on-dark", "ok"], ["on-dark", "warn"], ["on-dark", "crit"], ["on-dark", "info"], ["on-dark", "neutral"],
  ])("text %s on %s is at least 4.5", (a, b) => expect(contrast(a, b)).toBeGreaterThanOrEqual(4.5));

  it.each([
    ["control-line", "surface"], ["control-line", "control"], ["control-line", "bg"], ["dark-line", "head"],
    ["link", "bg"], ["link", "surface"], ["dark-focus", "head"], ["dark-focus", "bar"],
  ])("border or focus ring %s on %s is at least 3", (a, b) => expect(contrast(a, b)).toBeGreaterThanOrEqual(3));
});
