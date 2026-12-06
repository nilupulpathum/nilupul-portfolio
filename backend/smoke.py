"""Smoke test for the local loop. The server must already be running:
backend/.venv/Scripts/python backend/server.py
"""
import json
import urllib.request

BASE = "http://127.0.0.1:8100"

with urllib.request.urlopen(f"{BASE}/healthz") as res:
    health = json.load(res)
print("health:", health)
assert health["ok"] is True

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
    import asyncio

    from websockets.asyncio.client import connect

    async with connect("ws://127.0.0.1:8100/talk") as socket:
        hello = json.loads(await socket.recv())
        assert hello.get("type") == "ready", hello
        await socket.send(json.dumps({"type": "text", "text": "What do you study?"}))
        reply = json.loads(await socket.recv())
        assert reply.get("type") == "answer" and reply.get("text"), reply
        print("ws text:", reply["text"][:80])
        # One second of 16-bit mono silence at 16 kHz: proves the STT
        # model loads and runs (empty transcript expected).
        await socket.send(b"\x00" * 32000)
        transcript = json.loads(await asyncio.wait_for(socket.recv(), timeout=300))
        assert transcript.get("type") == "transcript", transcript
        print("ws transcript:", repr(transcript.get("text")))


import asyncio

asyncio.run(ws_roundtrip())
print("smoke: ok")
