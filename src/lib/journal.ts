/**
 * Journal entries are owner-authored Markdown files in content/journal/.
 * They are exported to content/journal/entries.json by
 * `npm run journal:export` (scripts/export-journal.mjs) and bundled as
 * data — Workers has no filesystem at runtime. Publishing = add/edit the
 * .md file, re-run the exporter, commit, redeploy. Drafts and _-files
 * never reach the export. See content/journal/README.md.
 */
import raw from "../../content/journal/entries.json";
import { renderMarkdown } from "./markdown";

export type JournalEntry = {
  slug: string;
  title: string;
  date: string;
  description: string;
  tags: string[];
};

export type JournalEntryFull = JournalEntry & { bodyHtml: string };

type StoredEntry = JournalEntry & { markdown: string };

const entries = (raw as { entries?: StoredEntry[] }).entries ?? [];

export function getJournalEntries(): JournalEntry[] {
  return entries.map(({ markdown: _markdown, ...entry }) => entry);
}

export function getJournalEntry(slug: string): JournalEntryFull | null {
  const entry = entries.find((candidate) => candidate.slug === slug);
  if (!entry) return null;
  const { markdown, ...meta } = entry;
  return { ...meta, bodyHtml: renderMarkdown(markdown) };
}
