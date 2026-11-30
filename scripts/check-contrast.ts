import { readFileSync } from "node:fs";

type Pair = {
  foreground: string;
  background: string;
  minimum: number;
  label: string;
};
type Theme = "light" | "dark";

const source = readFileSync("docs/ui-tokens.md", "utf8");
const css = readFileSync("src/app/globals.css", "utf8");
const tokens = new Map<string, Record<Theme, string>>();
for (const line of source.split(/\r?\n/)) {
  const columns = line.split("|").map((column) => column.trim());
  const [, name, light, dark] = columns;
  if (!/^`--[\w-]+`$/.test(name ?? "")) continue;
  const lightHex = /#[\da-fA-F]{6}/.exec(light ?? "")?.[0];
  const darkHex = /#[\da-fA-F]{6}/.exec(dark ?? "")?.[0];
  if (lightHex && darkHex) tokens.set(name.slice(1, -1), { light: lightHex, dark: darkHex });
}

function blockAfter(selector: string): string {
  const start = css.indexOf(selector);
  if (start === -1) return "";
  const opening = css.indexOf("{", start);
  let depth = 1;
  for (let cursor = opening + 1; cursor < css.length; cursor++) {
    if (css[cursor] === "{") depth++;
    if (css[cursor] === "}") depth--;
    if (depth === 0) return css.slice(opening + 1, cursor);
  }
  return "";
}

function colorValues(block: string): Map<string, string> {
  const colors = new Map<string, string>();
  for (const declaration of block.split(";")) {
    const [name, value] = declaration.split(":").map((part) => part.trim());
    if (name?.startsWith("--") && /^#[\da-fA-F]{6}$/.test(value ?? "")) {
      colors.set(name, value.toUpperCase());
    }
  }
  return colors;
}

const cssTokens = {
  light: colorValues(blockAfter(":root {")),
  dark: colorValues(blockAfter(':root[data-theme="dark"]')),
  systemDark: colorValues(blockAfter(':root:not([data-theme="light"])')),
};

const pairs: Pair[] = [
  { foreground: "--ink", background: "--bg", minimum: 4.5, label: "body text" },
  {
    foreground: "--ink-muted",
    background: "--bg",
    minimum: 4.5,
    label: "secondary text",
  },
  {
    foreground: "--ink",
    background: "--surface",
    minimum: 4.5,
    label: "panel text",
  },
  {
    foreground: "--brand",
    background: "--bg",
    minimum: 3,
    label: "links and focus",
  },
  {
    foreground: "--on-brand",
    background: "--brand",
    minimum: 4.5,
    label: "primary button",
  },
  {
    foreground: "--info",
    background: "--info-soft",
    minimum: 4.5,
    label: "info notice",
  },
  {
    foreground: "--warning",
    background: "--warning-soft",
    minimum: 4.5,
    label: "warning notice",
  },
  {
    foreground: "--danger",
    background: "--surface",
    minimum: 4.5,
    label: "error text",
  },
  {
    foreground: "--on-danger",
    background: "--danger",
    minimum: 4.5,
    label: "destructive button",
  },
  {
    foreground: "--border-strong",
    background: "--surface",
    minimum: 3,
    label: "input border",
  },
];

function luminance(hex: string): number {
  const channels = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255);
  const [red, green, blue] = channels.map((value) =>
    value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

const failures: string[] = [];
for (const [name, values] of tokens) {
  for (const theme of ["light", "dark"] as const) {
    if (cssTokens[theme].get(name) !== values[theme].toUpperCase()) {
      failures.push(`${theme} ${name}: CSS and docs differ`);
    }
  }
  if (cssTokens.systemDark.get(name) !== values.dark.toUpperCase()) {
    failures.push(`system dark ${name}: CSS and docs differ`);
  }
}
for (const theme of ["light", "dark"] as const) {
  for (const pair of pairs) {
    const foreground = tokens.get(pair.foreground)?.[theme];
    const background = tokens.get(pair.background)?.[theme];
    if (!foreground || !background) {
      failures.push(`${theme} ${pair.label}: missing token`);
      continue;
    }
    const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
    const ratio = (values[0] + 0.05) / (values[1] + 0.05);
    if (ratio < pair.minimum)
      failures.push(`${theme} ${pair.label}: ${ratio.toFixed(2)}:1 < ${pair.minimum}:1`);
  }
}

if (failures.length) {
  console.error(`Contrast check failed:\n${failures.join("\n")}`);
  process.exitCode = 1;
} else {
  console.log(`Contrast check passed (${pairs.length} pairs in both themes).`);
}
