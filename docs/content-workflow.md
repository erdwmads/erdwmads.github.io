# Content Workflow

The user can send rough notes, images, paper citations, or meeting summaries. Codex is responsible for turning that material into the site's structured sources and editing the website files.

Public pages are not derived from research records: their project facts come from one data file, `src/data/project.mjs` (see Project Facts below). Papers follow the Paper Shelf Rule in `docs/codex-update-contract.md`.

## The Mission Log Is Not On The Website

Retired 2026-12-04 (owner: "確定移除"): the Research Log left the site. The Mission Log, the Mission Index and SOL now live only offline, with the thesis work; new entries go straight into the thesis side's local overview, and the website keeps no publishing workflow. The encrypted payload, the public Mission Log images, the publisher and the password and passkey gate are deleted, and `research-log.html` and `research-graduation.html` are noindex redirect stubs to Research. Do not add laboratory records, measurements, unpublished figures or Mission Log entry text to the site, and never recreate a Mission Log route, plaintext or encrypted, under `src`, `public` or `dist`.

## Project Facts

`src/data/project.mjs` holds the project facts: `questionShort`, the canonical question, the display and formal titles, period, laboratories and advisers, target material and phase, the three sub-questions, the methods summary (derived from the pathway statuses; shown nowhere since 2026-12-08), the Orgueil vs returned samples comparison and the seven Analytical Pathway steps, each with its purpose, what it can answer, what it cannot establish and a status. Edit the fact there; it fans out to:

- `src/components/CurrentFocus.astro`: home Current Focus
- `src/pages/research.astro` with `src/components/AnalyticalPathway.astro`: research question, sub-questions and Analytical Pathway
- `src/pages/ryugu-bennu.astro`: the Orgueil vs returned samples comparison table that closes Returned samples (moved from Research on 2026-12-08)
- `scripts/export-ppt-data.mjs`: the formal title in `dist/ppt-data.json`

Some facts stay in `project.mjs` as the record but are shown nowhere since 2026-12-08: the material summary (`materialSummary`), the short method line (`methodsShort`) and the method entries that the research atlas showed (the atlas, `EvidenceAtlasData.astro` read by `mineral-interactions.js`, left Research), and the methods summary (`methodsSummary`) and broader context (`broaderContext`) that left Home's Current Focus. The Analytical Pathway on Research is the one place for method statuses.

Keep `questionShort` ("Dolomite in Orgueil CI1") stable at the project level unless the project scope changes.

Pathway statuses (`Completed`, `In progress`, `Next`, `Planned`, `Interpretation`, dated by `statusAsOf`) are set by the owner, who said on 2027-01-01 that steps 01 to 06 are done. `Completed` means that the measurements of the thesis were made; the results are unpublished, so a step never says what was found. Never mark a step `Completed` without the owner's confirmation: `scripts/project-facts.test.mjs` and `check:site` fail on any other status, and the test pins each step's status, so a change is a deliberate edit to both `project.mjs` and the test.

Still hand-written: the Research experience entry (`researchExperience` in `src/data/cv.ts`), the rest of the Home text in `src/data/home.ts`, page meta descriptions in `src/pages/*.astro`, the Interface 2046 HUD labels in `public/assets/js/research-coordinates.js` and the field-guide focus sentence in `src/scripts/planetary-explorer.js`.

## Images

Every file under `public/` is deployed as an ordinary static asset, and the repository is public: adding an image publishes it, and its filename can be listed from the GitHub repository. Removing an image later does not remove it from git history.

- Add only images the owner is willing to publish. Never add unpublished research figures or instrument originals.
- Keep Photography originals in `public/assets/img/` unless the owner approves a destructive replacement; regenerate their thumbnails and srcset tiers with `npm run images:derive`.
- The page backdrops, context plates, Home opening prints and share cards are derived by `npm run images:imagery` from originals kept outside the repository, each folder with its `PROVENANCE.md`; `npm run images:verify` checks that the committed files are reproduced.
- Run `npm run audit:images` after any image change. It fails if `public/assets/img/mission-log/` or `public/assets/img/thumbs/mission-log/` reappear: the Mission Log images are not published (2026-12-04).
