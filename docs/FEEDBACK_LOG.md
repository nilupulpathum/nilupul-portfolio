# Feedback Log

| ID | Date | Slice | Feedback | Result |
|---|---|---|---|---|
| F-01 | 2026-12-06 | Phase 0 blueprint | Approved with one change: LLM uses a hosted free API endpoint instead of an offline model. Hero sentence A. AI disclosure wording left to the agent. GitHub read-only token. Case studies deferred. Voice script requested. Portrait crop confirmed. | ACCEPTED |
| F-02 | 2026-12-06 | M1.1 + M1.2 — scaffold, glyph pipeline, Stage hero | Portrait tone treatment accepted as built. `puppeteer-core` approved as a dev dependency so Hallmark's render tier runs. Render tier found and fixed one Floor gate (skip link hung 9999px left); now clean at hero and page stage. | ACCEPTED |
| F-03 | 2026-12-06 | M1.2 — glyph portrait behaviour | Portrait called not good enough, with Hallmark Terminal's live hare art as the reference. Renderer rebuilt to match it: text-derived characters, per-level font scale and weight, ragged spark arrival, elliptical heat flare. Hover flare no longer survives the cursor, and its reach tripled. | ACCEPTED |
| F-04 | 2026-12-06 | M1.3 — About, work index, contact band, `/work` and `/journal` | First pass: five sections on the homepage, no nav 404s, page-stage gate clean (the 77 section-count warning is gone). Type scale raised so h2 sits at 49px; CV still unpublished (Q-04). | AWAITING REVIEW |
| F-04.1 | 2026-12-06 | M1.3 revision — heads back down, CV option B | Heads return to 20–24px captions; mass carried by the about statement, index rows and email line instead (waiver 78). CV: option B — gated link in About, live only when `public/cv/nilupul-pathum.pdf` exists. | ACCEPTED |
| F-05 | 2026-12-06 | M1.4 — GitHub figures, privacy amendment | Minimal figures (Q1 A), stale cache with timestamp (Q2 A), token flow as described, privacy text as drafted. Section between work index and About; builds and renders without a token. | ACCEPTED |
| F-06 | 2026-12-06 | M2 — hosting prep (Workers + Oracle baseline) | Prep committed and verified; execution DEFERRED per owner direction: build everything locally first, host after. Runbooks parked in `infra/`. | DEFERRED |
| F-07 | 2026-12-06 | P2.1 — local avatar loop | WS `/talk` + HTTP `/api/answer` live on :8100; STT distil-small.en runs end-to-end; Groq honest without key. Two real bugs found and fixed (raw-bytes transcribe, blocking STT, av19 pin). | ACCEPTED |
| F-08 | 2026-12-06 | P2.2 — RAG index + retrieval | 18 chunks (profile 3, CV 2, GitHub 12, manifest 1); unverified projects, journal, FAQ skipped per D-18. Hybrid vec+FTS5 recall verified live. Live Groq test: study answer grounded; YouthNexus contribution explicitly declined as unverified. | ACCEPTED |
| F-09 | 2026-12-06 | P2.3 — avatar panel, hero-integrated | Tap-to-toggle + VAD auto-end + text fallback + captions + stop + sources + disclosure. Owner field test: STT works, answers given. Voice output + pause/resume wait on owner samples. | ACCEPTED |
| F-10 | 2026-12-06 | P3 — terminal + Now draft | Full command set on /terminal (real site data, never a shell, no fake chrome); /now drafted strictly from evidence for line-by-line correction. Input contrast/height gates fixed. D-21 (gate scope) OPEN for veto. Owner approved 2026-12-13: /terminal accepted, /now approved as drafted (draft notice removed), D-21 approved. | ACCEPTED |
| F-11 | 2026-12-13 | Groq speech (D-22) | Whisper input and Orpheus output, preset Troy for review. Production build and simulated browser tests passed including playback, quota fallback, mic denial and continuous timeout. Live-verified 2026-12-13: owner accepted the Orpheus model terms, then chose `austin` after hearing all six English voices; smoke (LLM + TTS + Whisper) and a browser speaking turn pass with the new voice. Owner microphone field test passed 2026-12-13 (Tap to talk: live speech in, spoken reply out, mouth buzz while speaking). | ACCEPTED |

## F-01 consequences

- AGENTS.md §6 "offline LLM" is superseded by D-03.
- Privacy statement must name the LLM provider and stop claiming that no text leaves the server.
- The "no internet" rule still holds: no web search, no browsing, approved RAG sources only.
- Free-tier limits become a capacity constraint: short answers, server-side proxy, provider fallback.
