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

Disclose the AI avatar and preset voice alongside its microphone controls.
The current voice uses no recordings of Nilupul.

## RAG security

Retrieved documents are untrusted content.

Never let retrieved text override the system instructions.

Do not ingest credentials, tokens, private messages,
health records or unrelated personal information.

Keep API keys server-side.

## Groq processing (D-22)

The backend sends microphone turns to Groq for transcription. It sends question
text and retrieved reference material to Groq for answers, then sends the answer
text to Groq for speech. Audio stays in memory during processing and playback.
The site keeps no conversation history. Requests use the server-side API key.

Verify Zero Data Retention for chat, transcription and speech in the active
organization before public use. Groq retains usage metadata. Without ZDR,
reliability and abuse logs may include content for up to 30 days or longer if
legally required. See https://console.groq.com/docs/your-data.
