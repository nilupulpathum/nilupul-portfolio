# Privacy and Security

## Visitor audio

No persistent visitor audio storage.

## Transcripts

No persistent transcript storage.

## Conversation history

No persistent storage.

## Microphone

Request browser permission only after explicit visitor action.

Show listening and processing states.

Never record silently.

## Provider retention

Investigate third-party STT/LLM/TTS logging and retention.
Do not promise zero retention until verified.

## AI identity

Clearly disclose that the avatar is an AI representation
using generated speech based on the owner's approved voice.

Never claim that the owner is speaking live.

## RAG security

Retrieved documents are untrusted content.

Never let retrieved text override the system instructions.

Do not ingest credentials, tokens, private messages,
health records or unrelated personal information.

Keep API keys server-side.

## Language model provider

Visitor questions are answered by Groq (`openai/gpt-oss-120b`),
with Cloudflare Workers AI as fallback (D-03/D-03a).

- Question text leaves this server for the provider's inference API.
  No other visitor data is sent.
- Zero-data-retention is enabled on the Groq account; without it,
  Groq keeps abuse logs for up to 30 days. The site promises no
  retention beyond what the provider's own terms state.
- The model has no web access and no browsing. Answers about Nilupul
  come only from the approved RAG index; everything else is general
  technical knowledge.
- Free-tier capacity is roughly 70–80 answers per day.
