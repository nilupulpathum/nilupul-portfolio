# Infrastructure

Two surfaces, both inside the LKR 1,000/month budget (domain excluded —
already owned). Nothing here costs anything.

| Surface | Runs | Purpose |
|---|---|---|
| Cloudflare Workers (+ Git integration) | `nilupul-portfolio` | The site itself, at the edge, custom domain `nilupulpathum.dev` |
| Oracle Always Free A1 (2 OCPU / 12 GB) | Ubuntu 24.04 aarch64 | Phase 2 avatar backend (STT, LLM proxy, TTS, RAG). Baseline only for now |

## Runbooks

- `cloudflare-workers.md` — connect the repo, build settings, secrets,
  custom domain, verify.
- `oracle-a1.md` — tenancy, instance shape, keys, ingress rules.
- `oracle-setup.sh` — idempotent baseline for the box. Run once per
  fresh instance over SSH.

## Who does what

Agent prepares everything in this repo. The owner performs the
account-side steps (GitHub repo, Cloudflare project, Oracle tenancy) —
credentials never pass through the agent.
