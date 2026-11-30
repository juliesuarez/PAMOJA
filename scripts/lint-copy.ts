import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

const roots = ["docs", "src"];
const extensions = new Set([".md", ".ts", ".tsx", ".js", ".jsx", ".json"]);
const banned = [
  /\bdelve\b/i,
  /\bleverage\b/i,
  /\bseamless\b/i,
  /\brobust\b/i,
  /\bcutting.edge\b/i,
  /\bgame.changer\b/i,
  /\bunlock\b/i,
  /\bempower\b/i,
  /\belevate\b/i,
  /\bstreamline\b/i,
  /\bholistic\b/i,
  /\bsynergy\b/i,
  /\btapestry\b/i,
  /\brevolutionize\b/i,
  /\bin today.s fast.paced world\b/i,
  /\bit is important to note\b/i,
  /\bmoreover\b/i,
  /\bfurthermore\b/i,
  /\bnot just\b.{0,80}\bbut\b/i,
  /—/,
];

function filesUnder(directory: string): string[] {
  try {
    return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
      const path = join(directory, entry.name);
      if (entry.isDirectory()) return filesUnder(path);
      return extensions.has(path.slice(path.lastIndexOf("."))) ? [path] : [];
    });
  } catch {
    return [];
  }
}

const failures: string[] = [];
for (const file of roots.flatMap(filesUnder)) {
  const lines = readFileSync(file, "utf8").split(/\r?\n/);
  lines.forEach((line, index) => {
    // The style guide must be able to name the words it bans.
    if (file.endsWith("project-overview.md") && /^- (Words|Patterns):/.test(line)) return;
    const match = banned.find((pattern) => pattern.test(line));
    if (match) failures.push(`${relative(process.cwd(), file)}:${index + 1}: ${match.source}`);
  });
}

if (failures.length) {
  console.error(`Copy check failed (${failures.length}):\n${failures.join("\n")}`);
  process.exitCode = 1;
} else {
  console.log("Copy check passed.");
}
