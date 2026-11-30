import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, extname, join, relative, resolve } from "node:path";

const repo = process.cwd();
const docsDirectory = join(repo, "docs");
const structure = readFileSync(join(docsDirectory, "project-structure.md"), "utf8");
const failures: string[] = [];

function filesUnder(directory: string): string[] {
  if (!existsSync(directory)) return [];
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? filesUnder(path) : [path];
  });
}

function headingSlugs(file: string): Set<string> {
  const slugs = new Set<string>();
  for (const line of readFileSync(file, "utf8").split("\n")) {
    const heading = /^#{1,6} /.exec(line);
    if (!heading) continue;
    slugs.add(
      line
        .slice(heading[0].length)
        .toLowerCase()
        .replace(/[`*_]/g, "")
        .replace(/[^\p{L}\p{N} -]/gu, "")
        .trim()
        .replace(/\s+/g, "-"),
    );
  }
  return slugs;
}

function checkLink(file: string, destination: string): void {
  if (/^(https?:|mailto:)/i.test(destination)) return;
  const [filePart, fragment] = destination.split("#");
  const target = filePart ? resolve(dirname(file), decodeURIComponent(filePart)) : file;
  const from = relative(repo, file);
  if (!target.startsWith(repo + "/") && target !== repo) {
    failures.push(`${from}: link escapes repository: ${destination}`);
  } else if (!existsSync(target)) {
    failures.push(`${from}: missing link target: ${destination}`);
  } else if (
    fragment &&
    extname(target) === ".md" &&
    !headingSlugs(target).has(decodeURIComponent(fragment).toLowerCase())
  ) {
    failures.push(`${from}: missing heading: ${destination}`);
  }
}

function checkLinks(file: string): void {
  for (const line of readFileSync(file, "utf8").split("\n")) {
    let cursor = 0;
    while (cursor < line.length) {
      const opening = line.indexOf("[", cursor);
      const separator = line.indexOf("](", opening + 1);
      const closing = line.indexOf(")", separator + 2);
      if (opening < 0 || separator < 0 || closing < 0) break;
      checkLink(file, line.slice(separator + 2, closing).split(' "')[0]);
      cursor = closing + 1;
    }
  }
}

const markdownFiles = [
  join(repo, "README.md"),
  ...filesUnder(docsDirectory).filter((file) => extname(file) === ".md"),
];
markdownFiles.forEach(checkLinks);

const documentedFiles = new Set(
  [...structure.matchAll(/^\| `([^`]+)` \| [^|]+ \|$/gm)].map((match) => match[1]),
);
const actualFiles = new Set<string>();
for (const root of ["src", "scripts", "public", "tests", ".github"]) {
  for (const file of filesUnder(join(repo, root))) {
    const path = relative(repo, file).replaceAll("\\", "/");
    actualFiles.add(path);
    if (!documentedFiles.has(path))
      failures.push(`docs/project-structure.md: file has no documented purpose: ${path}`);
  }
}
for (const path of documentedFiles) {
  if (!actualFiles.has(path))
    failures.push(`docs/project-structure.md: documented file does not exist: ${path}`);
}

if (failures.length) {
  console.error(`Docs check failed (${failures.length}):\n${failures.join("\n")}`);
  process.exitCode = 1;
} else {
  console.log(`Docs check passed (${markdownFiles.length} Markdown files).`);
}
