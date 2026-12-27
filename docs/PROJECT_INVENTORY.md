# Initial Project Inventory

The project catalogue must remain expandable.

## 1. YouthNexus

Repository:
https://github.com/nilupulpathum/YouthNexus

Verified repository README:
Web-based centralized management platform for Sri Lanka's
Youth Clubs under the NYSC.

Repository technologies stated:
- Vanilla PHP
- MySQL
- Bootstrap 5

Repository documentation includes a club-health calculation:
- Events: 40%
- Finances: 30%
- Attendance: 30%

Source:
https://github.com/nilupulpathum/YouthNexus/blob/main/docs/CLUB_HEALTH_SCORING.md

Contribution and status confirmed by owner 2026-12-13:
second-year group project (team of four); Nilupul's part is
the Club level (lowest administrative level), including
members' digital social CV for volunteering records.
Frontend finished, backend almost done, testing under way.
See content/projects/YOUTHNEXUS.md.

## 2. Handwritten Digit Recognizer

Repository:
https://github.com/nilupulpathum/handwritten-digit-recognizer

Inspected source:
- Python
- TensorFlow / Keras
- Gradio
- MNIST dataset
- CNN classification model
- Sketchpad interface
- Ten-class output

Files inspected:
app.py
model_training.py
requirements.txt

Owner-verified 2026-12-13: personal passion project built
while learning ML basics independently; finished. Owner
decision: publish no accuracy or performance metrics.

Technical review note:
The inspected training script appears to divide X_test
by 255 twice. Unverified by owner; relevant only if the
case study discusses evaluation.

## 3. ArchGuard

Project:
ArchGuard

Owner-corrected against the repo itself, 2026-12-13:
deterministic architecture enforcement tool for Python
(also TypeScript/JavaScript); stdlib-only CLI plus portable
agentic skill (MCP server + SKILL.md + installer for
Claude Code/OpenCode). Solo, single-author project.
Public repo tagged v0.3.0 ("Agentic skill v1"); stages
S0–S8 implemented and green. ARCH-001/ARCH-002 enforced;
SEC-001/SOLID-001/CLEAN-001/MID-001 declared but skipped
(never claim as working). The stale "41/41 tests" figure
must not be published; publishable evidence (independently
re-verified against the v0.3.0 tag 2026-12-13): 235 unit
tests run green (231 passed, 4 skipped), 9-fixture eval
harness with zero failures, clean self-hosted check
(PASS, exit 0, 2 evaluated / 4 skipped). See
content/projects/ARCHGUARD.md.

## 4. ComfyUI-DLSS5-Neural

Repository:
https://github.com/nilupulpathum/comfyui-dlss5-neural

Owner-supplied 2026-12-13: DLSS 5 Neural Rendering nodes for
ComfyUI. The closed-runtime pipeline (D3D12 worker + ReShade
carrier + NGX feature-18 path) was reverse-engineered from a
standalone Gradio app and rebuilt as frames-only custom
nodes (DLSS5 Neural Image / DLSS5 Neural Video) with a
ComfyUI-native dlss5_core package, DIS optical-flow motion
guides, scene-change resets, single-GPU lock, cancel
support, and signed feature-18 evidence verification.
Owner-reported live verification on RTX 4060 Laptop
(128px DLAA, correct dims, feature-18 evidence confirmed);
not independently re-run. Proprietary runtime binaries are
user-supplied and never redistributed; upstream core MIT.
See content/projects/COMFYUI_DLSS5_NEURAL.md.

## 5. This Portfolio (nilupulpathum.me)

Public repo github.com/nilupulpathum/nilupul-portfolio;
frontend live at nilupulpathum.me (Cloudflare Workers, F-16),
production avatar backend ported to a Cloudflare Worker
(`worker/`, `nilupul-avatar` at `api.nilupulpathum.me`, D-26;
Python/FastAPI backend retained for local dev and index building).
Hallmark Terminal-inspired
Next.js + TypeScript site with canvas glyph portrait,
talking avatar (Python/FastAPI backend, local RAG over
approved sources, Groq Whisper/LLM/Orpheus-austin speech),
GitHub public figures, safe-command terminal at /terminal,
/now page, gated CV. Built through owner-directed,
phase-gated approval process with an AI coding agent;
Phases 1-3 accepted locally, hosting deferred. See
content/projects/PORTFOLIO.md.

## Future projects

The user has additional projects to add later.

Do not invent project entries or publish empty case studies.
Provide an easy project-content template.
