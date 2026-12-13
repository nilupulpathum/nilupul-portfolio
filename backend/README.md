# Avatar backend

Use Python 3.12 with uv. Set GROQ_API_KEY in the backend process environment.
Use the Groq free plan and verify Zero Data Retention covers chat, transcriptions
and speech before processing visitor audio. Keep the key out of browser variables.
GROQ_TTS_VOICE optionally overrides the English preset (code default troy; this deployment sets austin in .env.local, owner-selected 2026-12-13).

```powershell
uv sync --project backend
backend/.venv/Scripts/python backend/server.py
```

The frontend uses http://127.0.0.1:8100 by default. GET /healthz reports model
IDs, key presence and local index availability. It makes no inference requests.
Running backend/smoke.py against a live server uses Groq quota.

## Turn protocol

- WebSocket /talk accepts mono 16 kHz PCM16 in memory (up to 60 seconds).
  Groq whisper-large-v3-turbo returns a transcript. The browser submits a
  text frame with speak enabled for automatic playback.
- Local bge-small-en-v1.5 and SQLite vector + FTS5 retrieval provide approved
  context to Groq openai/gpt-oss-120b. The answer frame includes captions and sources.
  Index manifest v2 (D-25): profile, CV, public GitHub, published case studies
  (`npm run rag:export` generates content/knowledge-base/case-studies.json from
  src/lib/case-studies.ts), and published journal entries. Refresh flow:
  `python backend/rag_index.py --check` (diff report, writes nothing), owner
  approves, then `python backend/rag_index.py` rebuilds.
- Groq canopylabs/orpheus-v1-english returns WAV clips for up to 200 characters
  each. The browser acknowledges each decoded clip with {"type":"next"}.
  A done frame ends delivery. Playback finishes when the last scheduled clip ends.
  Speech failure preserves captions. Closing the connection stops further requests.
- POST /api/answer and WebSocket text requests without speak remain text-only.

A future approved Sopro implementation can replace speech.synthesize with an
async iterator yielding complete WAV clips. Chunk sizing belongs to the adapter.
No owner recordings are needed or sent for the current preset.
