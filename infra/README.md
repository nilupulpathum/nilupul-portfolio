# Infrastructure

Two surfaces, both inside the LKR 1,000/month budget (domain excluded —
already owned). Nothing here costs anything.

| Surface | Runs | Purpose |
|---|---|---|
| Cloudflare Workers (+ Git integration) | `nilupul-portfolio` | The site itself, at the edge, custom domain `nilupulpathum.me` (F-16) |
| Cloudflare Worker (`worker/`) | `nilupul-avatar` | Production avatar backend (`api.nilupulpathum.me`, D-26; supersedes Oracle Always Free A1) |

## Runbooks

- `cloudflare-workers.md` — connect the repo, build settings, secrets,
  custom domain, verify.
- `../worker/README.md` — deploy and refresh the production avatar Worker (`nilupul-avatar`).
- `oracle-a1.md` / `oracle-setup.sh` — archived Oracle A1 runbooks (superseded by D-26 due to `ap-singapore-1` capacity).

## Who does what

Agent prepares everything in this repo. The owner performs the
account-side steps (GitHub repo, Cloudflare project, Oracle tenancy) —
credentials never pass through the agent.
