# Engineering Journal — authoring guide

Entries are Markdown files in this folder. The site is
statically generated, so publishing an entry means: add the
file, commit it, and redeploy/rebuild. Nothing is published
from anywhere else, and unpublished drafts never reach the
built site.

## Add an entry

1. Copy `_template.md` to a new file named `<slug>.md`
   (lowercase letters, digits, hyphens — e.g. `my-first-entry.md`).
   The slug becomes the URL: `/journal/<slug>`.
2. Fill in the frontmatter:

   | Field | Required | Notes |
   |---|---|---|
   | `title` | yes | Page heading — no `#` needed in the body |
   | `date` | yes | `YYYY-MM-DD` |
   | `description` | yes | Index listing + search snippet, 1–2 sentences |
   | `tags` | no | Comma-separated, shown under the entry |
   | `draft` | no | `true` keeps the entry unpublished |

3. Write the entry below the frontmatter. Supported Markdown:
   `##`/`###` headings, paragraphs, `-` and numbered lists,
   ``` fenced code blocks, `> blockquotes`, `---` rules, and
   inline `code`, **bold**, *italic*, and `[links](url)`
   (http/https/mailto/relative URLs only; raw HTML is escaped).
4. Review honestly: entries must be supplied or reviewed and
   approved by Nilupul before publication, and must never
   invent experiences, achievements, or metrics.
5. Publish: set `draft: true` to `false` (or remove the line),
   run `npm run journal:export` (regenerates `entries.json` —
   Workers has no filesystem, so entries ship as bundled data),
   commit the `.md` **and** `entries.json` together, then
   push/redeploy. To unpublish, set it back to `true`,
   re-export, commit — or prefix the filename with `_`.

## Rules the build enforces

- Files starting with `_` (like `_template.md`) and this
  README are never published.
- `draft: true` entries are excluded from the index, entry
  pages, and static generation (their URLs return 404).
- A published entry missing title/date/description, a bad
  date format, or a non-slug filename fails the build with a
  message naming the file — fix the frontmatter and rebuild.

## After hosting

Adding an entry after deployment is the same flow: new file
→ commit → redeploy. No database, no admin panel, no runtime
writes. (OpenNext/Cloudflare Workers builds the static pages
at deploy time.) Journal entries are RAG category 5 in
`docs/RAG_POLICY.md`: once entries are published and approved
for the avatar, rebuild the RAG index deliberately — they are
not indexed automatically.
