# This Portfolio (nilupulpathum.me)

Repository: https://github.com/nilupulpathum/nilupul-portfolio
(public, connected to Cloudflare Workers builds).
Domain: nilupulpathum.me (owned; frontend live, see Status).

Status: Draft — facts from the workspace itself, verified
during the build (2026-12-13).

## What it is

Nilupul Pathum's personal portfolio: a Hallmark
Terminal-inspired site (near-black background with green
undertones, phosphor-green accent, Martian Mono, square
surfaces, thin dividers) whose centrepiece is a
glyph-rendered portrait of Nilupul printed from his own
photograph — and a talking version of that portrait.

## How it was built

Through an ask-first, phase-gated process directed and
approved by the owner at every milestone (blueprint →
foundation → avatar/RAG → terminal), implemented with an AI
coding agent under those approvals. Personal facts on the
site are restricted to owner-approved sources; nothing is
invented.

## Personal contribution

The site is the owner's own project: he set the requirements,
approved the design system and every phase gate, supplied the
portrait and CV, chose the avatar's voice (Austin, after
listening to all six English Orpheus voices), and field-tested
the microphone loop. Implementation was produced by the agent
under that direction.

## Architecture highlights

- Frontend: Next.js (App Router, TypeScript), static-ish
  pages plus a WebSocket client for the avatar.
- Glyph portrait: a generated tone grid rendered on canvas
  with an arrival "spark" animation, cursor-heat buzz on
  hover, stepped characters from the site's own text, and a
  mouth-region heat buzz driven by live speech energy while
  the avatar talks.
- Avatar backend: Python/FastAPI on :8100 — WebSocket `/talk`
  and HTTP `/api/answer`; keys stay server-side.
- RAG: local bge-small-en-v1.5 embeddings with sqlite-vec +
  FTS5 hybrid retrieval over owner-approved sources only
  (site profile, CV, public GitHub info), strict personal
  grounding, optional "View sources"; semi-automatic updates
  with owner approval.
- Speech: Groq Whisper (STT), Groq `gpt-oss-120b` (answers),
  Groq Orpheus English preset `austin` (TTS); captions always
  shown, pause/resume/stop, push-to-talk and continuous modes
  with a silent 30-second inactivity timeout.
- GitHub: public profile figures via API (repo count,
  12-month contribution grid, streak) with stale-cache
  fallback; builds and renders without a token.
- Interactive terminal at `/terminal`: real site data through
  a safe command set — never an OS shell, no fake window.
- Privacy: no persistent visitor audio, transcripts, or
  conversation history; microphone only after explicit action.

## Current status (2026-12-13)

- Phases 1–3 built locally and owner-accepted (foundation,
  avatar/RAG loop, terminal + Now page).
- Project case-study pages being added from owner-verified
  drafts (this entry included).
- Frontend deployed on Cloudflare Workers (OpenNext,
  Git-connected) at nilupulpathum.me. Avatar backend
  production hosting (Oracle Always Free VM behind a
  Cloudflare Tunnel, runbooks in `infra/`) is the remaining
  deployment step. Recurring cost so far: LKR 0.

## Evidence

- Typecheck clean; backend smoke passes live (health,
  grounded LLM answer, TTS clips, Whisper transcript).
- Owner field tests completed: microphone in/out, voice
  selection across all six Orpheus voices, mouth-buzz check.

## Stack

Next.js · TypeScript · Python · FastAPI · SQLite (sqlite-vec
+ FTS5) · Groq APIs · GitHub API · Hallmark Terminal design
system
