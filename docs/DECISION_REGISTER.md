# Decision Register

| Decision | Confirmed value | Status |
|---|---|---|
| Theme | Hallmark Terminal-inspired | APPROVED |
| Avatar | Glyph portrait of Nilupul | APPROVED |
| Animation | Glyph + facial animation | APPROVED |
| Avatar location | Homepage hero | APPROVED |
| Direct controls | Visible beside portrait | APPROVED |
| Input modes | Push-to-talk + continuous | APPROVED |
| Language | English | APPROVED |
| Accent | Natural Sri Lankan English | APPROVED |
| Voice style | Natural + expressive | APPROVED |
| Persona | Professional version of Nilupul | APPROVED |
| Knowledge | Personal RAG + technical assistant | APPROVED |
| Personal grounding | Strict | APPROVED |
| RAG sources | Categories 1–6 | APPROVED |
| Source visibility | Optional View Sources | APPROVED |
| RAG updates | Semi-automatic with approval | APPROVED |
| Visitor retention | None | APPROVED |
| Infrastructure | Hybrid preferred | APPROVED |
| Monthly budget | LKR 1,000 maximum | APPROVED |
| Concurrency | 1–5 users | APPROVED |
| Availability | Mostly available | APPROVED |
| Hosting | Frontend LIVE on Cloudflare Workers at nilupulpathum.me (F-16); avatar backend as Cloudflare Worker (D-26) | APPROVED |
| TTS | Groq Orpheus for now, Sopro deferred (D-22) | APPROVED |
| STT | Groq Whisper (D-22) | APPROVED |
| LLM | Groq `openai/gpt-oss-120b` + Cloudflare Workers AI fallback (D-03a) | APPROVED |
| Push-to-talk mechanics | Tap-to-toggle with VAD auto-end; press-and-hold secondary; Space / Escape (D-08) | APPROVED |
| Project list | 5 projects with case studies (F-13) | CONFIRMED |
| CV | Hosted PDF, gated (Q-04 option B) | CONFIRMED |
| Contact | Email link | APPROVED |

## Phase 0 decisions (approved 2026-12-06)

| ID | Decision | Value | Status |
|---|---|---|---|
| D-01 | Framework | Next.js App Router, TypeScript | APPROVED |
| D-02 | Hosting | Cloudflare Pages + Oracle Always Free A1 (2 OCPU/12 GB per late-2026 limits), Modal burst | APPROVED |
| D-03 | LLM runtime | Hosted free API endpoint | APPROVED |
| D-03a | LLM provider | Groq `openai/gpt-oss-120b`, ZDR on; Cloudflare Workers AI fallback | APPROVED |
| D-04 | STT | Local faster-whisper | SUPERSEDED BY D-22 |
| D-05 | Embeddings | bge-small-en-v1.5, 384-dim | APPROVED |
| D-06 | Vector store | sqlite-vec + SQLite FTS5 hybrid retrieval | APPROVED |
| D-07 | Transport | WebSocket, HTTP fallback | APPROVED |
| D-08 | Push-to-talk | Tap-to-toggle with VAD auto-end; press-and-hold secondary; Space / Escape | APPROVED |
| D-09 | Conversation memory | Stateless across turns | APPROVED |
| D-10 | Hero sentence | "Computer Science undergraduate in Colombo, building software and writing down what I learn." | APPROVED |
| D-11 | AI disclosure | Agent direction, wording drafted in design.md | APPROVED |
| D-12 | GitHub access | Read-only fine-grained token, server-side, contribution graph via GraphQL, 6h cache | APPROVED |
| D-13 | Portrait use | Full head-and-shoulders crop for glyph rendering | APPROVED |
| D-14 | Voice script | To be supplied before recording | APPROVED |
| D-15 | Project case-study content | Deferred to a later iteration | DEFERRED |
| D-16 | GitHub figures scope | Minimal: repo count, 12-month grid, streak; stale cache with timestamp; builds without a token | APPROVED |
| D-17 | Hosting execution | OpenNext adapter to Cloudflare Workers (Git integration); Oracle A1 baseline now, backend in Phase 2 | DEFERRED |
| D-18 | RAG manifest (P2.2) | Index site-profile.json, public CV, GitHub public info. Project docs excluded until owner verifies each claim; avatar says so when asked | APPROVED |
| D-19 | Avatar panel placement | Hero-integrated: controls + captions dock under the existing hero portrait; one face, no duplicate section | APPROVED |
| D-20 | Interactive terminal | Full set (help/about/work/project/github/journal/now/contact/cv/ask/clear) on own /terminal route; real commands on site data, never a shell, not a fake window | APPROVED |
| D-21 | Render-gate scope | Strict render gates on `/` only; routes verified by status + overflow + screenshot (documented in TEST_ACCEPTANCE.md). Owner approved 2026-12-13 (no veto) | APPROVED |

