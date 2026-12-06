# Design: Nilupul Pathum — portfolio

The locked system. Every Hallmark run reads this first and pages share it.
Change it on purpose; the file is the rule.

## System
- Genre: atmospheric
- Shape of the first page: Stage hero into an Index of work
- Theme: Terminal (Hallmark catalog)
- Axes: dark 12.5/150 · mono Martian Mono · chromatic-green 142 · posture: committed
- Job: hire. The work is the page; the close is contact, not an email field.

## Tokens
`tokens.css` is the source of truth once the scaffold runs. Roles:

```css
--color-paper: oklch(12.5% 0.012 150);  --color-paper-2: oklch(16% 0.016 150);
--color-paper-3: oklch(20.5% 0.022 150);
--color-ink: oklch(94% 0.03 140);  --color-ink-2: oklch(82% 0.05 142);
--color-muted: oklch(64% 0.06 145);
--color-rule: oklch(27% 0.028 148);  --color-rule-2: oklch(38% 0.045 146);
--color-accent: oklch(87% 0.2 142);  --color-accent-ink: oklch(14% 0.02 150);
--color-focus: oklch(87% 0.2 142);  --color-accent-wash: oklch(23% 0.06 145);
--glyph-0..7: oklch(30%..94%, 0.06..0.12, 146..138);
--font-display: "Martian Mono", ui-monospace, monospace;
--font-body: var(--font-display);  --font-outlier: var(--font-display);
--radius-card: 0;  --radius-pill: 0;  --rule-hair: 1px;  --shadow-card: none;
--tracking-display: -0.02em;  --display-weight: 500;
--stretch-display: 112.5%;  --stretch-body: 87.5%;
--text-display: clamp(2.25rem, 4.4vw, 3.75rem);  --text-section: clamp(1.25rem, 1.7vw, 1.5rem);
--text-statement: clamp(1.25rem, 3.1vw, 2.75rem);  --text-display-s: clamp(1.625rem, 2.6vw, 2.25rem);
--text-lead: clamp(1rem, 1.4vw, 1.125rem);  --text-body: 0.9375rem;  --text-meta: 0.8125rem;
--section-gap-s: 64px;  --section-gap: 96px;  --section-gap-l: 112px;  --gutter: 2rem;
```

## Layout
- Container 1440px, gutter 64px, 12 columns, 32px gap.
- Hero: Stage. Text on 1–5, glyph portrait on 6–12 at ~52svh, avatar controls docked under the portrait (D-19: one face, no duplicate section; portrait steps down from 68 so hero, panel included, holds one screen).
- Sections: hero (with avatar controls) · work index · GitHub figures · about · journal+now · contact · footer.
- No radius, no card, no shadow. Structure is hairlines and three lightness steps.
- Type runs on one ladder: 60 display → 24 section head → 44 statement → 36 index item → 15 body → 13 meta. Section heads stay small by choice (F-04.1); the statement, the index rows and the email address carry the scale, and gate 78 is waived on those grounds.
- Section rhythm: 64 / 96 / 112 per side, so measured content gaps at 1440 land at 141 · 143 · 163 · 195 across hero, work, GitHub, about and contact. Every gap is over the 120px floor and no two are equal, which is what keeps the page from marching.
- Body is a flex column: short pages hold the footer on the bottom edge instead of leaving a dead half-screen under it.

