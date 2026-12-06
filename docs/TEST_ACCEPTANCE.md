# Quality and Acceptance Requirements

## Gate scope (D-21)

Strict `sloplint --render` gates run on `/` — the composed marketing
page the design system describes. Route pages (`/work`, `/journal`,
`/terminal`, `/now`) are verified by HTTP 200, zero horizontal
overflow at desktop and mobile widths, and screenshot review. Their
compact heads trip homepage-composition rules (thin first screen) by
design; filling a route head to a full screen would be worse design,
and waivers cannot be scoped per URL. Fixing genuine route findings
(input contrast, control heights) still applies — see F-10.

Test:
- Responsive design.
- Mobile layout.
- Keyboard navigation.
- Visible focus states.
- Reduced-motion mode.
- Semantic HTML.
- Broken links.
- GitHub API failure states.
- Project detail content.
- CV placeholder behaviour.
- Contact mailto.
- Microphone permission denial.
- Silence and noise.
- STT failures.
- LLM failures.
- RAG unsupported personal questions.
- Prompt injection attempts.
- Sopro audio playback.
- Pause/resume/stop.
- Continuous timeout logic.
- No persistent visitor audio/transcripts.
- Actual latency and cost.

Never claim a test passed unless it was run.

User must approve every phase.
