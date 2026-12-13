/**
 * Journal entries are owner-authored Markdown files in content/journal/,
 * published by filename slug. Files starting with "_" and README.md are
 * never published; entries with `draft: true` in frontmatter are also
 * excluded. Publishing = remove the draft flag (or never set it), commit,
 * and redeploy/rebuild — the site is statically generated.
 */
import fs from "node:fs/promises";
import path from "node:path";
import { renderMarkdown } from "./markdown";

export type JournalEntry = {
  slug: string;
  title: string;
  date: string;
  description: string;
  tags: string[];
};

export type JournalEntryFull = JournalEntry & { bodyHtml: string };

const JOURNAL_DIR = path.join(process.cwd(), "content", "journal");
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

type RawEntry = JournalEntry & { draft: boolean; markdown: string };

function parseFrontmatter(raw: string, file: string): { data: Record<string, string>; body: string } {
  const match = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) throw new Error(`Journal entry ${file}: missing frontmatter block`);
  const data: Record<string, string> = {};
  for (const line of match[1].split("\n")) {
    const kv = line.match(/^([A-Za-z-]+):\s*(.*)$/);
    if (kv) data[kv[1].toLowerCase()] = kv[2].trim().replace(/^["']|["']$/g, "");
  }
  return { data, body: match[2] };
}

let cache: Promise<RawEntry[]> | null = null;

function loadAll(): Promise<RawEntry[]> {
  cache ??= (async () => {
    const files = (await fs.readdir(JOURNAL_DIR)).filter(
      (file) => file.endsWith(".md") && !file.startsWith("_") && file !== "README.md",
    );
    const entries: RawEntry[] = [];
    for (const file of files.sort()) {
      const slug = file.replace(/\.md$/, "");
      if (!SLUG.test(slug)) throw new Error(`Journal entry ${file}: filename must be a lowercase slug`);
      const raw = await fs.readFile(path.join(JOURNAL_DIR, file), "utf8");
      const { data, body } = parseFrontmatter(raw, file);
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
        draft: false,
        markdown: body.trim(),
      });
    }
    return entries.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
  })();
  return cache;
}

export async function getJournalEntries(): Promise<JournalEntry[]> {
  return (await loadAll()).map(({ markdown: _markdown, draft: _draft, ...entry }) => entry);
}

export async function getJournalEntry(slug: string): Promise<JournalEntryFull | null> {
  if (!SLUG.test(slug)) return null;
  const entry = (await loadAll()).find((candidate) => candidate.slug === slug);
  if (!entry) return null;
  const { markdown, draft: _draft, ...meta } = entry;
  return { ...meta, bodyHtml: renderMarkdown(markdown) };
}
