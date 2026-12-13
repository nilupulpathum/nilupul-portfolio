# Cloudflare Workers runbook (frontend)

Adapter: `@opennextjs/cloudflare` ^1.21.0 (set by `opennextjs-cloudflare migrate`, 2026-12-13; config in `open-next.config.ts`, generated `wrangler.jsonc` with ASSETS + self-reference bindings, no images binding — the site uses no `next/image`).
`@cloudflare/next-on-pages` is deprecated and archived — do not use it.
It also caps Next at <=15.5.2; this repo runs 15.5.29.

## 1. Push the repo (owner)

```powershell
git remote add origin https://github.com/nilupulpathum/nilupul-portfolio.git
git push -u origin main
```

Create the empty repo on GitHub first (private or public — your call;
nothing secret is committed: `.env.local` is git-ignored).

## 2. Create the Worker (owner, Cloudflare dashboard)

Workers & Pages → Create → **Connect to Git** → select the repo.

- Build command: `npx opennextjs-cloudflare build`
- Deploy command: `npx wrangler deploy`
- Output: handled by the adapter (see `wrangler.jsonc`, main
  `.open-next/worker.js`).
- Environment variables (both **build** and **runtime**):
  `GITHUB_TOKEN` = the same read-only fine-grained PAT used locally.
  Without it the figures section renders its labelled preview instead
  of numbers — the build still passes.

## 3. Custom domain (owner)

Workers → the worker → Settings → Domains & Routes → Add custom domain:
`nilupulpathum.me` (and `www`, redirected). Cloudflare issues the
certificate; DNS stays where the domain already lives — point the A/AAAA
or CNAME at the Worker per the dashboard instructions.

## 4. Verify (anyone)

- `https://nilupulpathum.me/` renders the five sections.
- `/cv/nilupul-pathum.pdf` returns 200 `application/pdf`.
- GitHub figures show numbers with an "Updated …" stamp, refreshing
  at most every 6h (ISR `revalidate: 21600` in `src/lib/github.ts`).

## Notes

- Workers free tier: 100k requests/day. A portfolio will not approach it.
- ISR cache uses Workers cache, not R2/D1 — no extra resources needed.
- Preview deployments per PR are free; use them for review before merge.
