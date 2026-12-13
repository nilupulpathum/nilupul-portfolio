// Export published journal entries (content/journal/*.md) to JSON for
// src/lib/journal.ts. Workers has no filesystem at runtime, so entries
// are bundled as data (same pattern as rag:export for case studies).
// Drafts, _-prefixed files and README.md are never exported.
// Run after adding/editing an entry: npm run journal:export
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = join(root, "content/journal");
const outPath = join(dir, "entries.json");

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

function parseFrontmatter(raw, file) {
  const match = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) throw new Error(`Journal entry ${file}: missing frontmatter block`);
  const data = {};
  for (const line of match[1].split("\n")) {
    const kv = line.match(/^([A-Za-z-]+):\s*(.*)$/);
    if (kv) data[kv[1].toLowerCase()] = kv[2].trim().replace(/^["']|["']$/g, "");
  }
  return { data, body: match[2] };
}

const entries = [];
for (const file of readdirSync(dir).sort()) {
  if (!file.endsWith(".md") || file.startsWith("_") || file === "README.md") continue;
  const slug = file.replace(/\.md$/, "");
  if (!SLUG.test(slug)) throw new Error(`Journal entry ${file}: filename must be a lowercase slug`);
  const { data, body } = parseFrontmatter(readFileSync(join(dir, file), "utf8"), file);
  if (data.draft === "true") continue;
  const { title, date, description } = data;
  if (!title || !DATE.test(date ?? "") || !description) {
    throw new Error(`Journal entry ${file}: frontmatter needs title, date (YYYY-MM-DD), and description`);
  }
  entries.push({
    slug,
    title,
    date,
    description,
    tags: (data.tags ?? "").split(",").map((t) => t.trim()).filter(Boolean),
    markdown: body.trim(),
  });
}

entries.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
const payload = {
  _meta: {
    generatedFrom: "content/journal/*.md (published entries only)",
    generator: "scripts/export-journal.mjs (npm run journal:export)",
    note: "Generated file — edit the .md sources instead, then re-run the exporter.",
  },
  entries,
};
writeFileSync(outPath, JSON.stringify(payload, null, 2) + "\n");
console.log(`wrote ${outPath} (${entries.length} published entries)`);
