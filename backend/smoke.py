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
print("smoke: ok")
