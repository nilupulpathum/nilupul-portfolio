"""In-memory Groq speech adapters. The playback contract is complete WAV chunks."""
from __future__ import annotations

import io
import os
import wave
from collections.abc import AsyncIterator, Iterator

import httpx

AUDIO_URL = "https://api.groq.com/openai/v1/audio"
STT_MODEL = "whisper-large-v3-turbo"
TTS_MODEL = "canopylabs/orpheus-v1-english"
ORPHEUS_LIMIT = 200
SAMPLE_RATE = 16000


def api_key() -> str:
    key = os.getenv("GROQ_API_KEY", "").strip()
    if not key:
        raise ValueError("Missing Groq key")
    return key


async def transcribe_pcm(pcm: bytes) -> str:
    if not pcm or len(pcm) % 2 or len(pcm) > 60 * SAMPLE_RATE * 2:
        raise ValueError("Expected up to one minute of mono PCM16")
    audio = io.BytesIO()
    with wave.open(audio, "wb") as wav:
        wav.setnchannels(1)
        wav.setsampwidth(2)
        wav.setframerate(SAMPLE_RATE)
        wav.writeframes(pcm)
    async with httpx.AsyncClient(timeout=30) as client:
        response = await client.post(
            f"{AUDIO_URL}/transcriptions",
            headers={"Authorization": f"Bearer {api_key()}"},
            files={"file": ("turn.wav", audio.getvalue(), "audio/wav")},
            data={"model": STT_MODEL, "language": "en"},
        )
        response.raise_for_status()
        text = response.json()["text"]
        if not isinstance(text, str):
            raise ValueError("Invalid transcript")
        return text.strip()


def speech_chunks(text: str) -> Iterator[str]:
    remaining = " ".join(text.split())
    while len(remaining) > ORPHEUS_LIMIT:
        window = remaining[:ORPHEUS_LIMIT + 1]
        boundary = max(window.rfind(mark) for mark in (". ", "! ", "? ")) + 1
        if boundary < ORPHEUS_LIMIT // 2:
            boundary = window.rfind(" ")
        if boundary <= 0:
            boundary = ORPHEUS_LIMIT
        yield remaining[:boundary]
        remaining = remaining[boundary:].lstrip()
    if remaining:
        yield remaining


async def synthesize(text: str) -> AsyncIterator[bytes]:
    """A future Sopro adapter can yield the same WAV format without Orpheus limits."""
    voice = os.getenv("GROQ_TTS_VOICE", "troy")
    async with httpx.AsyncClient(timeout=30) as client:
        for chunk in speech_chunks(text):
            response = await client.post(
                f"{AUDIO_URL}/speech",
                headers={"Authorization": f"Bearer {api_key()}"},
                json={"model": TTS_MODEL, "voice": voice, "input": chunk, "response_format": "wav"},
            )
            response.raise_for_status()
            audio = response.content
            if not audio.startswith(b"RIFF") or audio[8:12] != b"WAVE":
                raise ValueError("Expected WAV audio")
            yield audio