## Sections
- Work index: h2 left, one status line right, then numbered rows (01–03) in `--text-display-s` over hairline rules. Names only — no descriptions, metrics or dates until the case studies are approved (D-15), and no row links while there is nowhere to go.
- GitHub figures: h2 caption left, cache status right, then three stat blocks (public repositories, 12-month contributions, longest day streak) in `--text-display-s` over hairline rules, then the 53-week contribution grid in accent quartiles. Numbers are live from GraphQL with a 6h cache; without a token the blocks hold "—" and the status line says so. Under 40rem the grid keeps the most recent 26 weeks.
- About: h2 in a 3fr column as a small caption, the approved 35-word introduction in the 9fr column at `--text-statement`, 30ch measure. The statement is the section's mass; the label stays quiet.
- Contact: a small "Contact" caption, then the address itself as a `--text-display-s` line that carries the section. The local part and the domain sit in separate text nodes with a `<wbr>` between, so it breaks after the `@` and never mid-token; below 40rem it steps down to 5vw. One primary "Write to me" control, then a hairline row of three secondary links at meta size.
- Route pages (/work, /journal, /terminal, /now): h1 at display scale, one line of context at lead size, section gap under. Journal shows a single honest empty state.
- Interactive terminal (/terminal): a safe command interface on site data — output log plus `›` input, no window chrome, never a shell. Full set: help, about, work, project, github, journal, now, contact, cv, ask (RAG-backed, honest offline), clear.
- Now (/now): dated entries of what is being explored, each line owner-corrected before it counts as final.

## Copy rules found while building
- "Pending" over "in preparation": D-15 defers the work, it does not promise it is underway.
- No eyebrow label above a heading that already says the same thing (the linter caught "Email" over an email address).

## Controls
- Primary: accent fill, `--color-accent-ink` text, square, 48px tall
- Secondary: 1px `--color-ink-2` outline, same height
- Focus: instant outline in `--color-focus`, never a fade

## Motion
- Character: severe. `steps(1)` for state; one glyph resolve on load (~1.5s).
- Speaking: mouth patch at 12–15fps; nothing else moves.
- Reduced motion: every end state at once, portrait static.

## Avatar
- Glyph grid 130 × 82, cell aspect 1.85, 8 lit levels.
- Source: `assets/avatar/source-portrait.png` (private, git-ignored) → `npm run glyph` → `src/data/glyph-portrait.ts`.
- Rendering: the studio backdrop is masked out (plane fit plus an edge-connected fill), a 9px box blur removes texture noise at cell scale, then subject luminance is gamma-lifted (0.9) and cut at 0.1 so hair and cloth hold shape instead of going to noise.
- Canvas is `aria-hidden`; captions carry the speech; `<pre>` fallback without script.
- Behaviour follows Hallmark Terminal's live glyph art (`art.is-live`): every lit cell carries one character of the page's own text, set at 1.62 cell widths so neighbours touch; levels 1–6 scale 62%→100% and 7–8 go bold.
- Arrival: cells resolve top to bottom over 1.1s with up to 420ms of per-cell jitter, each flickering random glyph soup in a brighter tone for 260ms before settling.
- Cursor: an ellipse 7 cells wide by 3.5 tall lights up to accent at its core, brightens the ramp two steps outside it, and carries noise characters where the heat is mid-range. Heat decays by 0.9 per frame.
- The whole plate is repainted every animating frame. Glyphs overhang their cells, so a partial repaint leaves seams, stale spark glyphs and a hot ring that survives the cursor — the failure the first build shipped.

## Avatar conversation (P2.3)
- Controls dock under the hero portrait: tap-to-toggle talk (D-08), continuous toggle, text fallback, captions, stop, "View sources", disclosure. No second portrait anywhere.
- Push-to-talk: tap toggles, trailing quiet (1.2s energy VAD, interim until Silero evaluation) ends the turn, press-and-hold is secondary, Escape stops. Mic permission follows the tap; audio lives in memory, is sent once, never stored.
- Continuous: 30s window starts after each answer, any turn resets it, expiry ends silently. Mic locks while Nilupul speaks.
- Speech output arrives with the owner's samples; until then captions carry every reply and the panel says so. Pause/resume belong to playback and land with TTS.
- State changes swap instantly — no fades, per Motion.

## Copy
- Disclosure: "Nilupul is an AI representation. Voice generated from his own
  recordings; answers about him limited to published material."

## Exports
- Tokens live in `src/app/globals.css` (`:root`), named by role, loaded once by `src/app/layout.tsx`.
- The glyph portrait is generated, never hand-edited: `npm run glyph`.
- Sections are components: `hero`, `work-section` + `project-index`, `github-figures`, `about`, `contact-band`, and `page-head` for route pages. Project names live in `src/lib/projects.ts` so the index and `/work` cannot drift apart.

