# Talking Avatar Architecture

## User experience

Avatar name:
Nilupul

Homepage placement:
Prominent portrait in the hero.

Visual:
Glyph-rendered portrait of Nilupul.

Animation:
Glyph movement + animated facial/mouth movement.

Conversation:
Push-to-talk and continuous modes.

Voice:
English preset for now. Accent matching belongs to future Sopro evaluation.

Voice generation:
Groq Orpheus English preset (D-22). Sopro is deferred.

Response:
Automatic spoken output + visible captions.

Playback:
Pause, resume, stop.

Turn-taking:
Do not accept a new question while Nilupul is speaking.

Continuous mode:
30-second timeout after TTS response finishes.
Reset after the next assistant response.
End silently, no countdown.

Text:
Available as fallback when voice is unavailable.

Greeting:
"Hey! I'm Nilupul. Ask me about my projects,
experience, or anything technical."

Visible AI disclosure required.

## Logical pipeline

Visitor microphone
    ↓
Groq Whisper Large V3 Turbo
    ↓
Conversation orchestration
    ↓
Groq GPT-OSS 120B
    ↔
RAG retrieval
    ↓
Response text
    ↓
Groq Orpheus English
    ↓
Audio stream + captions
    ↓
Animated glyph portrait

Local retrieval supplies approved excerpts. See D-18 and D-22.

## Personal knowledge

Strict personal fact grounding.

The avatar must never invent:
- Employment.
- Qualifications.
- Awards.
- Project metrics.
- Personal experiences.
- Project contributions.

## General technical knowledge

The LLM may answer programming and technology questions
using its available pretrained knowledge.

No internet search is permitted.

## Playback

Send captions before WAV clips. The browser schedules decoded clips in order,
drives the portrait mouth from audio levels and respects reduced motion.
Pause suspends playback. Stop cancels the turn. Continuous listening resumes
after the last clip ends. Speech failures leave the reply readable.
