# Maintaining erdwmads.github.io

Shared instructions for every coding agent on this repository. Codex reads this file automatically; Claude Code reads it through the owner's local `CLAUDE.md`, which imports it (`@AGENTS.md`). Change a rule here and nowhere else.

This is the Astro 5 GitHub Pages site of I. Mads Lieu: an astromineralogy research archive about the Orgueil CI1 chondrite, not a generic academic portfolio. **The repository is public.** Every committed line is published.

Docs written before joint maintenance say "Codex" for whoever edits the site. Read it as "the active editor" (Codex or Claude Code).

## 1. Start of every session

1. Read this file, then the **Now** block and the newest entries of `docs/maintenance-log.md`.
2. If `AGENTS.local.md` exists at the repository root, read it. It holds what only this machine knows: the Node and Playwright paths, the private sources outside the repository, the local handoff folder. It is untracked and is never committed.
3. Run `git status --short --branch` and `git log -1 --oneline`, and compare them with the Now block. Uncommitted changes the Now block does not give to you belong to someone else.
4. Read the topic documents for the task (section 9).

## 2. Working with the owner

- The public site is English. Talk to the owner in the language they use, usually Traditional Chinese. Keep reports short: what changed, what was checked, what needs their decision.
- The owner is a researcher, not a programmer. Turn rough notes, images, papers and meeting summaries into the site's structured sources yourself; never ask them for HTML or TypeScript.
- "上線" (also typed "上綫") means: commit and push now. Without it, never commit, push, publish or deploy. "都照建議" means: apply your recommendations without asking again.
- Speed over ceremony (owner, 2026-11-30): for finished work, run the CI-equivalent checks (unit tests, build, site check, CSS lint), publish on the owner's word and let them review it on the live site. Offer a deeper or multi-agent review only as an option, never as the default.
- Ask few questions and give a recommendation with each. When the owner delegates a decision, decide, record the reason in the log and report it so they can veto it.

## 3. Two agents, one folder

Codex and Claude Code work in the same checkout, on `main`, on the same computer, normally one at a time.

- **One active editor.** Before writing files, claim the work in the Now block of the log: active editor, baseline SHA, goal, reserved files. When done, release it (active editor: none) and say what you leave uncommitted.
- **Reserved and uncommitted files are off limits.** Never edit, format, revert, stage or delete files another agent has reserved or left uncommitted. If that becomes necessary, ask the owner first and write it in the log.
- **Read-only work** (review, acceptance checks) needs no claim, but record that it ran. While another agent is active or verifying, do not run commands that write into the checkout: the build into `dist/`, image derivation, the Mission Log publisher, `--write` modes, baseline rewrites. Build your own copy in a separate worktree or temporary folder instead, unless the owner agrees.
- **Never** `git reset --hard`, `git clean`, `git stash`, `git checkout -- <file>`, switch branches, rebase or force push in this checkout.
- **Stage explicit paths only:** `git add -- <path> ...`. Never `git add .`, `-A` or `-u`.
- **Never stage the owner's local files:** `CLAUDE.md`, `AGENTS.local.md`, `docs/design-study/` and `.claude/` (all ignored by git), and the untracked plans in `docs/superpowers/plans/`. Never delete `.claude/launch.json` or `desktop.ini`.
- **Commit and push only on "上線"**, only the files of the work the owner approved, with a clear message. After pushing, find the GitHub Actions run for the commit (`gh run list`) and call it deployed only when the run succeeded; then record it in the log.
- Long or risky work may use a named branch (`codex/<date>-<topic>`, `claude/<date>-<topic>`) or a worktree outside the repository. It reaches `main` only on "上線".
- Long reports, screenshots, QA output and anything private go to the local handoff folder named in `AGENTS.local.md`, never into the repository.

## 4. The maintenance log

`docs/maintenance-log.md` is the one live record of who did what. It starts with a **Now** block (active editor, baseline, reserved files, uncommitted work, decisions waiting for the owner), followed by one entry per round, newest first:

```markdown
## YYYY-MM-DD — Codex | Claude Code — short title

- Did: what changed, in a few lines
- Commit: `sha` subject, or "uncommitted"
- Status: in progress | uncommitted, waiting for the owner | deployed (run id) | blocked
- Next: the next step, or the decision the owner owes
```

