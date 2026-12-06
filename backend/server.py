"""Local avatar loop (Phase 2, P2.1 skeleton).

Transport: WebSocket /talk (D-07). STT: faster-whisper distil-small.en
int8 (D-04). LLM: Groq gpt-oss-120b via server-side proxy (D-03a).
RAG (D-05/D-06) and Sopro TTS arrive in later slices; their seams are
stubbed here so the loop shape is reviewable now.

Run: backend/.venv/Scripts/python backend/server.py
"""
from __future__ import annotations

import asyncio
import json
import os
from typing import Any

import httpx
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.responses import JSONResponse

STT_MODEL = "distil-small.en"
GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"
GROQ_MODEL = "openai/gpt-oss-120b"

app = FastAPI(title="nilupul-avatar-loop")
_state: dict[str, Any] = {"stt": None}


def get_stt():
    """Lazy-load so /healthz answers without pulling the model."""
    if _state["stt"] is None:
        from faster_whisper import WhisperModel

        _state["stt"] = WhisperModel(STT_MODEL, device="cpu", compute_type="int8")
    return _state["stt"]


async def groq_answer(question: str, context: list[str]) -> str:
    """Server-side Groq call. Visitor question text leaves the machine
    for the provider (D-03a, PRIVACY_SECURITY.md); nothing else does."""
    key = os.environ.get("GROQ_API_KEY")
    if not key:
        return "GROQ_API_KEY is not set in this environment."
    system = (
        "You are Nilupul, a professional AI representation of Nilupul Pathum. "
        "Answer from the provided context about him; say so when the context "
        "does not cover the question. If the context does not state your "
        "personal contribution to a project, say explicitly that the "
        "contribution is not verified — never infer or invent it. "
        "Never pretend to be the real Nilupul."
    )
    messages = [{"role": "system", "content": system}]
    if context:
        messages.append({"role": "system", "content": "Context:\n" + "\n".join(context)})
    messages.append({"role": "user", "content": question})
    async with httpx.AsyncClient(timeout=30.0) as client:
        res = await client.post(
            GROQ_URL,
            headers={"Authorization": f"Bearer {key}"},
            json={"model": GROQ_MODEL, "messages": messages, "max_tokens": 512},
        )
        res.raise_for_status()
        return res.json()["choices"][0]["message"]["content"].strip()


def rag_hits(question: str) -> list[dict[str, str]]:
    """Direct RAG hits (lazy import keeps loop startup light)."""
    from rag import retrieve as rag_retrieve

    return rag_retrieve(question)


def context_of(hits: list[dict[str, str]]) -> list[str]:
    return [f"[{hit['source']}] {hit['text']}" for hit in hits]


def sources_of(hits: list[dict[str, str]]) -> list[str]:
    seen: list[str] = []
    for hit in hits:
        if hit["source"] not in seen:
            seen.append(hit["source"])
    return seen


def transcribe_pcm(pcm: bytes, sample_rate: int = 16000) -> str:
    """Wrap raw 16-bit mono PCM in a WAV container (what the WS contract
    specifies) and transcribe it from a temp file."""
    import tempfile
    import wave

    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
        path = tmp.name
    try:
        with wave.open(path, "wb") as wav:
            wav.setnchannels(1)
            wav.setsampwidth(2)
            wav.setframerate(sample_rate)
            wav.writeframes(pcm)
        segments, _ = get_stt().transcribe(path)
        return "".join(s.text for s in segments).strip()
    finally:
        try:
            os.remove(path)
        except OSError:
            pass


@app.get("/healthz")
async def healthz() -> dict[str, Any]:
    from pathlib import Path

    index = Path(__file__).resolve().parent / "data" / "rag.sqlite"
    return {
        "ok": True,
        "stt_loaded": _state["stt"] is not None,
        "groq_key": bool(os.environ.get("GROQ_API_KEY")),
        "rag": index.exists(),
        "tts": False,
    }


@app.post("/api/answer")
async def answer(payload: dict[str, Any]) -> JSONResponse:
    question = str(payload.get("question", "")).strip()
    if not question:
        return JSONResponse({"error": "empty question"}, status_code=400)
    try:
        hits = await asyncio.to_thread(rag_hits, question)
    except Exception:
        hits = []
    try:
        reply = await groq_answer(question, context_of(hits))
    except httpx.HTTPError as exc:
        return JSONResponse({"error": f"groq failed: {exc}"}, status_code=502)
    return JSONResponse({"answer": reply, "sources": sources_of(hits)})


@app.websocket("/talk")
async def talk(socket: WebSocket) -> None:
    """Text frames carry JSON {type: text, text}; binary frames carry
    16kHz mono PCM to transcribe. Replies are JSON {type, ...}."""
    await socket.accept()
    await socket.send_text(json.dumps({"type": "ready"}))
    try:
        while True:
            message = await socket.receive()
            if "text" in message and message["text"] is not None:
                try:
                    frame = json.loads(message["text"])
                except json.JSONDecodeError:
                    await socket.send_text(json.dumps({"type": "error", "error": "bad frame"}))
                    continue
                if frame.get("type") != "text" or not str(frame.get("text", "")).strip():
                    await socket.send_text(json.dumps({"type": "error", "error": "bad frame"}))
                    continue
                question = str(frame["text"]).strip()
                try:
                    hits = await asyncio.to_thread(rag_hits, question)
                except Exception:
                    hits = []
                try:
                    reply = await groq_answer(question, context_of(hits))
                except httpx.HTTPError as exc:
                    reply = f"groq failed: {exc}"
                await socket.send_text(
                    json.dumps({"type": "answer", "text": reply, "sources": sources_of(hits)})
                )
            elif "bytes" in message and message["bytes"] is not None:
                # STT is CPU-bound and blocking: keep it off the event loop
                # so keepalive pings are always answered.
                try:
                    transcript = await asyncio.to_thread(transcribe_pcm, message["bytes"])
                except Exception as exc:  # model missing, bad audio, etc.
                    await socket.send_text(json.dumps({"type": "error", "error": f"stt failed: {exc}"}))
                    continue
                await socket.send_text(json.dumps({"type": "transcript", "text": transcript}))
    except WebSocketDisconnect:
        return


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="127.0.0.1", port=8100, log_level="info")
