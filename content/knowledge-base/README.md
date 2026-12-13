# Approved RAG Sources

Only ingest the six categories approved in
docs/RAG_POLICY.md.

Before ingestion, produce a source manifest.
Do not include private material without approval.
Do not store credentials or secrets.

## Current manifest — v2 (owner-approved expansion 2026-12-13, D-25)

- `content/profile/site-profile.json` (profile)
- `public/cv/nilupul-pathum.pdf` (CV)
- Public GitHub repos via API (github category)
- `content/knowledge-base/case-studies.json` (project category) —
  GENERATED from `src/lib/case-studies.ts` by
  `npm run rag:export`; edit the TS source, then re-export.
  Only publishes already-public case-study copy.
- `content/journal/*.md` PUBLISHED entries only (journal
  category; drafts and `_` files excluded). Zero today —
  no entries published yet.

Personal FAQ: none supplied yet, nothing indexed for it.

## Update workflow (semi-automatic, per AGENTS.md §7)

1. `npm run rag:export` if case-study copy changed.
2. `backend/.venv/Scripts/python backend/rag_index.py --check`
   — prints added/removed chunks, writes nothing.
3. Owner reviews the report and approves.
4. `backend/.venv/Scripts/python backend/rag_index.py`
   rebuilds the index (46 chunks at v2 build: profile 3,
   cv 2, github 14, project 26, meta 1).

Never rebuild silently.
