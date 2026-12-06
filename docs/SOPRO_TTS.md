# Sopro TTS — Approved Technology

The user has explicitly approved Sopro TTS.

Official repository:
https://github.com/samuel-vitorino/sopro

Current preferred model:
samuel-vitorino/sopro-v2-turbo

Model card:
https://huggingface.co/samuel-vitorino/sopro-v2-turbo

Python package:
sopro

Install using the current upstream instructions:
pip install -U sopro

Current V2 model artifacts require a compatible recent
Sopro package (upstream currently documents >= 2.2.0).
Verify compatibility before installation.

Example:

from sopro import SoproTTS

tts = SoproTTS.from_pretrained(
    "samuel-vitorino/sopro-v2-turbo",
    device="cpu"
)

Reference audio is documented as 5–20 seconds.

The selected model is approximately 120M parameters
and supports English.

It supports streaming synthesis.

The user's desired voice:
- Natural Sri Lankan English accent.
- Expressive delivery.
- Clear articulation.
- Natural rhythm and pauses.
- Professional but friendly.

Important:
The model does not guarantee Sri Lankan accent reproduction.
The agent must create a local evaluation harness and test
the voice using the owner's newly recorded samples.

Do not claim that voice cloning quality is acceptable
until the user has listened to and approved samples.

Do not send the voice recording to hosted services without
separate explicit approval.

The exact audio recording specifications must be checked
against the current upstream documentation.

The Sopro implementation must be isolated behind a
backend service. Never expose model secrets or paths
through browser code.