D-03 supersedes AGENTS.md §6 "Internet access: not allowed" only for the LLM call itself;
all other constraints (no web search, no browsing, no retrieval from the internet) still hold.
D-03 also amends the privacy statement: visitor question text leaves the server to the provider.

## D-22 — Groq speech (approved 2026-12-13)

Option A replaces D-04 and the initial Sopro requirement for this iteration.
Groq whisper-large-v3-turbo transcribes visitor audio. Groq
canopylabs/orpheus-v1-english voices replies with the `austin` preset voice
(owner-selected 2026-12-13 after listening to all six English voices; the code
default remains `troy` when `GROQ_TTS_VOICE` is unset).
Keep Sopro available as a future adapter. No owner recordings are authorized for upload.
Use server-side credentials, in-memory turn processing and captions when speech fails.
Verify Groq retention settings before public use. Free tier only.

## D-23 — Journal authoring (requested 2026-12-13)

Owner-authored Markdown files in content/journal/ with frontmatter
(title/date/description/tags/draft); slug = filename. Published
statically at /journal/<slug> (SSG); `_`-prefixed files, README.md, and
`draft: true` entries never publish. Publishing after hosting = add
file, commit, redeploy — no database or admin panel. Entries must be
owner-supplied/approved and never invent facts. Journal is RAG
category 5 but joins the avatar index only by deliberate reindex after
publication. Zero new dependencies: subset renderer in src/lib/markdown.ts
(HTML-escaped first; http/https/mailto/relative links only).
Amended 2026-12-13 after first Workers deploy: runtime fs reads 500 on
Workers, so entries are exported to content/journal/entries.json
(`npm run journal:export`) and bundled as data; cv.ts likewise drops its
runtime fs probe (PDF presence is a committed-repo fact).

## D-24 — Live project demonstrations discarded (owner, 2026-12-13)

Owner instructed dropping the live-demo item from the remaining plan.
No hosted project demos will be built unless the owner revives this.
Phase 1 GitHub public integration and repository links on case
studies are unaffected.

## D-25 — RAG manifest v2 expansion (owner-approved 2026-12-13)

Supersedes the D-18 source list. Indexed: site profile, public CV,
public GitHub repos, the five published case studies (derived from
src/lib/case-studies.ts via `npm run rag:export` into
content/knowledge-base/case-studies.json — single source of truth is
the site copy), and published journal entries when they exist
(drafts excluded). Personal FAQ still excluded (none supplied).
Update workflow: `rag_index.py --check` diff report → owner approval
→ rebuild. Verified: 46 chunks; retrieval + live-answer tests pass,
including decline probes (no digit-recognizer metrics, no invented
awards/employment) and ArchGuard precision (231 passed, 4 skipped).

## D-26 — Avatar backend as Cloudflare Worker (owner-selected 2026-12-13, Option 3)

Oracle Always Free A1 capacity unavailable in ap-singapore-1 despite
AD/shape retries. Production avatar backend is instead a TypeScript
Worker (`worker/`, name nilupul-avatar) implementing the identical
/talk + /api/answer protocol: Workers AI bge-small-en-v1.5 (same model,
384-dim) + bundled chunks (exported from the Python index) with cosine +
BM25 keyword fusion; Groq chat/STT/TTS unchanged (key as Worker secret,
voice var austin). Served at api.nilupulpathum.me. Python backend remains
for local development and index building. This supersedes the backend
half of D-02/D-17 (Oracle VM + Tunnel); frontend half unchanged.
Verified pre-deploy: wrangler dry-run bundle OK; retrieval parity vs
Python index on 6 questions (top source agrees 6/6). Owner deployment
steps in worker/README.md; prod verification after deploy.
