# Avatar Worker (production backend)

TypeScript Cloudflare Worker implementing the same protocol as the
Python backend in `../backend/` (which remains the local-dev backend):

- `GET /healthz` — status, chunk count
- `POST /api/answer` — `{question}` → `{answer, sources}` (text only)
- `GET /talk` (WebSocket upgrade) — PCM audio turns and text turns,
  optional spoken replies via Groq Orpheus, ack-gated WAV clips

Retrieval: bundled chunks (`src/chunks.json`, exported from the Python
index by `backend/export_worker_chunks.py`) scored with Workers AI
`bge-small-en-v1.5` cosine + BM25 keyword, fused by reciprocal rank.
LLM/STT/TTS call Groq with the `GROQ_API_KEY` Worker secret.
`GROQ_TTS_VOICE` is set in `wrangler.jsonc` vars (`austin`).

## Refresh the chunk data

After rebuilding the Python index (see `../content/knowledge-base/README.md`):

```powershell
backend/.venv/Scripts/python backend/rag_index.py   # rebuild (after --check + approval)
backend/.venv/Scripts/python backend/export_worker_chunks.py
npm run avatar:deploy
```

## Deploy (owner, one-time setup)

From the repo root:

1. `npx wrangler login` — one-time browser auth to your Cloudflare account
2. `npx wrangler secret put GROQ_API_KEY --config worker/wrangler.jsonc`
   — paste the value from your local `.env.local` at the prompt (never in chat/git)
3. `npm run avatar:deploy`
4. Dashboard → the `nilupul-avatar` Worker → Settings → Domains & Routes →
   Add custom domain **`api.nilupulpathum.me`**

Then set the frontend build variable (frontend Worker → Settings →
Build variables): `NEXT_PUBLIC_AVATAR_BACKEND=https://api.nilupulpathum.me`
and redeploy the frontend (a push or manual redeploy triggers it).

## Local dev

`npm run avatar:dev` runs the Worker locally via Wrangler (the AI
binding resolves against your account; the Groq key comes from
`worker/.dev.vars`, git-ignored — copy it from `.env.local`).
Point the frontend at it with `NEXT_PUBLIC_AVATAR_BACKEND=http://127.0.0.1:8787`
in `.env.local` if you want to test the Worker instead of the Python backend.
