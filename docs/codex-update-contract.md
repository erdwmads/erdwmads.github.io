# Codex Update Contract

The user supplies research content, notes, papers, images, or presentation goals. Codex performs the website edits. The user should not be asked to produce HTML or TypeScript unless they explicitly want to.

## Source Of Truth

- Site chrome, navigation, page scripts: `src/data/site.ts`
- Paper Shelf: `src/data/papers.ts`
- Paper Shelf layout and filters: `src/components/PaperShelf.astro`
- Research page: `src/pages/research.astro` (research question, sub-questions and the Analytical Pathway; the contents bar, the research atlas and its `EvidenceAtlasData.astro` left on 2026-12-08)
- Project facts (titles, question, methods, Analytical Pathway and its owner-set statuses): `src/data/project.mjs`, rendered by `src/components/CurrentFocus.astro`, `src/components/AnalyticalPathway.astro`, the Research page and the comparison on Returned samples; see Project Facts in `docs/content-workflow.md`
- Comparison materials page, Returned samples (sample-return missions, planetary field guide, published microscopy, and since 2026-12-08 the Orgueil vs returned samples comparison table that closes it): `src/pages/ryugu-bennu.astro`
- Home, CV and colophon text: `src/data/home.ts`, `src/data/cv.ts` and `src/data/colophon.ts`, rendered by `src/pages/index.astro`, `src/pages/cv.astro` and `src/components/SiteFooter.astro`
- Shared shell (head, header, footer): `src/components/SiteShell.astro`, `src/components/SiteHeader.astro` and `src/components/SiteFooter.astro`
- Stylesheets: every file lives in `src/styles/folio/`, listed in cascade order in `stylesheets` in `src/data/site.ts` and built into the one `assets/css/site.css`; files, owners and rules are in `src/styles/folio/README.md` (summary in `docs/ui-invariants.md`)
- Theme tokens (`--obs-*`, both themes): `src/styles/folio/00-tokens.css`, the only file that may name a theme
- Header, navigation and mobile shell: `src/styles/folio/components/header.css`; Interface 2046: `components/interface-2046.css`
- Effects and interaction: `public/assets/js/` (classic scripts registered in `src/data/site.ts`) and `src/scripts/` (bundled modules; the planetary explorer, Origins, sample missions and image inspector load through `src/scripts/feature-loader.js`)
- Inline scripts and Content Security Policy: `src/scripts/inline/`, `src/lib/inline-scripts.ts` and `src/lib/csp.mjs` (rules in `docs/ui-invariants.md`)

The Mission Log is not a website source any more (owner, 2026-12-04): the Research Log left the site, new entries go straight into the thesis side's local overview, and the website keeps no publishing workflow. Its old rule, the encrypted payload, its images and the publisher are retired; do not recreate them.

## Paper Shelf Rule

When the user sends a paper, Codex should:

1. Add it to `src/data/papers.ts`, which stays a JSON literal ending in `as const` (`check-site` and the tests parse it), with:
   - `id`: a new stable card anchor such as `king-2015`, never reused or renamed. `legacyAnchor` belongs only to the papers that had a `#paper-N` anchor before stable ids; new papers do not get one.
   - `authors` as `{ "family", "initials" }`: every author when there are two or fewer, otherwise the first (Zega 2025 also names McCoy so the shelf search finds him); `authorCount` is the full count. The author/year label and the copied reference are generated from these.
   - `year`, `journal`, `volume`, `pages` or `articleNumber`, and `doi`, taken from the publisher's Crossref record for the DOI, never guessed. The one exception: keep the published ß in Endreß (1996), which Crossref drops.
   - `summary`: what the paper reports. `relevance`: why it matters for the project, as literature context, never as the owner's result.
   - `tags`: short reader-facing labels. `filters`: every category whose button should show the paper. `primaryFilter`: the one group it is shelved under, which must be one of its `filters`.
2. Use existing filter IDs unless a genuinely new shelf category is needed: `dolomite`, `ci-orgueil`, `ryugu-bennu`, `methods`, `chronology`. A new one also needs an entry in `paperCategories`.
3. Run `npm run check:all`; `scripts/paper-shelf.test.mjs` checks these fields and `check:site` checks the cards and anchors.

## PPT Rule

When the user asks for slides, Codex should:

1. Run `npm run check:all`, which builds the site and writes `dist/ppt-data.json`.
2. Use `dist/ppt-data.json` for public Paper Shelf and project metadata only: `researchTheme` is the formal title from `src/data/project.mjs`, and each paper carries `authorYear` and `reference`, the strings the site shows.
3. Laboratory records are not part of the website. When slides need them, they come from the thesis side, outside this repository; never add them to the public PPT export.
4. Build the deck from the public Paper Shelf and project content.
5. Keep claims traceable to the provided notes, papers, or website data.

## Safety Rule

Codex commits or pushes only when the owner asks. Before pushing to `main`, Codex should:

1. Run `npm run check`, and `npm run audit:css:check` after any CSS change so no file exceeds its budget or breaks the lint.
2. Confirm `git status --short --branch`.
3. Commit with a clear message.
4. Push `main`.
5. Keep the previous main commit available for rollback.
