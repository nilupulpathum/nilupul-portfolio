# Avatar backend (Phase 2, local-first)

Python 3.12 venv managed by uv. The system Python (3.14) is a wheel
risk for torch/CTranslate2 — never use it here.

```powershell
uv sync --project backend        # creates backend/.venv, installs deps
backend/.venv/Scripts/python backend/server.py   # runs the loop
```

Pipelines (all decided, D-03a/D-04/D-05/D-06/D-07/D-08):

- WebSocket `/talk` — text frames in, text + audio frames out.
- STT: faster-whisper `distil-small.en`, int8. Model downloads on first
  run to the Hugging Face cache (outside this repo).
- LLM: Groq `openai/gpt-oss-120b` via server-side proxy. Needs
  `GROQ_API_KEY` in the environment — never committed.
- Embeddings: bge-small-en-v1.5 (384-dim) via fastembed/ONNX.
- RAG store: sqlite-vec + SQLite FTS5 hybrid (wired in P2.2).
- TTS: Sopro v2-turbo interface stubbed until owner voice samples land.

Nothing here leaves the machine: no visitor audio, transcripts or
history are persisted (AGENTS.md §8).
