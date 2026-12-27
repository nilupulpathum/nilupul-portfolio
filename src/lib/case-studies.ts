/**
 * Project case studies. Copy is drawn from owner-verified drafts in
 * content/projects/ (verified 2026-12-13) — evidence only, no invented
 * claims. Metrics appear only where the owner approved publishing them.
 */
export type CaseStudy = {
  slug: string;
  name: string;
  summary: string;
  status: string;
  sections: { heading: string; paragraphs: string[] }[];
  stack: string;
  repository?: string;
  download?: string;
};

export const caseStudies: readonly CaseStudy[] = [
  {
    slug: "youthnexus",
    name: "YouthNexus",
    summary:
      "A youth club management system that centralizes governance of youth clubs under Sri Lanka's National Youth Services Council (NYSC), built as a second-year team-of-four project.",
    status:
      "Second-year group project (team of four) · Frontend finished, backend almost done, testing under way",
    sections: [
      {
        heading: "Contribution",
        paragraphs: [
          "Nilupul created the Club level of the system — the lowest administrative level. The Club level also gives youth club members a digital social CV for maintaining records of their volunteering work.",
        ],
      },
      {
        heading: "Status",
        paragraphs: [
          "Frontend finished. Backend almost done. The team is currently focusing on testing the system.",
        ],
      },
      {
        heading: "Platform",
        paragraphs: [
          "The repository describes a web-based centralized management platform built with vanilla PHP, MySQL and Bootstrap 5. Its documentation includes a club-health score (Events 40%, Finances 30%, Attendance 30%) — a team artifact, not attributed here as Nilupul's individual design.",
        ],
      },
    ],
    stack: "Vanilla PHP · MySQL · Bootstrap 5",
    repository: "https://github.com/nilupulpathum/YouthNexus",
  },
  {
    slug: "handwritten-digit-recognizer",
    name: "Handwritten Digit Recognizer",
    summary:
      "A personal passion project: an MNIST handwritten-digit recognizer with a sketchpad interface, built independently while learning the basics of machine learning.",
    status: "Personal project · Finished",
    sections: [
      {
        heading: "What was built",
        paragraphs: [
          "A convolutional neural network (CNN) trained on MNIST, served through a Gradio sketchpad where digits are drawn by hand and classified into ten classes (0–9). Training and application code live in the same repository.",
        ],
      },
      {
        heading: "On metrics",
        paragraphs: [
          "No accuracy or performance figures are published here. The project was a learning exercise and was never rigorously benchmarked, so this page makes no performance claim. The value was in the pipeline end to end: data, model, interface, and ten-class output.",
        ],
      },
    ],
    stack: "Python · TensorFlow / Keras · Gradio · MNIST",
    repository: "https://github.com/nilupulpathum/handwritten-digit-recognizer",
  },
  {
    slug: "archguard",
    name: "ArchGuard",
    summary:
      "A deterministic architecture enforcement tool for Python (also TypeScript/JavaScript) repositories: two rules enforced in CI, four declared but honestly reported as skipped — never faked as passes.",
    status: "Solo project · v0.3.0 “Agentic skill v1” · Stages S0–S8 implemented",
    sections: [
      {
        heading: "Why",
        paragraphs: [
          "Architecture rules such as layering and cycles are machine-checkable, so the tool decides them itself and exits 0 / 1 / 2 / 3. Anything needing interpretation is explicitly marked llm-assisted or manual and is never auto-decided. A second motivation was dogfooding: the engine checks its own repository against its own rules in CI.",
        ],
      },
      {
        heading: "The verdict rule",
        paragraphs: [
          "The deterministic engine is the only verdict authority. Packaged as a stdlib-only CLI (archguard check) and as an agentic skill (MCP server + SKILL.md + installer for Claude Code and OpenCode), an agent using it may relay findings but never invent them — and there is deliberately no suppression mechanism in v1.",
        ],
      },
      {
        heading: "Rules",
        paragraphs: [
          "Enforced today, deterministically, in CI: ARCH-001 — layered dependencies flow inward, so a domain module importing from ui fails the gate with file/line evidence; ARCH-002 — no circular module dependencies, one finding per cycle with the full chain.",
          "Declared but not yet evaluated: SEC-001, SOLID-001, CLEAN-001 and MID-001 exist in the policy with severities and evaluation modes, but report as skipped until their evaluators land. Skipped is never presented as passed — two rules enforced, four declared.",
        ],
      },
      {
        heading: "Evidence",
        paragraphs: [
          "235 unit tests run green (231 passed, 4 skipped); a 9-fixture deterministic eval harness with zero failures; and a clean self-hosted check — ArchGuard run against its own repo passes with 2 rules evaluated and 4 skipped. One live-model eval run is recorded with all 7 scenarios passing.",
        ],
      },
      {
        heading: "Design notes",
        paragraphs: [
          "Self-hosting is a gate, not a badge: the repository's own layering topology is asserted in CI, and during development it caught 11 real violations, forcing a composition-root refactor instead of weakening the rules. The application layer takes readers, extractors and evaluators by injection, and a test parses the AST of every application module to prove zero infrastructure imports. Determinism is a contract: one serializer for all adapters, canonical JSON, content-hash config fingerprinting, a 4-way exit-code contract, and per-language coverage reporting so “clean” always comes qualified.",
        ],
      },
    ],
    stack: "Python (stdlib-only core) · TypeScript/JavaScript analysis · MCP · CLI",
    repository: "https://github.com/nilupulpathum/ArchGuard",
  },
  {
    slug: "comfyui-dlss5-neural",
    name: "ComfyUI-DLSS5-Neural",
    summary:
      "DLSS 5 Neural Rendering nodes for ComfyUI — a closed-runtime D3D12 / NGX pipeline reverse-engineered from a standalone Gradio app and rebuilt as frames-only image and video nodes.",
    status: "ComfyUI custom nodes · DLSS5 Neural Image + Video · Frames-only v1",
    sections: [
      {
        heading: "What was built",
        paragraphs: [
          "The native worker IPC protocol — setup handshake, per-frame RGBA8 + float16 motion streaming, output verification — was ported into a ComfyUI-native dlss5_core package with DLSS5_RUNTIME_DIR override support.",
          "The Image node is a zero-motion, history-reset stills path with alpha re-attachment and same-size session batching. The Video node uses OpenCV DIS optical-flow motion guides with scene-change resets and ordered frame sessions.",
          "Both nodes fail fast behind a single-GPU lock, support ComfyUI cancel, and verify signed feature-18 evidence on every run. The design is frames-only: VHS Video Combine owns all encoding and muxing, so there is no FFmpeg in the hot path.",
        ],
      },
      {
        heading: "Evidence",
        paragraphs: [
          "Verified live on an RTX 4060 Laptop (owner-reported): 128px DLAA renders return correct dimensions with feature-18 evidence confirmed for both the image and video paths.",
        ],
      },
      {
        heading: "Licensing",
        paragraphs: [
          "Proprietary runtime binaries (NVIDIA / ReShade / RenoDX) are user-supplied and never redistributed by this project; the upstream core is credited under MIT.",
        ],
      },
    ],
    stack: "Python · PyTorch · ComfyUI · NumPy · OpenCV · D3D12/NGX interop · Git",
    repository: "https://github.com/nilupulpathum/comfyui-dlss5-neural",
  },
  {
    slug: "carromancy",
    name: "Carromancy",
    summary:
      "A compact 2D carrom push-your-luck score game for PC (Windows, mouse): one board, six planned stages, and a Queen you can Bank or Cover.",
    status:
      "Solo project · In progress (M2 Checkpoint B playable; Stage 1 run live)",
    sections: [
      {
        heading: "Gameplay & rules",
        paragraphs: [
          "The board features the Queen, nine plain coins, a striker, four pockets, slingshot aiming with mouse-wheel fine-tuning, baseline striker placement, and wood-on-wood audio cues.",
          "In the playable Stage 1 preview, players aim to reach 8 points in 5 flicks with one starting life. Potting the Queen pauses play for a risk-reward choice: Bank for 3 immediate points, or Cover to chase 10 bonus points by potting a plain coin on the next flick without a foul.",
        ],
      },
      {
        heading: "Physics & verification",
        paragraphs: [
          "Board physics run at 120 Hz with shape-cast continuous collision detection (CCD), calibrated restitution and slide resistance, and a 0.25-second settle window (with an 8-second hard-freeze cap) so every flick resolves to one deterministic ShotOutcome.",
          "Verified with headless GdUnit4 test suites covering stage rules, full board flow, M1 physics behaviours, and a 100-flick seeded stress suite checking for zero tunnelling, zero overboard escapes, and reliable settle times.",
        ],
      },
    ],
    stack: "Godot 4.8, GDScript, GdUnit4, PowerShell",
    repository: "https://github.com/nilupulpathum/Carromancy",
    download: "https://npathum2004.itch.io/carromancy",
  },
  {
    slug: "this-portfolio",
    name: "This Portfolio",
    summary:
      "This site — a Hallmark Terminal-inspired personal portfolio with a glyph-rendered portrait, a talking avatar grounded in approved sources, live GitHub figures, and a safe-command terminal.",
    status: "Frontend live at nilupulpathum.me · Avatar backend on Cloudflare Workers",
    sections: [
      {
        heading: "How it was built",
        paragraphs: [
          "Through an ask-first, phase-gated process directed and approved by the owner at every milestone — blueprint, foundation, avatar and RAG, then terminal — implemented with an AI coding agent under those approvals. Personal facts are restricted to owner-approved sources; nothing is invented.",
        ],
      },
      {
        heading: "Highlights",
        paragraphs: [
          "The hero portrait is a generated tone grid rendered on canvas from the owner's own photograph: an arrival spark animation, a cursor-heat buzz on hover, glyphs stepping through the site's own text, and a mouth-region buzz driven by live speech energy while the avatar talks.",
          "The avatar answers from a RAG index over approved sources only — site profile, CV, public GitHub info, and the published case studies — with strict grounding and an optional View sources control. In production the index (bge embeddings over the same chunks) is served by a Cloudflare Worker with hybrid vector + keyword retrieval; locally the Python/FastAPI service this replaced still runs for development. Speech runs Groq Whisper for listening, a Groq LLM for answers, and an Orpheus preset voice (owner-selected) for replies, with captions, pause/resume/stop, and push-to-talk plus continuous modes.",
          "GitHub figures come from the public API with a stale-cache fallback, and the terminal at /terminal answers from real site data through a safe command set — never an operating-system shell. Visitor audio and transcripts are never persistently stored.",
        ],
      },
      {
        heading: "Status",
        paragraphs: [
          "Phases 1–3 are complete and owner-accepted. The frontend is deployed on Cloudflare Workers (OpenNext, Git-connected builds) at nilupulpathum.me, with the source public at github.com/nilupulpathum/nilupul-portfolio. The avatar backend was rebuilt as a TypeScript Cloudflare Worker (same protocol, models and grounding rules as the Python service) after Oracle free-tier capacity proved unavailable; it serves api.nilupulpathum.me once deployed.",
        ],
      },
    ],
    stack: "Next.js · TypeScript · Cloudflare Workers · SQLite (sqlite-vec + FTS5, local index) · Groq APIs · GitHub API",
  },
];

export function caseStudyBySlug(slug: string): CaseStudy | undefined {
  return caseStudies.find((study) => study.slug === slug);
}
