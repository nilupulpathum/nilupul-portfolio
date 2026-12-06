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
English, natural Sri Lankan English accent preferred.

Voice generation:
Sopro TTS.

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
Speech-to-text
    ↓
Conversation orchestration
    ↓
Offline LLM
    ↔
RAG retrieval
    ↓
Response text
    ↓
Sopro TTS
    ↓
Audio stream + captions
    ↓
Animated glyph portrait

STT, LLM and RAG implementation choices remain open.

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

## Technical decisions awaiting proposal/approval

- STT model.
- LLM model.
- RAG embedding model.
- Vector database/storage.
- Streaming protocol.
- Avatar facial animation technique.
- Production hosting.
- Error and fallback behaviour.

Do not select these silently.
