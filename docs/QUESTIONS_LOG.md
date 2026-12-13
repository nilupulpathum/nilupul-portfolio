# Questions Log

States: OPEN · ANSWERED · PROPOSED · APPROVED · IMPLEMENTED · ACCEPTED · REJECTED · DEFERRED.
ANSWERED does not mean APPROVED.

| ID | Question | Status | Answer | Date |
|---|---|---|---|---|
| Q-01 | Which free LLM API provider? | ANSWERED | Groq `openai/gpt-oss-120b` with ZDR; Cloudflare Workers AI fallback (D-03/D-03a) | 2026-12-06 |
| Q-02 | Start M1 scaffold and hero? | ANSWERED | Yes — M1.1, M1.2, M1.3 delivered | 2026-12-06 |
| Q-03 | Case-study content verification | DEFERRED | Later iteration (D-15) | 2026-12-06 |
| Q-04 | How should the CV be surfaced? | ANSWERED | Option B selected 2026-12-06: host `public/cv/nilupul-pathum.pdf`, linked from About only when the file exists (`src/lib/cv.ts`); nothing published until the owner supplies the PDF | 2026-12-06 |
| Q-05 | Speech provider for this iteration | APPROVED | Option A, Groq STT and TTS with a future Sopro option (D-22) | 2026-12-13 |

## Q-01 options

| Provider | Free allowance | Model | Data terms |
|---|---|---|---|
| Groq | 30 RPM, 1K RPD, 8K TPM, 200K TPD | gpt-oss-120b, qwen3.8-27b | ZDR can be enabled; otherwise up to 30-day abuse logs |
| Cloudflare Workers AI | 10,000 neurons/day | gpt-oss-120b, llama-3.3-70b, gemma-3-12b | Same vendor as hosting; no extra provider |
| Google Gemini | Free tier, limits per model | Gemini flash class | Free-tier data-use terms need verification |
| OpenRouter | Free models, daily capped | varies | Routing to third parties; unstable |

## Q-04 options

| Option | What ships | Trade-off |
|---|---|---|
| A. On-request line | One meta line in About: "CV on request", linked to the mailto | No file to host, no claim, but a recruiter has to email to get one |
| B. Hosted PDF | `public/cv/nilupul-pathum.pdf` linked from About and the footer | Fastest for a recruiter, but the file is permanent and public the moment it deploys |
| C. Omit until asked | Nothing on the site yet | Cleanest, but Phase 1 lists a CV placeholder as a requirement |

Recommendation: B when you have a current PDF, with the link in About only. A is the fallback if the PDF is not ready; it states a service you have not promised yet.

