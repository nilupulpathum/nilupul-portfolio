# Nilupul Pathum — Portfolio (`nilupulpathum.me`)

Hallmark Terminal-inspired personal portfolio for Nilupul Pathum, built with Next.js (App Router, TypeScript) and deployed on Cloudflare Workers.

## Architecture

- **Frontend (`src/`):** Next.js 15 + React 19 + TypeScript, deployed to Cloudflare Workers via `@opennextjs/cloudflare` (`nilupulpathum.me`, F-16).
  - Homepage (`/`): Stage hero with canvas glyph portrait + docked talking avatar controls, 5-project work index, live GitHub contribution figures (GraphQL, 6h cache), About section with technology tags and CV PDF link, and Contact band.
  - Routes: `/work`, `/work/[slug]` (5 case studies), `/journal`, `/journal/[slug]` (SSG from `content/journal/entries.json`), `/terminal` (safe command interface on site data), `/now`.
- **Production Avatar Backend (`worker/`):** TypeScript Cloudflare Worker (`nilupul-avatar`, D-26) implementing `GET /healthz`, `POST /api/answer`, and `WS /talk`. Uses Workers AI `bge-small-en-v1.5` + BM25 RRF retrieval over bundled chunks (`worker/src/chunks.json`), Groq `openai/gpt-oss-120b` (with Cloudflare Workers AI fallback, D-03a), Groq Whisper STT, and Groq Orpheus English TTS (`austin`, D-22; Sopro deferred).
- **Local Dev Avatar Backend (`backend/`):** Python 3.12 + FastAPI + `sqlite-vec`/FTS5 hybrid RAG loop and index builder (`backend/rag_index.py`, `backend/export_worker_chunks.py`).

## Development & Verification

```powershell
# Frontend dev server (http://127.0.0.1:3000)
npm run dev

# Start both frontend and local Python avatar backend (Windows)
.\start-backend.bat

# Run local Cloudflare Worker avatar backend (http://127.0.0.1:8787)
npm run avatar:dev

# Offline automated tests (zero Groq quota)
npm test
backend/.venv/Scripts/python -m unittest discover -s backend -p "test_*.py" -v

# Typecheck, build, and design linter
npm run typecheck
npm run build
npm run sloplint
```

## Governance

All product, content, and deployment decisions follow the owner-approved workflow in [AGENTS.md](AGENTS.md), tracked in [docs/DECISION_REGISTER.md](docs/DECISION_REGISTER.md) and [docs/FEEDBACK_LOG.md](docs/FEEDBACK_LOG.md).
