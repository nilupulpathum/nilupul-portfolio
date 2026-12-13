# ArchGuard

Repository:
https://github.com/nilupulpathum/ArchGuard (public, MIT, tagged v0.3.0)

Status: Draft — facts owner-supplied corrected against the repo
itself, 2026-12-13; test/eval counts and self-check
independently re-verified against the v0.3.0 tag the same day.

## What it is

A deterministic architecture enforcement tool for Python (also
TypeScript/JavaScript) repositories, packaged two ways:

- a stdlib-only CLI (`archguard check`), and
- a portable agentic skill (MCP server + SKILL.md + one-command
  installer for Claude Code and OpenCode).

Core design rule: the deterministic engine is the only verdict
authority. An agent using it may relay findings but never
invent them.

## Why it was built

To separate what should be deterministic from what needs
judgment. Architecture rules (layering, cycles) are
machine-checkable; the tool decides those itself and exits
0/1/2/3. Anything needing interpretation is explicitly marked
llm-assisted or manual and never auto-decided. Second
motivation: dogfooding — the engine checks its own repository
against its own rules in CI.

## Personal contribution (owner-verified 2026-12-13)

Solo, single-author project: engine, skill packaging, MCP
server, installer, and evals — the full vertical slice from
domain modeling to distribution.

## Current status (owner-verified 2026-12-13)

- v0.3.0, "Agentic skill v1"; all planned stages S0–S8
  implemented, committed, and green.
- The earlier draft figure "Milestone 1: 41/41 tests" is
  stale and must not be published.

## Publishable evidence (owner-verified 2026-12-13)

- 235 unit tests run green — 231 passed, 4 skipped
  (`python -m unittest`; independently re-run 2026-12-13)
- Self-check: ArchGuard against its own repo → PASS, exit 0,
  2 rules evaluated, 4 skipped, 0 findings (independently
  re-run 2026-12-13)
- Deterministic evals: 9 fixtures, 0 failures
  (`python evals/run.py`; independently re-run 2026-12-13)
- 1 live-model eval run recorded, all 7 scenarios passing
  (owner-reported; not re-run)

Suggested one-liner: "235 tests green (4 skipped), plus a
fixture-based eval harness with zero failures and a clean
self-hosted check."

## Rules

Enforced today (deterministic, evaluated in CI):

- ARCH-001 — layered dependencies flow inward (a domain
  module importing from ui fails with file/line evidence)
- ARCH-002 — no circular module dependencies (one finding
  per cycle, full chain in evidence)

Declared but not yet evaluated — report as skipped, never as
passed (do not claim these as working features):

- SEC-001, SOLID-001, CLEAN-001, MID-001 exist in policy with
  severities and evaluation modes; evaluators not yet landed.
  Honest framing: "two rules enforced, four declared with
  explicit skipped-not-passed semantics."

## Architectural highlights

1. Self-hosting as a gate, not a badge: the repo's own
   layering topology is asserted in CI; development caught
   11 real violations, forcing a composition-root refactor
   instead of weakening the rules.
2. Ports-and-adapters with teeth: application layer takes
   reader/extractors/evaluators by injection; a test parses
   the AST of every application module to prove zero
   infrastructure imports.
3. Determinism as a contract: one serializer for all
   adapters, canonical JSON, content-hash config
   fingerprinting, 4-way exit codes (0 pass / 1 policy fail /
   2 usage / 3 tool failure), per-language coverage
   reporting so "clean" always comes qualified.
4. Trust-model engineering: skill, MCP server, and evals
   enforce the same invariant three ways — the agent
   physically cannot produce a finding the engine didn't
   return; deliberately no suppression mechanism in v1.

## Still to confirm before publication

- Screenshots / terminal captures for the case study.
