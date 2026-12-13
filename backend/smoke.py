"""Smoke test for the local loop. The server must already be running:
backend/.venv/Scripts/python backend/server.py
"""
import asyncio
import io
import json
import sys
import urllib.request
import wave

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

BASE = "http://127.0.0.1:8100"

with urllib.request.urlopen(f"{BASE}/healthz") as res:
    health = json.load(res)
print("health:", health)
assert health["ok"] is True
assert health["groq_key"], "Set GROQ_API_KEY in the backend environment"

req = urllib.request.Request(
    f"{BASE}/api/answer",
    data=json.dumps({"question": "What do you study?"}).encode(),
    headers={"Content-Type": "application/json"},
)
with urllib.request.urlopen(req) as res:
    body = json.load(res)
print("answer:", body)
assert "answer" in body
assert isinstance(body["answer"], str) and body["answer"]


async def ws_roundtrip() -> None:

    from websockets.asyncio.client import connect

    async with connect("ws://127.0.0.1:8100/talk") as socket:
        hello = json.loads(await socket.recv())
        assert hello.get("type") == "ready", hello
        await socket.send(json.dumps({"type": "text", "text": "What do you study?", "speak": True}))
        reply = json.loads(await socket.recv())
        assert reply.get("type") == "answer" and reply.get("text"), reply
        print("ws text:", reply["text"][:80])
        clips = 0
        while True:
            frame = await asyncio.wait_for(socket.recv(), timeout=60)
            if isinstance(frame, str):
                assert json.loads(frame)["type"] == "done", frame
                break
            with wave.open(io.BytesIO(frame), "rb") as wav:
                assert wav.getnframes() > 0
            clips += 1
            await socket.send(json.dumps({"type": "next"}))
        assert clips > 0
        print("ws speech clips:", clips)
        # Synthetic silence exercises the transcription endpoint without visitor audio.
        await socket.send(b"\x00" * 32000)
        transcript = json.loads(await asyncio.wait_for(socket.recv(), timeout=300))
        assert transcript.get("type") == "transcript", transcript
        print("ws transcript:", repr(transcript.get("text")))


asyncio.run(ws_roundtrip())
print("smoke: ok")
