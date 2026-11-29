import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(join(__dirname, "..", "app", "globals.css"), "utf8");

function token(name: string): string {
  const m = css.match(new RegExp(`--color-${name}:\\s*(#[0-9a-fA-F]{6})`));
  if (!m) throw new Error(`token --color-${name} not found`);
  return m[1];
}

function lum(hex: string): number {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r, g, b] = c.map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a: string, b: string): number {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe("design tokens meet WCAG AA", () => {
  const surfaces = ["bg", "surface", "surface-2"];

  it.each(["text", "text-dim", "text-faint", "accent-deep", "decider", "bedrock", "ok", "warn", "crit"])(
    "%s text is at least 4.5:1 on every light surface",
    (name) => {
      for (const s of surfaces) expect(ratio(token(name), token(s))).toBeGreaterThanOrEqual(4.5);
    },
  );

  it.each([
    ["ink", "accent"],
    ["ink", "amber"],
    ["ink", "sage"],
    ["lime", "ink"],
    ["bg", "ink"],
    ["bg", "slate"],
  ])("%s on %s is at least 4.5:1", (fg, bg) => {
    expect(ratio(token(fg), token(bg))).toBeGreaterThanOrEqual(4.5);
  });

  it("white on the critical fill is at least 4.5:1", () => {
    expect(ratio("#ffffff", token("crit"))).toBeGreaterThanOrEqual(4.5);
  });

  it("keeps the Floema canvas and accent values", () => {
    expect(token("bg")).toBe("#f2efea");
    expect(token("accent")).toBe("#f76c46");
    expect(token("ink")).toBe("#241f21");
  });
});