- Update the Now block whenever the active editor, the baseline or the uncommitted work changes.
- Keep entries public-safe (section 5): summaries, not transcripts. Name long reports by their file in the local handoff folder.
- Never rewrite an old entry; correct it with a dated line.
- A commit cannot contain its own SHA. Write "uncommitted" until "上線", commit, then add the SHA and the run id. That edit stays uncommitted until the next "上線"; whoever commits next includes `docs/maintenance-log.md` in the explicit list.

## 5. Public repository and privacy

- Never commit: the private Mission Log JSON, the passphrase, passkey data, decrypted entries, unpublished research data or figures, instrument originals, email addresses, tokens, `AGENTS.local.md` or `CLAUDE.md` (both ignored by git).
- Add no new absolute local paths to committed files; they go in `AGENTS.local.md`. The older paths to the private Mission Log source and the image backup folder (in some docs, in the publisher's default and in the generated image inventory) stay: they hold no secret, and git history keeps them anyway (owner decision, 2026-11-30).
- Mission Log entry text is encrypted (`public/assets/data/mission-log.enc.json`). Mission Log images are ordinary public files: adding one publishes it (accepted by the owner on 2026-09-21; see `docs/content-workflow.md`).
- Never recreate a plaintext Mission Log route under `src`, `public` or `dist`.
- The owner types the passphrase into `scripts/publish-mission-log.ps1` at its hidden prompt. It never goes into a file, argument, log, commit or prompt.
- The site's name is I. Mads Lieu. `check-site` fails on retired spellings of the name in `README.md`, `docs/`, `src/` and `public/`, and on the contact address written out in full; the address appears only in its obfuscated form on Contact and CV.
- `check-site` also fails if a folder named `_local` exists at the root or if a document mentions it (a retired local Mission Log build). Machine-local notes belong in `AGENTS.local.md`.

## 6. The owner's standing design decisions

- **Keep every visual effect**: backdrops and page pictures, glows, pointer light, motion, the floating header, the entrance, the FX field. Never remove or tone one down to meet a size budget; raise the budget and report it. Before any redesign that touches effects, make a verified inventory and ask.
- **No boxes**: no framed cards, pills, chips or capsule buttons (the owner calls it the "bubbly AI" look). Use the lab site's language: a lifted reading sheet with feathered edges, light pools, fading hairlines, museum captions and text controls over a beam. Boxes stay only where a control sits over imagery.
- **Gold stays**: labels, captions, kickers and the chosen state keep the accent.
- **Version 1's layouts and density** stay (the fusion of 2026-11-25).
- **Light and Space are two designs**, not an inversion. Check both after every visual change.
- **Preserved concepts**: Mission Log, Mission Index, SOL, Current Focus, Analytical Pathway, Interface 2046, Astromineralogy, Orgueil CI1 chondrite, Dolomite in Orgueil CI1.
- Keep the early theme preload, the FX default recorded in `docs/ui-invariants.md` (Ambient FX; only the owner changes it), reduced-motion behaviour and the mobile Mission Log (inline figures with visible captions; the desktop lightbox may stay).

The full record is `docs/ui-invariants.md`; the stylesheet rules are in `src/styles/folio/README.md`.

## 7. Scientific guardrails

The main research question is "What controlled dolomite formation in the Orgueil CI1 chondrite?" (`question` in `src/data/project.mjs`). The site presents Orgueil CI1, dolomite or Ca–Mg carbonate candidates, aqueous alteration, primitive parent-body evolution and comparisons with Ryugu and Bennu.

- Never identify a mineral from BSE brightness, a yellow map region, particle shape or Ca/Mg near 1:1 alone.
- Keep `candidate`, `provisional`, `working interpretation` and `Dol?` until adequate structural evidence exists.
- Never describe planned EPMA, μ-XRD, single-crystal XRD, EBSD or FIB-TEM work as completed results. The Analytical Pathway statuses in `src/data/project.mjs` are set by the owner; never mark a step `Completed` without their confirmation.
- Keep Orgueil, Ryugu and Bennu distinct. Ryugu and Bennu are comparison materials and do not establish Orgueil's parent body.
- Keep the matrix context: phyllosilicates and clay, serpentine, saponite, ferrihydrite, magnetite, sulfides, fractures, pores and interfaces.
- Keep uncertainty, and keep the owner's measurements, literature results, plans and hypotheses apart.
- Visual models, animations and their scales are illustrations, not measurements.

## 8. Site map

### Pages (`src/pages/`, one HTML page each)

| File | Page |
|---|---|
| `index.astro` | Home: comet opening, who, Current Focus, Explore, timeline |
| `research.astro` | Research question, sub-questions, Analytical Pathway, comparison table |
| `ryugu-bennu.astro` | Comparison materials: sample-return missions, planetary field guide, published microscopy |
| `origins-study.astro` | Origins study (four chapters, 3-D) |
| `research-log.astro` | Public front door of the Research Log |
| `research-graduation.astro` | Protected Mission Log behind the password and passkey gate (noindex) |
| `paper-shelf.astro`, `photography.astro`, `cv.astro`, `contact.astro`, `404.astro` | Collections and archive pages |
| `sample-cabinet.astro` | noindex redirect stub for old links |
| `assets/css/site.css.ts`, `sitemap.xml.ts` | Generated stylesheet bundle and sitemap |

### Data (edit these rather than the pages)

| File | Holds |
|---|---|
| `src/data/site.ts` | Metadata, navigation, footer, script registry, stylesheet manifest in cascade order, sitemap list |
| `src/data/project.mjs` | Project facts: the question, display and formal titles, methods, sub-questions, Analytical Pathway and its statuses (pinned by `scripts/project-facts.test.mjs`) |
| `src/data/papers.ts` | Paper Shelf, a JSON literal ending in `as const`; filters `dolomite`, `ci-orgueil`, `ryugu-bennu`, `methods`, `chronology` |
| `src/data/home.ts`, `cv.ts`, `colophon.ts` | Home, CV and footer text, picture credits |
| `src/data/photography.ts` | Photo wall |
| `src/data/share-cards.json` | Each page's share card; a new page needs one or the build stops |
| `public/assets/data/mission-log.enc.json` | Encrypted Mission Log; the plaintext source is outside the repository |
| `public/assets/data/missions/`, `public/assets/data/planetary/` | Mission and planetary data and models, made by the generators in `scripts/` (sources in `docs/mission-ephemeris-sources.md`, `docs/earth-physics-sources.md`) |
| `public/assets/img/` | Photographs, page backdrops, plates, share cards, scene posters, Mission Log display images; provenance in each folder's `PROVENANCE.md` and in `docs/image-inventory.md` |

### Components (`src/components/`)

- Shell: `SiteShell.astro` (head, SEO, Content Security Policy, scripts) with `SiteHeader.astro` and `SiteFooter.astro`; `CosmicArrival.astro` (the entrance dialog).
- Primitives, each with a validator module beside it: `Masthead`, `Section`, `Kicker`, `Marker`, `Plate`, `Figure`, `Ledger`, `EvidenceStatus`.
- Research: `CurrentFocus` (with `LivingCrystal`, the drawn twin crystal), `AnalyticalPathway` (with `MethodFigure`, the Kikuchi and reciprocal-lattice illustrations), `ResearchQuestions`, `ResearchGuide`, `EvidenceAtlasData`, `ContinueReading`.
- Workspaces: `SampleMissions`, `PlanetaryExplorer`, `ResearchScaleJourney`, `ScenePoster`.
- Collections and archive: `PaperShelf`, `PhotographyGallery`, `MissionLogShell` (protected).

### Scripts that run in the browser

- `public/assets/js/`: classic scripts registered in `src/data/site.ts`: theme, `ambient-space` (FX), `power-manager`, `legacy-navigation` (soft navigation), `site-header` (inlined by the shell), `brand-mark` (the header grain's entrance and sweep), `observatory-interactions`, `interface-2046`, `home-path`, `research-lock`, `research-passkey`, `mission-index`, `mission-lightbox`, `paper-shelf`, `contact`, `cv`, `mineral-interactions`, `research-coordinates`.
- `src/scripts/`: bundled modules: `arrival/`, `sample-missions/`, `origins-study/` (with the opening's accretion), `living-crystal/`, `method-illustrations.js`, `planetary-*`, `image-inspector`, `feature-loader.js` (loads the heavy features only on pages that contain them) and `inline/` (inline scripts allowed by hash).
- `src/lib/`: build helpers: `csp.mjs`, `inline-scripts.ts`, `script-version.ts` (the `?v=` content hashes), `stylesheet-bundle.ts`, `photo-rows.js`, `revision.ts`.

### Styles (`src/styles/folio/`)

- Cascade: `00-tokens.css` (every colour; the only file that may name a theme) → `01-fonts` → `02-reset` → `03-base` → `04-layout` → `05-utilities` → `components/` (one block each; `backdrop.css` draws the page pictures, `surface-light.css` comes last) → `pages/` (scoped under the body class) → `states/` (overlays, motion, contrast, print). Built into the one `assets/css/site.css`.
- Each file starts with a header line giving its owner, its budget in bytes and its `!important` allowance, pinned in `scripts/lib/css-lint.mjs`. The minified bundle is capped at 272 KB (278,528 B; 260 KB from 2026-11-25, raised on 2026-12-02 for the brand mark, the phone Home poster and four drawn illustrations, the figure left to the editor by the owner); with them it is 275,900 B. Ask the owner to raise it; never cut an effect to fit.
- No `<style>` in `.astro` files, no CSS under `public/`, colours only from tokens, flat rules, the specificity limits, `backdrop-filter` only on its allow-list.
- After a CSS change run `npm run audit:css:check` and the style snapshot (`node scripts/run-browser-tests.mjs style-snapshot`).

### Build, checks and tests

| Command | Does |
|---|---|
| `npm run dev`, `npm run build`, `npm run preview` | Astro on 127.0.0.1 |
| `npm run check` | build, `export:ppt-data`, `check:site` |
| `npm run check:all` | `test:unit`, then `check` |
| `npm run test:unit` | every Node unit test (about 90 files), the same suite CI runs |
| `npm run test:browser` | about 115 Playwright tests against `dist/` in Edge; see below |
| `npm run audit:css:check`, `npm run audit:images` | the CSS lint and budgets; the image limits and inventory |
| `npm run images:imagery`, `npm run images:verify` | derive or re-verify the page pictures, plates and share cards |

- CI: `.github/workflows/deploy.yml` runs on every push to `main`: `npm ci`, `test:unit`, build, `export:ppt-data`, `check:site`, then deploys GitHub Pages. Node 24 (`.nvmrc`).
- The full browser suite takes about an hour; run it when the computer is idle, with `--timeout 900`. A busy machine causes false failures (often `arrival-*`, `home-opening`, `home-scroll-light`, `backdrop-contrast`, `interaction-stability`): run a failing test again on its own before believing it.
- `docs/perf-baseline.json` (2026-11-05) is out of date; the Home LCP regression it reports is not real.
- On the owner's computer Node and npm are not on PATH. `AGENTS.local.md` gives the Node and Playwright paths and how to run each script directly.
- Rollback: revert on `main` and push; never force push. The tag `old-site-backup` (`2f20d7e`) keeps the site as it was before the Folio 2046 rebuild.

## 9. Topic documents

- `docs/codex-update-contract.md`: sources of truth, Mission Log, Paper Shelf, PPT and safety rules.
- `docs/content-workflow.md`: Mission Log entries, project facts, the image rule.
- `docs/writing-style.md`: the Mission Log voice.
- `docs/ui-invariants.md`: the full design record (themes, FX default, shell decisions, Content Security Policy).
- `src/styles/folio/README.md`: stylesheet architecture and rules.
- `scripts/README.md`: every script and test.
- Also `README.md`, `docs/maintenance-templates.md`, `docs/image-inventory.md`, `docs/research-passkey.md`, `docs/perf-browser-watchlist.md`.

## 10. Mission Log and Paper Shelf in brief

- **Mission Log.** One coherent process cluster becomes one entry; split only when the phase, the result or problem thread, or the next-step decision changes. Write restrained first-person English for the owner's own work, in the order done, observed or limited, next. Keep `questionShort` as `Dolomite in Orgueil CI1`. Update the private JSON (its current schema and `scripts/publish-protected-mission-log.mjs` are authoritative, not the example in `docs/content-workflow.md`), back up each new original image under the name `orgueil-mission-log-YYYYMMDD-figNN.jpg` before publishing a display derivative, never move or delete the website originals, let the owner run the publisher, then run `npm run check:all`. Delete scratch drafts that hold entry text.
- **Paper Shelf.** Follow the Paper Shelf Rule in `docs/codex-update-contract.md`: a stable `id`, Crossref-checked citation fields, existing filter ids. A paper's summary is literature, never the owner's result.
- **Thesis work is not website work.** Thesis files follow the rules of the owner's thesis folder (see `AGENTS.local.md`); this site is only background there.

## 11. Before reporting

1. Run the narrowest relevant checks, normally `npm run check`; for broader changes also `npm run check:all` and `npm run audit:images`, and `npm run audit:css:check` after any CSS change.
2. Run `git diff --check` and `git status --short --branch`.
3. Report the files changed, each check as command → result (local or public site), what remains uncertain and what the owner must decide.
4. Update the log.
