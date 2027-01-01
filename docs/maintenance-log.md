# Maintenance Log

The one live record of who changed the site, for Codex, Claude Code and the owner. The rules for writing it are in section 4 of `AGENTS.md`. Newest entries first; never rewrite an old one.

The repository is public: no Mission Log text, private data, local paths, email addresses or passphrases here. Long reports stay in the local handoff folder (see `AGENTS.local.md`) and are named here by file.

Until 2026-11-30 the agents kept this record in a local handoff note outside the repository. That note is frozen as an archive; the entries from 2026-09-01 to 2026-11-30 below summarise it and the git history. For anything earlier, see `git log`.

## Now

- Updated: 2027-01-01 by Claude Code.
- Active editor: Claude Code, on baseline `ad7fb4d`. Smoother motion on Home (owner, 2026-12-30: "主頁的流暢性再升級一下"), uncommitted and paused by the owner on 2026-12-31 before the full browser suite had run. Also uncommitted: the Analytical Pathway statuses (entry of 2027-01-01, with its files). Reserved: `docs/perf-browser-watchlist.md`, `public/assets/js/` (`ambient-space.js`, `home-path.js`, `interface-2046.js`), `src/scripts/living-crystal/crystal.js`, `src/styles/folio/components/` (`ambient.css`, `header.css`, `interface-2046.css`), `src/styles/folio/pages/home-opening.css`, `src/styles/folio/README.md`, `docs/ui-invariants.md`, `scripts/README.md`, `scripts/lib/` (`css-lint.mjs`, `js-hooks.mjs`, `field-picture.mjs`), `scripts/style-contract/shell.mjs`, the browser tests `field-worker`, `home-background`, `instrument-light` and `opening-cover`, and this log.
- The owner has not yet supplied photographs for the photo wall. No photography data or images are reserved.
- Codex: Home comet tablet fix deployed at `9054a8f` (run 46417035063); three-mission player and header gold trace at `d64f462` (run 46366115344); release batch at 7c31c92 (run 46355733224).
- Live site: `ad7fb4d` (run 52666113600), the CV without the schools before university, on top of `0c6ba2a` (run 51267689861), the new thesis title on the CV, on top of `28f9cf5` (run 51168818850), Home on a slow network, on top of `51888a4` (run 49329309869), Home name and laboratory caption, on top of `3e9b0b0` (run 49296620488), archive reading paths and viewer fixes, on top of `22dbeea` (run 48702593373), Home's comet entrance and the `opening-cover` test fix, on top of `05e1bf3` (run 48225516918), the four test fixes, on top of `772d92e` (run 48210105873), the reduction, on top of `f925f37` (run 47729850753), the Paper Shelf from the thesis's references, on top of `1b2a7ec` (run 47717426955), the CV's school places, on top of `e792621` (run 47716422149), the darker entrance, with `30af8a1`, Codex's mission notebook test (entries below), on top of `9f5d504` (run 47287469950), the Research Log removal.
- Stardust phase 1 (built by Codex) was published at the owner's request so that it can be reviewed on the live site.
- Codex: the mission notebook regression test was published with the darker entrance on the owner's "連 Codex 的一起上線" (2026-12-07).
- Waiting for the owner:
  - Agreed for a later round (owner, 2026-12-23): the four browser tests that fail on the live version (`style-snapshot`, `layout-shift`, `focus-visibility`, `planetary-explorer`; entry of 2026-12-23).
  - Deferred ideas, not started: Talks & Posters, a Japanese edition.

## 2027-01-01 — Claude Code — the Analytical Pathway says what is done

- Did: the owner said that the pathway's measurements are done and asked for a check against the thesis side. The instrument records and the thesis's methods bear it out, so steps 01 to 06 read `Completed`, dated January 2027; step 07 stays `Interpretation`. Wording that did not match the work is corrected: "EPMA analyses" (points, no maps), "EBSD and FIB preparation" (EBSD guided the cut for TEM only), "TEM / electron diffraction" (no X-ray spectra were taken), and no step reads as planned. The status line says "measurements completed, results not yet published"; no result, grain or value is on the site. The CV's method line and the comparison table on Returned samples follow. New mark for `Completed`: a ringed dot in brass; the key shows only the statuses in use.
- Files: `src/data/` (`project.mjs`, `cv.ts`), `src/components/` (`AnalyticalPathway.astro`, `marker.js`), `src/pages/research.astro`, `src/styles/folio/components/` (`marker.css`, `pathway.css`), `scripts/check-site/research.mjs`, the tests `project-facts`, `method-figure`, `plate` and `research-hub.browser`, `docs/content-workflow.md`, `docs/style-snapshot/features.json`. None is shared with the uncommitted work on Home's motion.
- Checks, on a copy holding only this change: build, PPT export, site check, CSS lint, 11 related Edge browser tests. 686 of 687 unit tests there; the other, `mission-data-pack`, fails only on that copy's Windows line endings and passes here, where all 688 pass. `style-snapshot` still fails on the Home emblem caption (known) and now also on the new heights of the pathway and its key; record both in that later round. The full browser suite was not run.
- Commit: uncommitted.
- Status: uncommitted, waiting for the owner.
- Next: the owner's "上線".

## 2026-12-30 — Claude Code — CV without the schools before university

- Did: removed the two school entries (high school and junior high school) from Education on the CV (`src/data/cv.ts`), on the owner's decision; the University of Tokyo and Waseda University remain. The portrait stays.
- Commit: `ad7fb4d` Start the CV's education at university.
- Status: deployed (owner, 2026-12-30: "拿掉吧，直接上線"). GitHub Pages run [52666113600](https://github.com/erdwmads/erdwmads.github.io/actions/runs/52666113600) passed build and deploy.
- Next: none.

## 2026-12-23 — Claude Code — the CV carries the new thesis title

- Did: the owner changed the subtitle of the thesis on 2026-12-23. The full research title now reads as on the thesis cover, on the CV (`src/data/cv.ts`) and as `formalTitle` in `src/data/project.mjs`, which `ppt-data.json` exports as `researchTheme`. The unit test that pins it and a comment in `site-refinement.browser` follow. No other text, status or style changed.
- Checks: 687 unit tests, build, PPT export, site check, CSS lint (235,870 of 278,528 bytes). Seven Edge browser tests that open the CV pass on that build: `site-refinement` (it looks for the full title there), `whole-site-content`, `page-width`, `site-audit`, `reading-tools`, `experimental-folio-access` and `site-control-clearance`. The CV was looked at in Space and Light at 1440 px and in Light at 390 px. The full browser suite was not run.
- Commit: `0c6ba2a` Give the CV the new thesis title.
- Status: deployed (owner, 2026-12-23). GitHub Pages run [51267689861](https://github.com/erdwmads/erdwmads.github.io/actions/runs/51267689861) passed build and deploy; the public CV and `ppt-data.json` show the new title and no longer the old one.
- Next: nothing pending from this round.

## 2026-12-23 — Claude Code — Home on a slow network

- Did: the comet print is asked for as Home opens, stays unseen until it is whole and decoded, then develops over 1.8 s (on a soft navigation it comes with the page cross-fade, as before); a failed download is tried again. The entrance decides after about 1.5 s instead of 3 s: it goes straight to Home when its 3-D module has not come, or when its Earth maps are coming too slowly to arrive within the 3 s cap, and it then stops those downloads. A busy processor is not counted as a slow network. Replay waits up to 8 s. No effect was removed or changed on a normal network.
- Measured in Edge, simulated lines, from navigation, before and after: entrance closed at 5.7 s and 4.2 s (400 kbps), 4.4 s and 3.0 s (1 Mbps), desktop and phone alike; the comet whole at 5.8 to 6.9 s (400 kbps) and 3.1 to 3.3 s (1 Mbps). On a line of about 2 to 4 Mbps the desktop entrance is still skipped, as before; at full speed it plays.
- Checks: 687 unit tests, build, PPT export, site check, CSS lint (235,870 of 278,528 bytes), image audit. All 126 browser tests: 122 pass. `style-snapshot` (the Home emblem caption of `51888a4`, never recorded), `layout-shift` (Paper Shelf group counts, 0.0011), `focus-visibility` (Returned samples, the planetary panel under the header) and `planetary-explorer` (line 222, the Retry button after a failed download) fail in the same way on the live version, so they are not from this round and are left as they are.
- Tests: new `home-slow-network.browser` (it fails on the live version). `home-scroll-light` now sorts its film by the frames' own times: on a busy machine they are delivered out of order, which failed it on both versions; its limits are unchanged and it still catches a fault put in on purpose.
- Commit: `28f9cf5` Open Home properly on a slow network.
- Status: deployed (owner, 2026-12-23: publish now, the four tests that already fail on the live version later). GitHub Pages run [51168818850](https://github.com/erdwmads/erdwmads.github.io/actions/runs/51168818850) passed build and deploy.
- Next: those four tests, as a round of their own.

## 2026-12-15 — Codex — published the Home name and laboratory caption

- Did: Published the approved Home update. The four source and test files matched the verified copy. Included the previous deployment confirmation. Left the draft plans out.
- Commit: `51888a4` Restore the Home laboratory caption and remove the name pronunciation guide.
- Status: deployed. GitHub Pages run [49329309869](https://github.com/erdwmads/erdwmads.github.io/actions/runs/49329309869) passed build and deploy.
- Checks: 686 unit tests passed. Verified the public Home response and the portrait, caption, name and emblem in Edge at 1440, 768, 390, 375 and 320 px in Space and Light.
- Next: No pending deployment. Include this confirmation with the next authorized release.

## 2026-12-15 — Codex — Home name and laboratory caption

- Did: Removed the pronunciation guide beside the full name. Restored the Mineralogy Laboratory, Department of Earth Sciences and Waseda University caption by the interactive emblem. Narrow phones keep Earth Sciences together under the emblem. Both full affiliation lines above remain unchanged.
- Checks: Isolated build, PPT export, site check, CSS audit, Home shell tests, portrait framing in both themes at five widths, mineral interactions, Home opening and scroll light. Reviewed desktop and phone renders.
- Commit: uncommitted.
- Status: uncommitted, waiting for the owner.
- Next: Owner review before publication.

## 2026-12-14 — Codex — published the combined archive UX and reading-position corrections

- Did: published the approved December 12 and 14 changes together. The 84 non-log files matched the verified copy. The previous deployment notes are included. Draft plans were left out.
- Commit: `3e9b0b0` Connect archive reading paths and fix scene, focus and history handoffs.
- Status: deployed on the owner's request. GitHub Pages run [49296620488](https://github.com/erdwmads/erdwmads.github.io/actions/runs/49296620488) passed both build and deploy.
- Checks: on the public site Edge loaded Home, Research, Returned samples and Origins. The keyboard link reached Methods (24 of 50 papers) and Tab focused search. The water–rock link opened paused at chapter 03, 27%. Stardust kept one inset note through four progress changes, then Hayabusa2 and OSIRIS-REx each loaded. Phone widths were emulated.
- Next: no pending deployment. Include this dated confirmation with the next authorized release.

## 2026-12-14 — Codex — local acceptance and reading-position fixes

- Did: verified the pending archive UX pass in isolated copies. Rebuilt the Stardust flyby caption from its current framing so inset notes do not accumulate. Synced Origins chapter steps after graphics loss, including phone strips. Preserved an explicit zero scroll position on reload and stopped Back from pulling a reader from the asteroid captions into the 3D stage. Made the shelf search landing focusable during soft navigation and restored the shelf position after filters have rebuilt the list. Preserved the previous release notes and the shared build.
- Checks: 686 unit tests, build, PPT export, site check, CSS audit (235,706 of 278,528 bytes), image audit (172 images), 18 distinct targeted Edge browser suites across the review and fixes, and the collections style snapshot (five pages in six theme/width combinations). Rechecked archive-reading, navigation-state and paper-shelf on the final build. No snapshot rewrite. Phone sizes emulated. No physical tablet or independent Claude Code sign-off.
- Commit: uncommitted.
- Status: uncommitted, waiting for the owner. Nothing deployed.
- Next: owner review and release decision for the combined December 12 and 14 work.

## 2026-12-12 — Codex — reading paths and scene handoffs

- Did: linked the research question, comparison, illustrative water–rock chapter, asteroid shapes and filtered references. Adjusted the two-row signature flight, Home and footer, method illustrations and status cues, photo return, CV and contact feedback. Aligned paired captions, clarified the Bennu figure locator and separated mission cues from touch hints. Added ten local stills from the existing scenes (371,046 bytes on disk) for Origins chapters 02–04 and two launches. Discard the outgoing image before changing sources to avoid a spurious desktop download on phones. Keep the still until the viewer paints, and the linked progress even during loading. No new measurements or changes to scientific status.
- Checks: isolated build, PPT export, site check, 686 unit tests, CSS audit (235,706 of 278,528 bytes), image audit, all five snapshot areas and 25 distinct targeted Edge browser suites across iterations. Final rerun of archive-reading, mission-reader-handoffs and scene-posters passed. Updated only research (Explore columns and key), features (paired captions and chapter strip), collections (shelf group counts) snapshots. Handsets were emulated.
- Commit: uncommitted.
- Status: uncommitted, waiting for the owner. No deployment.
- Next: independent read-only review by Claude Code in a separate copy. Include the new browser test, preview module and ten WebPs in that copy. Codex owns corrections.

## 2026-12-11 — Claude Code — `opening-cover` stops failing now and then

- Did: a side session of the comet entrance round fixed the browser test `opening-cover`, which failed now and then on its frozen-pixel check ("under the plate the field and the orrery cannot be seen", 1440 px). Cause, measured: the test freezes the page's animations (the browser's playback rate 0), then compares a shot with the FX field and the orrery shown against one with them hidden. Two frozen shots with nothing hidden matched exactly every time; but the repaint for the second shot can draw the scroll cue's gold bead (its `open-cue` translate, composited) a frame on, about a pixel lower, so 14 to 20 pixels differed at x 119 to 122, y 817 to 870 on 6 of 28 probed pages, in both themes, and nowhere else. The header brand plays no part. The fix is in the test only: the cue is hidden in both shots (the test asserts it is there to hide), and the field and the orrery are still compared over the whole window, now also over the few pixels under the cue. Pausing every animation through the page was not used: `pause()` and `play()` override a CSS animation's `animation-play-state`, so the following "the field and the orrery run again" check would pass even if the site never resumed them. No site CSS or JS changed; every effect stays. `scripts/README.md` does not describe the freeze and is unchanged.
- Checks (local, a fresh build of `05e1bf3` with this change, in the side session's own worktree on branch `claude/relaxed-kalam-62f462`): `opening-cover` passed 8 of 8 runs, while HEAD's version of the test, run alternately in the same 8 rounds, failed 3, each about 10 s in, where the frozen-pixel check runs (rerun alone, it failed there: 16 pixels against 0); the probe: 28 of 28 pages with 0 differing pixels once the cue is hidden in both shots; 684 unit tests pass; `git diff --check`. In a fresh worktree `mission-data-pack` fails until the two packed mission files have LF endings: git's CRLF conversion on checkout gives them CRLF, and the test compares bytes. The main checkout and CI have LF, so this is not a site fault. Brought into the main checkout unchanged with the comet entrance round; there `opening-cover` and `brand-mark` pass on the final build.
- Commit: see the dated line added after the push (together with the comet entrance).
- Status: published on the owner's "上線" (2026-12-11).
- Next: none.
- 2026-12-11: commit `22dbeea` Fly the brand grain out of Comet McNaught on Home (the comet entrance and the `opening-cover` test fix); deployed (run 48702593373, build and deploy succeeded). The live Home page loads `brand-mark.js?v=6fd91e0dfa`, which carries the counterclockwise curl, the counterclockwise spin, the 9 em guard and the continuous tail heading.

## 2026-12-11 — Claude Code — The brand grain flies out of Comet McNaught

- Did: the owner asked for something to fly out of the comet in Home's opening to the top-left corner ("能不能從這個彗星的地方飛出來點啥 然後到我的左上角"). On Home wider than 760 px the header's gold grain, the full stop of the drawn name, now leaves the head of Comet McNaught in the opening print as the name's last stroke ends: a soft glint, then up along the comet's tail, across the sky toward the corner and in over the name onto the stop, 2.3 s, once per browser session like the rest of the entrance (`brand-mark.js`). The head's place is read from the sky's `transform-origin`, which is where the print puts it. The grain waits up to 2.4 s for the print to show (its file loaded, its opacity up; Light develops it after the entrance dialog) and otherwise takes the old short arc: on every other page, on phones, with the head out of view or under the sheet rising as the page scrolls, with the sky faded, or with no picture (more contrast). Reduced motion and FX off lay the grain at once, as before; a change of window width during the flight lays it at once too. The path clears the tagline and the links with one header row (measured at 1280 to 1920 px); with two header rows it has to cross the links' row.
- Counterclockwise (owner, after the films: "彗星不是一個逆時針圈拖尾方向嗎 保持逆時針方向轉上去不是很美嗎"): the comet's tail curls counterclockwise into its head, but the first path went back up the tail and then turned the other way, and the grain spun clockwise. The grain now goes on from the head the way the tail comes in: heading a little below east, round a 4 em curl to the right of the head (dipping about 3 px below the head's height, above the horizon), up beside the tail, across the sky and in over the name, every turn to the left (about 265 degrees in all), and it spins counterclockwise. Measured at nine window sizes from 1200 to 2560 px: no right turn anywhere, clear of the tagline and the links with one header row (and now of the tagline at 820 px too); with two rows it still crosses the links' row. A wider arch from the head was tried and dropped: it crossed the tagline at every size.
- Third review (read-only, three angles, eleven agents, each finding checked by a sceptic) of the counterclockwise change, all fixed: with the head less than 9 em below the stop (only in a browser without scroll-driven animations, where the sky scrolls with the page) the climb would leave the curl at a corner, so the grain now takes the short arc there; the tail's heading wrapped from -180 to 180 degrees at the crest over the name, so for a frame or two the tail spun round and pointed ahead of the grain, visible on the short arc of every page (older than this round), and it now turns continuously; the new test checks read the flight's own keyframes, so a stalled frame on a busy machine cannot fail them; three comments and the dip figure (about 3 px below the head, not within 3 px) corrected.
- Review: an independent read-only review (nine agents, each finding checked by a sceptic) confirmed four points, all fixed: wait for the print's file to arrive, not only for its style; the short arc once the rising sheet covers the head; the code comment and `docs/ui-invariants.md` described the curve's handles as its path; the docs overstated the browser test's coverage.
- Tests: `brand-mark` now films the Home flight in Space at 1440 px (one header row) and Light at 1024 px (two rows): it starts within 4 px of the head, curls out to the right of the head above the horizon, never turns clockwise (some 265 degrees of left turn) and spins counterclockwise (these read from the flight's own keyframes, free of frame timing), comes in from beyond the end of the name and above it, lands within 1.5 px of the stop and leaves nothing behind; half an opening scrolled, it takes the short arc. `js-hooks` lists the two new selectors.
- Checks (local, final build with the counterclockwise path): build, PPT export (50 papers), site check, 684 unit tests, CSS lint (bundle 232,206 B, unchanged; the change is in JavaScript), `git diff --check`; browser: `brand-mark`, `home-opening` and `header-float` pass after the third review's fixes (and `shell-light` on the first path's build). On the build before the last fixes 16 of 17 Home and shell browser tests passed in a batch; `shell-light` failed there once on a nav hover and passes on its own (a busy-machine case).
- Second review (read-only, three angles, each finding checked by a sceptic) of the final diff: no fault in the code; three wording slips in this entry and `docs/ui-invariants.md`, fixed. It also found that `opening-cover` fails now and then with the old `brand-mark.js` too: the Home scroll cue's dot still moves about 1 px after the test freezes the page, so its two screenshots differ by a few pixels. Not caused by this round; fixed by a side session in the same publish (entry above).
- Films for the owner (Space and Light at 1440 x 900, real speed, as GIFs and long exposures of the path, first for the first path, then for the counterclockwise one) are in the session and in the local handoff folder.
- Commit: see the dated line added after the push.
- Status: published on the owner's "上線" (2026-12-11).
- Next: the owner sees it on the live site (once a browser session, so a new tab shows it again) and asks for changes if any.
- 2026-12-11: commit `22dbeea` Fly the brand grain out of Comet McNaught on Home (the comet entrance and the `opening-cover` test fix); deployed (run 48702593373, build and deploy succeeded). The live Home page loads `brand-mark.js?v=6fd91e0dfa`, which carries the counterclockwise curl, the counterclockwise spin, the 9 em guard and the continuous tail heading.

## 2026-12-09 — Claude Code — The four older browser failures

- Did: the owner agreed to fix the four browser tests that failed the same way before the reduction. Each cause was measured first. `evidence-status`: on phones the Home opening's photo credit was 11 px (since the phone poster, 2026-12-02), under the 12 px floor for any sentence; it now keeps the 12 px of every width (`pages/home-opening.css`). `home-sky-ease`: the comet's fade moved toward its goal by a share that grew with the frame's length, so one slow frame (100 ms) took 0.32 of it at once against the owner's "never more than a tenth"; no painted frame now moves it by more than 0.09 (`home-path.js`; a slow device sees the gentler fade too). `home-scroll-light`: the film hid every self-moving effect but the header's gold orbit trace (2026-12-02), which at 1504 x 900 runs across the name's top rows near scroll 900; with it the passes read 19.2 / 18.1 / 18.1 / 19.2, without it 18.071 each, so the film now hides it too. `interaction-stability`: the Origins scene is ready after about 2 s, but 7 s on a run's first, cold visit (the shaders compile once), past the test's 10 s on a busy machine; it now waits up to 30 s. An independent read-only review (four angles, each finding checked by a sceptic) found no fault in the fixes; on its notes the credit's size lives in one rule, `home-opening` now checks that the orbit trace waits over the opening (its comment promised it), and `docs/ui-invariants.md` and `scripts/README.md` record the frame cap and `home-scroll-light`.
- Checks (local): build, PPT export (50 papers), site check, 684 unit tests, CSS lint (bundle 232,206 B), `git diff --check`; browser: `evidence-status`, `home-sky-ease`, `home-scroll-light`, `interaction-stability` (all pages), `home-opening`, `home-poster` and `style-snapshot` pass. `home-opening` failed once in a batch on a row's first rise (a busy-machine case, AGENTS.md section 8) and passed three times on its own.
- Commit: see the dated line added after the push.
- Status: published on the owner's "上線" (2026-12-09).
- Next: none for these tests; a full browser run when the computer is idle would confirm the suite as a whole.
- 2026-12-09: commit `05e1bf3` Fix the four browser tests that failed before the reduction; deployed (run 48225516918, build and deploy succeeded). The live stylesheet gives the phone credit the base 12 px, and the live `home-path.js` carries the frame cap.

## 2026-12-08 — Claude Code — A much shorter site

- Did: the owner asked for the site to lose its clutter and repetition ("大幅降重") and chose the recommended scope. Removed: Home's academic timeline (the CV has it), its interest tags and the second copy of the affiliations (the lead under the name keeps them); Current Focus's methods, broader context and full title (the Analytical Pathway and the CV carry them); Research's contents bar, research atlas (button, note, hidden data, script, styles) and Project scope text (the Orgueil photograph stays beside the question); Returned samples' contents bar, the plate and masthead caveats, the second field-guide data note and the extra Bennu-grain caveats; Origins' second caveat sentence; Paper Shelf's "How the references connect"; the repeated camera line on Photography; "Continue exploring" on every page; the footer's long-term question (Home's opening says it) and its edition, type and build notes. The Orgueil vs returned samples comparison moved from Research to Returned samples as section 04; `research.html#comparison-title` forwards there. Research's Analytical Pathway intro is one sentence, its closing sentence folded into the status line ("a plan under discussion, not a checklist of completed results"), the masthead is shorter.
- Kept: CV, Contact, 404, `papers.ts`, the entrance, every page picture and its credit, the scientific guardrails (one comparison and parent-body statement per page, every model, literature and illustration label, the pathway statuses unchanged), and every effect type but one (below). Visible words: Home 412 → 278, Research 841 → 493, Origins 236 → 198, Photography 59 → 35; Returned samples 753 → 801 with the moved table; footers about 29 words shorter; Research's HTML 115 KB → 56 KB. CSS bundle 248,593 → 232,225 B.
- How: a mapped, two-pass cut, then tests, checks and docs brought in line (unit tests, style contracts, check-site, js-hooks, the CSS manifest and lint pins, `AGENTS.md`, `README.md`, `docs/ui-invariants.md` and the other docs), then four independent read-only reviews (guardrails and credits, effects against a build of `f925f37`, leftovers, completeness) and a fix pass. Two browser tests that only checked the removed parts were deleted (`research-flow-visual`, `research-workflow`); others moved to elements that still exist.
- Effect instances that left with the removed parts (each type survives elsewhere, except the first): the research atlas's steel chosen state (every other chosen state is brass; its deep shadow and scrim live on in the Origins sources dialog); the contents bar's Light sheen and phone shade; the Home timeline's hover depth; one keyword glint; the Onward arrow nudge (Home's Research arrow keeps it). The tokens of the removed parts stay in `00-tokens.css` as the record.
- Checks (local): build, PPT export (50 papers), site check, 684 unit tests, CSS lint, image audit, `git diff --check`; style snapshots re-recorded for shell, research, features and collections after review (heights only, plus the moved table and the emblem's unused text styles); full browser suite: 114 of 124 passed, and each failure was run again on its own and against the old build. Six were this round's: four tests still read the old layout (Playwright's click scrolling the sticky header's place into view, a colour read before its 360 ms fade ended, capitals from the kicker style, a fixed scroll offset now on a control), the Paper Shelf test still expected one Chronology paper (three since the shelf update), and on 320 px phones a jump to a Research section cut off a two-line kicker, now given room (`pages/research.css`); all six pass. Four fail the same way on a build of `f925f37`, so they predate this round and are left for a later round: `evidence-status` (a Home finding), `home-sky-ease` (one slow frame drops the Space sky by more than a tenth), `home-scroll-light` (the name's contrast spread 5.8 % at 900 px in Space at 1504 px), `interaction-stability` (an Origins finding). Before/after screenshots of Home, Research and Returned samples in both themes were shown to the owner in the session.
- Commit: see the dated line added after the push.
- Status: published on the owner's "上線" (2026-12-09).
- Next: Claude Code looks at the four older browser failures (owner, 2026-12-09). The owner kept all five choices ("Ok", 2026-12-09): the atlas's steel chosen state going; the closing note under the comparison table going (the two "What it cannot show" cells now say it); "Calibrated edition" leaving the footer; the laboratory emblem now standing alone under the portrait; Research keeping the Bennu backdrop with no comparison note on that page.
- 2026-12-09: commit `772d92e` Make the site much shorter; deployed (run 48210105873, build and deploy succeeded). The live Research page is 56 KB with no contents bar or atlas, and the comparison table is on Returned samples.

## 2026-12-07 — Claude Code — The Paper Shelf follows the thesis's references

- Did: the owner asked for the Paper Shelf to follow the papers the thesis cites. The thesis session sent its reference list as bibliographic data only (60 journal articles in five groups, state of 2026-12-06; no thesis text or results). Groups A–C (CI and Orgueil, returned samples; carbonates, chronology and fluids; low-temperature dolomite) held 19 papers the shelf lacked; they are added (31 → 50): King 2020, Yokoyama 2023, Miyahara 2026, Nakashima 2024, Wilson 2024, Sugawara 2024, Kita 2024, Libourel 2026, Zolotov 2012, Arvidson & Mackenzie 1999, Kaczmarek & Sibley 2011 and 2014, Kell-Duivestein 2019, Land 1998, Molnár 2021, Müller 2019, Pina 2020, Zhang 2012, Zvir 2021. Chronology now shelves two papers (and its filter shows three).
- Not added: groups D and E (dolomite crystal-structure papers and crystallographic software). The thesis session cautioned that listing them publicly would let readers infer unpublished methods and results; the editor agrees (the Analytical Pathway still marks single-crystal XRD as planned), so they stay off unless the owner decides otherwise. The seven shelf papers the thesis list does not name stay.
- How: every field from the publisher's Crossref record (print year, as for Leroux 2024); three noted exceptions follow the printed paper (Arvidson & Mackenzie's second author, two run-together words in Land's title, Sugawara's superscript mass numbers). Summaries were drafted from each abstract and checked by a second, independent reader; relevance lines are general literature context, shown on the site as "My reading". Also checked: the 31 existing entries still match Crossref, none corrected or retracted.
- Checks (local): build, PPT export (50 papers), site check, 698 unit tests, image audit, `git diff --check`; browser: paper-shelf (its chronology-filter count now comes from the data), paper-shelf-fallback and style-snapshot pass, with the collections baseline re-recorded for the taller shelf groups and wider group counts only.
- Commit: see the dated line added after the push.
- Status: published on the owner's "上線" (2026-12-07); groups D and E stay off the shelf.
- Next: the owner skims the "My reading" lines on the live shelf; the shelf is synced again from the thesis's references when the owner asks.
- 2026-12-07: commit `f925f37` Shelve the papers the thesis cites; deployed (run 47729850753, build and deploy succeeded). The live Paper Shelf reads "50 papers in 5 sections" and carries the new cards.

## 2026-12-07 — Claude Code — The CV's school places

- Did: on the owner's word, the two schools on the CV no longer say "Shanghai, China" but name the district: East China Model High School, "Jing'an District, Shanghai"; Shanghai Nanyang Model Junior High School, "Xuhui District, Shanghai" (`src/data/cv.ts`). The owner also asked for an English name of the primary school; no official one could be found (the school's site is not reachable from abroad), and the owner decided to leave the primary school off the CV.
- Checks (local): build, PPT export, site check, 698 unit tests, `git diff --check`; the CV page in the preview shows both lines.
- Commit: see the dated line added after the push.
- Status: published on the owner's "上線" (2026-12-07).
- Next: the owner reviews the CV on the live site.
- 2026-12-07: commit `1b2a7ec` Name the school districts on the CV; deployed (run 47717426955, build and deploy succeeded). The live CV shows both district lines and no "Shanghai, China".

## 2026-12-06 — Claude Code — A darker entrance

- Did: the owner asked for the entrance to stand on something darker than the grey-blue night ("直接黑一點"). It now has its own ground, `--obs-arrival-night` `#05070c` (was the night plates' `#0a0f1a`): the dialog, the first-paint style in `SiteShell.astro`, the scrollbar while the entrance holds, and the halos behind its words. Near-black rather than pure black (the editor's recommendation): a trace of the ink blue keeps the hand-over into Home's evening sky a dawn rather than a jump, and moving stars do not smear on black OLED pixels. The night plates elsewhere keep `#0a0f1a`. `docs/ui-invariants.md` and the page-width test follow (the Space track is no longer near the entrance's night, so that one assertion became a note).
- Checks (local): build, PPT export, site check, 698 unit tests, CSS lint (bundle 248,593 B), image audit, `git diff --check`; browser: arrival, arrival-focus, arrival-handover, arrival-performance, arrival-skip-icon, arrival-theme, arrival-veil, contrast, first-paint, page-width and every style-snapshot area pass. `home-opening` fails here and also on a clean `9f5d504` build (one pass, one fail), so it is a timing flake older than this change; `backdrop-contrast` failed twice in the full run on Research and passed alone (6/6 clean). Before/after screenshots of the entrance at three stages: local handoff folder, 2026-12-06.
- Commit: see the dated line added after the push.
- Status: published on the owner's "連 Codex 的一起上線" (2026-12-07), together with Codex's mission notebook test (entry below).
- Next: the owner reviews the entrance on the live site.
- 2026-12-07: commits `30af8a1` Check the mission notebook's first visit apart from rotation (Codex's test) and `e792621` Stand the entrance on a near-black night; deployed (run 47716422149, build and deploy succeeded). On the live site the entrance and the page behind it are `rgb(5, 7, 12)` at 1440 and 390 px, no page errors.

## 2026-12-04 — Codex — Mission notebook defaults and rotation

- Did: corrected the observation-workspaces browser test. Since `7c31c92`, the notebook uses the initial viewport width once. The test now checks fresh desktop and phone visits separately from resizing an open notebook or widening one the reader closed. It also checks that the phone model precedes the notes. On Origins the same test now operates the visible Local melting button on a phone.
- Checks in an independent copy: reproduced the original 1440 to 390 px failure on `9f5d504`; production build, PPT export and site check passed, along with 698 unit tests and all eight observation-workspaces / sample-missions browser tests, including keyboard focus across tablet rotation. The horizontal chapter swipe passed on its isolated rerun.
- Commit: uncommitted.
- Status: uncommitted, waiting for the owner.
- Next: await the owner's release instruction.
- 2026-12-07 (Claude Code): released by the owner ("連 Codex 的一起上線") and published with the darker entrance as its own commit; the SHA follows in the darker entrance's dated line.

## 2026-12-04 — Claude Code — The Research Log leaves the site

- Did: on the owner's "確定移除", after the thesis side had moved the Mission Log into its offline overview (24 entries and 98 originals, checked by the thesis side), the Research Log left the website. Checked first, read-only: the private source and the 98 originals are still in place; nothing in the thesis folder was changed.
- Removed: the header's Research Log gate; the public front door and the protected page, now noindex stubs that send `research-log.html` and `research-graduation.html` on to `research.html`; the encrypted payload; the 98 public Mission Log images and their 98 thumbnails; the lock, passkey, index and viewer scripts; `MissionLogShell`; the four Research Log stylesheets and their tokens; the compact Analytical Pathway (used only there); the two pages' backdrops (NEOWISE, November Meteors) and share cards; the publisher and its tests; `docs/research-passkey.md`.
- Changed: the research atlas is public-only (its Evidence group says the project's records are unpublished and not on the site); Home's Explore has four items; the photo wall's presentation keeps `mission-lightbox-open` as the shared viewer pause class; `check-site/archive.mjs` is now a retirement guard (stubs, no retired file, no Mission Log path under `src`, `public` or `dist`, no link to the old addresses); the docs (`AGENTS.md` included) no longer describe a Mission Log publish flow or carry the private paths; `docs/writing-style.md` is a retirement note. Mission Log, Mission Index and SOL leave the preserved concepts.
- Review: a read-only multi-agent review (runtime, markup and styles, privacy, tests and docs) found six small leftovers, all fixed: the atlas's label and source-link rules (they had lived in the deleted Mission Log stylesheet), three orphaned tokens, and stale text in the scripts README, the share-card provenance, the image audit and the browser runner. Privacy and runtime: nothing found.
- Checks (local): build, PPT export, site check, 698 unit tests, CSS lint (bundle 248,566 B, was 277,822), image audit, `git diff --check`; share cards re-derived byte-identical; style-snapshot: shell, research and collections re-recorded for the intended changes (tablet header without the gate column, Paper Shelf's Continue reading, 404's index of eight), core and features unchanged; browser: the 30 tests brought up to date plus backdrop-contrast, brand-mark and orbital-motion pass. Two tests needed fixes after their first run: `shell-light` (Research's first button now opens the atlas) and `accessible-names` (it had not learnt the drawn name of 2026-12-03). `observation-workspaces` fails here and on the live site alike (Now block).
- Commit: see the dated line added after the push.
- Status: published on the owner's "上線" (2026-12-04).
- Next: the owner reviews it on the live site.
- 2026-12-04: commit `9f5d504` Take the Research Log off the site; deployed (run 47287469950). On the live site `research-log.html` and `research-graduation.html` send readers to Research, the encrypted payload and the Mission Log images answer 404, the header has the eight links only at 1440, 1024 and 390 px, the research atlas shows its label styles, no page errors.

## 2026-12-04 — Claude Code — The big name in thin capitals

- Did: the owner found the big name on Home and the entrance plain ("特別微軟雅黑"). Fifteen lettering candidates (drawn and Georgia variants) were turned down ("不好看"); of twelve typeface directions the owner liked 7, thin widely spaced sans capitals ("7不錯"), allowed font downloads and left the face to Claude Code ("你決定"). Ten open-licence faces of that direction were compared in the real pages (Montserrat, Jost, Josefin Sans, Raleway, Lexend Exa, Saira, Michroma, Outfit, Red Hat Display; downloaded for the comparison only, none added to the site). Chosen: Montserrat at weight 200, tracking 0.26 em, capitals by CSS over the unchanged text; it is the site's own family, and its file already carries the thin weights, so `01-fonts.css` declares 100 to 800 and nothing is downloaded. The full stop is the header's gold grain at rest (`.name-grain`, sharing the grain rules in `components/brand-mark.css`). Home: 1.8 to 3.375 rem (phones 1.45 to 2.5 rem); the entrance: 0.78 of `--ed-name`. Share cards keep Georgia.
- Tests brought up to date: `typography` (Home's name in Montserrat), `experimental-folio` and `home-background` (the text, not the capitals `innerText` returns), `check-site` (the name's markup with the grain).
- Checks (local): 791 unit tests, build, PPT export, site check, CSS lint (bundle 277,822 B of 278,528), git diff --check; style-snapshot unchanged; browser: typography, experimental-folio, home-background, home-opening, home-poster, the arrival tests, arrival-veil and backdrop-contrast (both now hide the name's grain with the words, as the brand's), late-light, page-width, forced-colors, brand-mark, first-paint. home-sky-ease fails here and on the live site alike (a fast-scroll frame drops the sky by 0.11 to 0.14 of a 0.10 limit); not this change.
- Commit: see the dated line added after the push.
- Status: published on the owner's "上線" (2026-12-04).
- Next: the owner reviews it on the live site.
- 2026-12-04: commit `29edf07` Set the big name in thin, widely spaced capitals; deployed (run 47244935594). On the live site Home's name and the entrance title are Montserrat 200 capitals with the grain, at 1440 and 390 px, no page errors.

## 2026-12-03 — Claude Code — The drawn name in the header

- Did: the owner asked for an original signature-style name, compared 38 drafts and then three variants of one ("疾筆尖峰", tightened, with three ways of drawing the I), and chose B: "B 不错……做进网站然后上线". The header's "I. Mads Lieu" is now drawn in one fast hand slanted 25° (the I's cap turning down at a sharp peak like the M's, a foot tick, "Mads" and "Lieu" each in one stroke, a long L looping below the line, a tick for the i's dot), and the gold rhombic grain stays its full stop between the I and the M. A mark designed for the site, not the owner's handwriting. Two inline SVGs in the name's colour on the text's baseline (`src/data/brand-signature.ts`, `SiteHeader.astro`), the heading glow as a filter (`--obs-heading-ink`), named "I. Mads Lieu" as an image. The once-a-session entrance now writes the name stroke by stroke (about 1.5 s), then the grain flies in over it and lands as the stop; the arc is lifted over the taller name. Quiet modes, soft navigation and phone Home's poster show it at once (phone Home without the write-on). The tablet header's first row grew from 47 to 66 px for the name's 39 px (header 137 px, `--header-clearance` with it). Docs: Brand Mark and R1 in `docs/ui-invariants.md`, the READMEs.
- Budgets: brand-mark.css 6 KB (was 5); CSS bundle 277,618 B of 278,528.
- Tests brought up to date: `home-shell` (the markup), `js-hooks` (`.brand__ink`, `html.brand-unwritten`), `header-float`, `site-control-clearance` and `style-contract` (the 137 px tablet header; the brand's seen text reads the drawn name by its label), `check-site` (comment).
- Checks (local): 791 unit tests, build, PPT export, site check, CSS lint, git diff --check; browser: brand-mark (rewritten for the drawn name and the write-on), style-snapshot (shell re-recorded for the intended sizes; the other five areas unchanged), site-header, header-float, header-transition, home-poster, phone-menu, typography, late-light, backdrop-contrast, reading-ui, site-control-clearance, forced-colors, navigation-beam, first-paint, arrival-handover, mission-final, navigation-state, observatory, site-audit, page-alignment.
- Also published: the single header underline (entry below).
- Commit: see the dated line added after the push.
- Status: published on the owner's "做进网站然后上线" (2026-12-03).
- Next: the owner reviews it on the live site; its size can grow if the owner wants more presence.
- 2026-12-03: commit `bf3e5be` Draw the header's name as a signature and write it on the entrance; deployed (run 47014815088). On the live site the header carries the drawn name at 1440, 1024 (header 137 px) and 390 px, named "I. Mads Lieu", no page errors.

## 2026-12-02 — Claude Code — One underline under the current header link

- Did: the owner's screen recording (Origins, then the header's Paper Shelf, zoomed in on the links) showed two brass lines under the current link. The resting rule (`.nav__links a::before`) had been lifted to 6 px above the link's foot on 2026-11-29 while the beam that `observatory-interactions.js` lays on the current link rests 5 px up with its 2 px border, so at rest they lay 3 px apart. The rule is back at 3 px, on the beam, as before that change; `navigation-beam.browser` now checks that beam and rule lie on one line. The other movements in the recording are the designed effects (the orbit trace along the header's foot, a meteor, the gold trace of a header navigation).
- Checks (local): 791 unit tests, build, PPT export, site check, CSS lint, git diff --check; browser: navigation-beam, style-snapshot, forced-colors, reading-ui, header-transition, site-header.
- Commit: uncommitted.
- Status: uncommitted, waiting for the owner.
- Next: "上線".
- 2026-12-03: published together with the drawn name (entry above), on the owner's "上线".

## 2026-12-02 — Claude Code — Phone menu items in turn

- Did: the owner asked that the phone menu's items come in one after another from the top and leave the same way, like the lab site's menu. Opening, each item fades in and settles 6 px, 30 ms after the one before in reading order, with a short pause at the divider, the tagline last (about 0.6 s). Closing from Menu, Escape or a link, they leave in the same order two times faster while `html.mobile-nav-closing` keeps the sheet shown, inert and, on phone Home, on its solid ground; the sheet folds once the last has gone (a second at most), also after a link's soft navigation has shown the next page. An item still coming in leaves from where it is. Reduced motion, a wider window, a page shown again and reopening fold or open at once. Files: `components/header.css`, `pages/home-opening.css`, `site-header.js`, the unit, browser and style-contract tests, R5 in `docs/ui-invariants.md`, the READMEs.
- Review: three reviewers, each finding checked by a verifier, confirmed four: a link's soft navigation folded the sheet before its lower items had left; closing while the items were still coming in flashed the unseen ones whole (the first fix read them after the open class had gone, which cancels their animations; the new browser case caught it); the stale-close guard and the CSS side of the script's link were untested. All fixed. Four findings were refuted.
- Tests brought up to date: `observatory.browser` and `site-audit.browser` still expected the header in the flow on phone Home, which floats over the poster since `16881e8` (R1); `home-shell` pinned the old wording of the menu's labels.
- Budgets: header.css 21,250 B, its budget raised from 19 to 21 KB; CSS bundle 277,226 B of the 272 KB cap (278,528 B).
- Checks (local): 791 unit tests, build, PPT export, site check, CSS lint, git diff --check; browser: phone-menu, site-header, header-float, observatory, site-audit, home-poster, style-snapshot and the 20 other menu-related tests pass; interaction-stability failed twice on Origins in long, loaded runs and passes on its own (10/10).
- Commit: `399027e` Let the phone menu's items come and leave in turn.
- Status: deployed (run 46814324350) on the owner's "上線" (2026-12-02); checked on the live site at 390 px: the items come and leave in turn on Home and Research, Escape leaves the focus on Menu, reduced motion opens and folds at once, no page errors.
- Next: the owner tries it on a phone.

## 2026-12-02 — Claude Code — Brand mark, phone Home poster and four drawn illustrations

- Did: the owner asked for a mark that is more than the name, liked six animated prototypes and approved the plan ("都照建議"). Built in four worktrees and merged here:
  - Brand mark: "I. Mads Lieu" stays in Georgia; its full stop is a gold rhombic grain (a rhomb at dolomite's cleavage angle, 73.75°). Once a session, on the first page shown, it flies in on a short arc with a fine dust tail and lands as the stop; on phone Home it waits until the brand has come back over the poster. Hover and keyboard focus sweep a dark extinction band across the name (never below 40 %). Reduced motion, FX off and low power keep it still. New favicons (SVG, 32 px, ICO, touch icon) from `scripts/derive-favicons.mjs`. On phones the tagline moves to the foot of the open menu; the bar is 77 px.
  - Phone Home: direction A, a full-bleed poster of the comet, the name below the horizon, the credit small at the lower right, a quiet floating header whose brand returns once the opening is passed; the poster lifts and dissolves as the sheet rises (CSS scroll-driven). Desktop and tablet are unchanged.
  - Illustrations, each captioned "Illustration · not a measurement": Kikuchi bands at the EBSD step and a reciprocal lattice at the single-grain XRD step (schematic, neither is dolomite or data), a twinning cleavage rhombohedron beside Current Focus, dust accretion at the start of Origins. Pathway statuses and pinned wording are unchanged.
  - Merging: Origins from 761 to 1199 px puts the accretion on Scientific context's row, so the intro keeps its height (stacked over the plate it added about 100 px); the phone bar's 77 px replaces the poster's 104 px threshold.
  - Also: the Paper Shelf tests read the shelf's size from its source (they still expected 11 papers), and whole-site-content now expects the header's Paper Shelf to reopen the whole shelf (the owner's rule of 2026-11-30); mineral-interactions.js tolerates a soft-navigation event without detail.
- Review: four independent reviewers and a verifier each (merge, browser scripts, CSS and themes, science and privacy) confirmed 16 findings, all fixed: the accretion could stay empty when scrolled away during its first seconds; the open phone menu on Home let the page show through and scrolled the bar 30 px; in forced colours the phone credit covered the question; the phone Home stop showed during the brand's fade-in and then hopped; a quiet tap left the crystal's tone on; the opening's edge rule ignored a rotation across 760 px; and docs and comments (the grain is a rhomb at dolomite's cleavage angle, not a cleavage face; the cap history; the tablet placement; the site map; the hooks table). Two findings were refuted.
- Budgets: CSS bundle 275,900 B, so the cap goes from 260 to 272 KB (278,528 B). The owner left the figure to Claude Code ("你决定"): 272 KB holds the bundle with 2.6 KB to spare and cuts no effect; tokens 34 KB, header 19 KB, Home opening 26 KB, Origins page 3 KB; new brand-mark, method-figure, living-crystal and accretion stylesheets.
- Checks (local): 783 unit tests, build, PPT export, site check, CSS lint, image audit, favicon check, git diff --check; the related browser tests and all six style snapshot areas (shell, research and features re-recorded for the intended changes).
- Commit: `16881e8` Add the rhomb-grain brand mark, the phone Home poster and four drawn illustrations.
- Status: deployed (run 46798633920) on the owner's "上線" (2026-12-02); checked on the live site: the grain in the header, the phone Home poster, both Research illustrations with their captions, the crystal on Home, the accretion on Origins, the new favicon, no page errors.
- Next: the owner reviews it on the live site; the photo wall when the photographs come.

## 2026-12-02 — Claude Code — Mission Log 022–024 and the lab link on Contact

- Did: three Mission Log entries drafted in the private source, in English and Japanese, from the owner's records of October and November: an EBSD session (27 October), the FIB preparation of a block at Waseda (29–30 October) and its single-crystal X-ray diffraction at The University of Tokyo (11–12 November). Eight display images (instruments with no one in them, two FIB-SEM images, the mounted block and the diffractometer's centring camera), their originals backed up in the private archive, thumbnails derived; the 26 older thumbnails the derivation re-encoded were restored to their committed bytes. Contact names the Mikouchi Laboratory with a link to its site, as the Mineralogy Laboratory is linked. The owner asked for no captions on the photo wall.
- Published: the owner ran `scripts/publish-mission-log.ps1 -CheckLeaks` (24 entries, round trip verified, no leaks). Windows refused the script until `-ExecutionPolicy Bypass` was added for that one run, so README.md, docs/content-workflow.md and the script's examples now carry it. Scratch files holding entry or thesis text were deleted.
- Checks: 757 unit tests (repo); build, PPT export, site check and image audit (98 Mission Log display images within the limits) in a separate copy; the style snapshots after the Contact change.
- Commit: `10b4a12` Add Mission Log 022-024 and link the Mikouchi Laboratory on Contact.
- Status: deployed (run 46725368880); the live archive matches the published file and Contact carries the link.
- Next: whether the public Analytical Pathway statuses change is the owner's decision.

## 2026-12-02 — Claude Code — Home's comet dissolves on a fast scroll

- Did: the owner saw the Home comet vanish when scrolling fast. Measured on the live site: at 150 px a frame its scroll-linked fade went from full to nothing in three frames. Where the sky is fixed (wider than 760 px, motion allowed) home-path.js now eases its opacity toward the scroll's value (200 ms time constant; `html.home-sky-eased` takes the CSS fade off): a fast scroll dissolves it over about half a second, a slow one is followed closely, a jump sets it at once; phones, reduced motion and no script keep the CSS. The lift still follows the scroll. pages/home-opening.css budget raised from 19 to 20 KB for the override (19,803 B; bundle 264,041 B of 266,240). New home-sky-ease.browser; home-scroll-light no longer asks the sky for one opacity per scroll, and its film hands the sky back to the CSS fade (it measures the path). Recorded in ui-invariants.md.
- Checks, in a separate copy: 757 unit tests (repo), build, site check, CSS lint; home-sky-ease, opening-cover, backdrop-fade, home-comet-tablet, page-width, home-background, arrival-theme and phone-menu pass. home-scroll-light's film fails at scroll 900 (name 6.4 % above, spread 5.8 %) with and without this change and on the live site, the gap Codex noted on 2026-11-30; with those two limits eased the rest passes. home-opening's jump timing failure is as in the round below.
- Commit: `d9deb6e` Lead every entrance into Space and let Home's comet dissolve on a fast scroll.
- Status: deployed (run 46718846312); on the live site the comet takes about half a second to dissolve on a fast scroll.
- Next: owner review on the live site; the film's gap at scroll 900 is still open for separate review.

## 2026-12-02 — Claude Code — The entrance leads into Space

- Did: the owner found that a visitor whose saved choice was Light came out of the entrance into Light. Now every entrance leads into Space and saves it: the inline opener switches the page under the opaque dialog when it opens the entrance (before the deferred theme.js reads the choice), and a replay asks theme.js to switch (`mads:set-theme`) as the dialog opens. A switch to Light after the entrance stands for the session; with no entrance the saved choice stays. New arrival-theme.browser; recorded in ui-invariants.md (Theme Behavior). Also fixed the imprint's middle dot in arrival.browser, garbled by Claude Code's own edit in `8ec001e`.
- Checks, in a separate copy: 757 unit tests (repo), build, site check, CSS lint; arrival-theme, arrival, arrival-focus, arrival-handover, arrival-skip-icon, first-paint and backdrop-fade pass. home-opening fails at "rows reached at a jump show at once" here and against the live site (`19b11f5`) alike, and passes with a longer wait after the jump: a timing failure on this machine, not this change (the test sets the entrance as already played).
- Commit: `d9deb6e` Lead every entrance into Space and let Home's comet dissolve on a fast scroll.
- Status: deployed (run 46718846312); the live entrance opener saves Space.
- Next: the photo wall when the owner sends photographs.

## 2026-12-02 — Claude Code — Home's open phone menu covered by the comet's sky

- Did: on phones the Home sky reaches 98 px up under the header; with the menu open the header grows in the flow, the reach lands inside the sheet, and the sky (in main, painted later) covered its last lines. Home's header now stays raised above main whether the menu is open or closed (pages/home-opening.css). New phone-menu.browser opens the menu on every page at 390 px, both themes, two heights, and fails if anything of the page paints over an item (it fails on the live site before this fix).
- Checks, in a separate copy: 756 unit tests (repo), build, site check, CSS lint; phone-menu, home-opening, home-background, shell-light, site-header and every style-snapshot area pass.
- Commit: `19b11f5` Shelve twenty papers read and keep Home's open phone menu above the comet sky (with the Paper Shelf round).
- Status: deployed (run 46710241818); the live stylesheet carries the raised header.
- Next: the owner decided against rebuilding the phone menu as an overlay sheet; the guard test stays.

## 2026-11-30 — Codex — Keep the Home comet steady on touch tablets

- Did: sized the comet plate and its horizontal anchor from the same stable viewport used by the opening, including the outgoing plate during navigation. Kept the existing two prints, scroll motion and light effects.
- Checks: reproduced a 64 px rescale with Chromium mobile emulation before the fix. Verified the stable framing in landscape and portrait, both themes, reduced motion and touch scrolling. The independent build, unit tests, site check and CSS audit passed. The separate desktop name-brightness test measured 5.8% variation at the same scroll position in the old and fixed versions (limit 5%); left for separate review.
- Commit: `9054a8f` Keep the home comet steady as tablet browser controls move.
- Status: deployed (run 46417035063).
- Next: owner review on the physical tablet.

## 2026-11-30 — Claude Code — Twenty papers added to the Paper Shelf

- Did: added the papers from the owner's literature folder that were not yet shelved, 11 to 31: dolomite structure and formation (Shen 2013, 2014; Németh 2021; Malone 1996; Raudsepp 2022; Liu 2019; Zheng 2021; Kim 2023), CI and Orgueil (Gounelle & Zolensky 2014; Fredriksson & Kerridge 1988; Morlok 2006; Barrat 2012; Tomeoka & Buseck 1988; Lodders 2025; Viennet 2025), Ryugu and Bennu (Ito 2022; Leroux 2024; Imae 2024) and methods (Kogure 2003; Mikouchi 2022). Every bibliographic field from the Crossref record of the DOI; two titles follow the printed paper (noted in the file header). Summaries are literature; no relevance line states a result of the owner's own work. Not added, for want of a Crossref DOI: Reeder & Wenk 1983 and Miser et al. 1987 (American Mineralogist), Kogure et al. 2026 (JaLC DOI only), two LPSC abstracts and a Rigaku Journal course note.
- Tests: paper-shelf.browser now takes its counts from src/data/papers.ts and holds the phone shelf to a per-paper height budget; style snapshots re-recorded where the shelf grew (collections) and where they were stale since the Returned samples rename and Home's Now: line (shell, research).
- Checks, in a separate copy: 756 unit tests (repo), build, PPT export (31 papers), site check, CSS lint; paper-shelf, paper-shelf-fallback, research-review, page-width and every style-snapshot area pass. Rechecked on 2026-12-02 with Codex’s `9054a8f` and the phone menu fix together: 756 unit tests, build, PPT export, site check, CSS lint (bundle 263,823 B); phone-menu, home-comet-tablet, paper-shelf, paper-shelf-fallback and home-opening (the last on a second run, a busy-machine failure) pass.
- Commit: `19b11f5` Shelve twenty papers read and keep Home's open phone menu above the comet sky.
- Status: deployed (run 46710241818); the live shelf shows 31 papers.
- Next: the photo wall, when the owner sends photographs.

## 2026-11-30 — Codex — Mission close-ups, flyby timing and header transitions

- Did: computed the Earth flyby minimum per mission and made it inspectable; blended the launch and reentry sky with altitude; handed focus between the mobile overview and chapter; moved inset captions below both models; separated landing and later recovery at Woomera and in Utah. Header feedback now starts at the activated control, even on Home or a rapid reselect; the perimeter uses transform animations and the new page fades in once.
- Checks in an independent copy: all 756 unit tests, production build, PPT-data export, site check and CSS audit passed. Compared actual pixels at all six 30 km crossings, checked all three landing endpoints, both themes, 320/390 px mobile controls, and the header trace along the right and bottom screen edges. The features style snapshot matched. The production CSS bundle is 263,784 bytes.
- Commit: `d64f462` Refine mission flybys, atmospheric transitions and the header gold trace.
- Status: deployed at `d64f462` (run 46366115344). The four earlier Claude fixes remain intact.
- Next: owner review on the public site.

## 2026-11-30 — Codex — Live mission player review

- Did: reviewed all 28 mission chapters on the released 7c31c92 on desktop and emulated touch. Reproduced the flyby status window, sky colour change at 30 km, mobile overview navigation, close-up caption coverage and recovery presentation. Cold mission switching and six automatic chapter handovers passed.
- Commit: review only.
- Status: reported to the owner. Supporting measurements and screenshots are in the local handoff.
- Next: owner can prioritise these findings separately from the four Claude items already listed in Now.

## 2026-11-30 — Claude Code — Four items from Codex's second review

- Did: the photograph viewer closes onto a tile brought into view first, so after stepping to a later photograph the focus lands on a visible tile (observatory-interactions.js); Paper Shelf's search, filters and Copy reference wait hidden, keeping their place, until paper-shelf.js runs them, and every card's search text carries its DOI, so a bare DOI, a doi: reference or a https://doi.org/ link finds the paper; a shared mission link opens with its chapter heading under the header and the model below it on a fresh load (legacy-navigation.js; the player's own scroll to the top of the section is removed from sample-missions/loader.js).
- Checks, in a separate copy (the shared dist/ untouched): 744 unit tests (repo), build, site check, CSS lint (bundle 263,600 B); browser tests photo-return-focus, paper-shelf-fallback and the new mission-link case of 
avigation-state pass here and fail against the live 7c31c92; 20 related tests (photo, paper shelf, navigation, sample missions, Stardust, Returned samples) pass. Back to a mission link keeps the text being read; its pixel offset moves as the mission section settles, here and on the live site.
- Commit: `9406584` Return focus to a visible photo, let the shelf read without its script, open mission links at their chapter, find papers by DOI.
- Status: deployed (run 46361783986); checked live: the shelf controls ship hidden with the DOI placeholder, the new navigation and viewer code is served.
- Next: none.

## 2026-11-30 — Codex — Publish Stardust collection and Earth return

- Did: published the approved collection, aerogel capture, stowage, capsule separation and Utah recovery. Includes asteroid-mission corrections, launch staging, Returned Samples reading order and the four second-review player fixes.
- Commit: `7c31c92` Complete Stardust sample return and fix mission player observations.
- Status: deployed (run 46355733224). All 744 unit tests, isolated build, PPT data export, site checks, CSS lint and 17 browser suites passed. Live Edge confirmed Wild 2 capture, carrier diversion, ground recovery and the Bennu range cue.
- Next: the next review batch belongs to Claude Code as recorded in Now.

## 2026-11-30 — Codex — Mission observations and narrow-screen controls

- Did: cleared prior mission readouts, vectors and trajectory sources on loading or failure. Bennu departure now describes the journey home and all instantaneous range cues use the same radial speed. Narrow screens show three text rows. The notebook takes its initial state from width and preserves manual choices and focus across rotation.
- Checks: 744 unit tests, an isolated 12-page build, PPT export, site validation and CSS lint passed. The new four-case Edge regression and 14 existing browser suites passed. The features snapshot changed only on Returned Samples at 390 px in Light and Space. CSS bundle: 263,600 of 266,240 bytes.
- Commit: uncommitted.
- Status: uncommitted, waiting for the owner.
- Next: release on owner approval. The eight-file diff and separate batch lists are in the local handoff, mission-review-fixes/交接.md.

## 2026-11-30 — Claude Code — Fixes from the whole-site review

- Did: Origins on phones puts the chapter's steps in a strip under the scene, so a tapped step and the scene stay on screen together (the list stays in the chapter text from 761 px); Space at the end replays like Play; Back and a reload return to the chapter, progress and view left, paused, written once into the history entry on leaving; the GPU cleanup runs a frame after the next page is in place. Soft navigation: a reload keeps the reading position, a section link on another page focuses that section's heading, robots and JSON-LD follow the page, and the header's Paper Shelf reopens the whole shelf after a search. The 404 page names its files from the root, so it works at any depth (src/lib/rooted.ts). Home has a line Now: Dolomite in Orgueil CI1 → after the affiliations; the opening is unchanged.
- Measured first: leaving a loaded Origins in Edge on this computer (Iris Xe, reduced motion) gave a 200–225 ms frame, 100–150 ms of it Origins' cleanup inside the swap; the 1.3 s of the review was not reproduced.
- Checks: 742 unit tests, build, site check, CSS lint (bundle 263,248 B); new browser tests 
avigation-state and origins-phone-steps pass here and fail on the old build; 23 related browser tests pass (four only when re-run alone on a quiet machine); origins-continuity now expects the restored view.
- Commit: `c155536` Fix where readers land: Origins on phones, reload and Back, section focus, the deep 404.
- Status: deployed (run 46353065852); checked live: the deep 404 links `/assets/css/site.css` and `/index.html`, Home shows the `Now:` line, Origins carries the step strip.
- Next: after this, the photo-viewer focus on close, the Paper Shelf fallback without its script, a shared mission link opening at its chapter on a fresh load, and DOI search on the shelf (from Codex's second review).
## 2026-11-30 — Codex — Follow-up review of the public site

- Did: reproduced six issues in a separate build, including stale flyby readings across missions, inconsistent Bennu departure cues, overlapping mission names at narrow widths and gallery focus outside the viewport. Tested shared views, tablet rotation and paper search. Evidence and design recommendations are in site-review-followup/第二輪審查.md in the local handoff folder.
- Commit: uncommitted. Review only.
- Status: audit complete.
- Next: correct the two mission readouts first, then address narrow layouts and keyboard focus.

## 2026-11-30 — Codex — Returned Samples mobile contents and asteroid plates

- Did: moved the existing text contents before the two photographs on phones, in document order. On tablets it follows the photographs and on desktop the plates remain beside the introduction. Both captions explicitly identify the asteroid, with the mission credits and comparison-material statements retained. No new image asset.
- Checks: the new browser regression failed on the old phone layout and passed after the change. Keyboard traversal, no-JavaScript links, sticky contents, wide layouts and the Stardust player passed in the independent build, along with 741 unit tests, site and CSS checks. The feature snapshot changed only for the Returned Samples masthead and plate pair.
- Commit: uncommitted.
- Status: uncommitted, waiting for the owner.
- Next: ship with Stardust phase 2 when the owner requests publication.

## 2026-11-30 — Codex — Whole-site interaction and design review

- Did: audited 11 page views across six layout and theme configurations. Reproduced mobile Origins feedback and history issues, lost reading position after reload, misplaced keyboard focus on a cross-page anchor, and nested 404 paths. The handoff report is whole-site-review/全站審查.md.
- Checks: 741 unit tests and 14 selected browser suites passed in the separate copy, with one entrance-focus retry. The nested 404 path was also verified on the published site.
- Commit: uncommitted (review record only).
- Status: review complete, findings delivered for prioritisation.

## 2026-11-30 — Codex — H-IIA and Atlas V launch separations

- Did: checked four release events per launcher in the local player. Corrected Atlas V's singular solid booster caption, named each upper stage, attached the release label to the departing spacecraft, and removed a pause in the illustrative drift of spent hardware.
- Checks: 741 unit tests, build, PPT export, site and CSS checks passed in the independent copy. The flight-frames and Stardust browser suites passed, including all eight release labels and rewind on desktop and phone layouts. Two 12-frame sheets are in the local handoff folder.
- Commit: uncommitted.
- Status: waiting for the owner’s release decision.

## 2026-11-30 — Codex — Visible launch separations

- Did: replaced disappearing Delta II motors, core and fairing with continuously separating meshes. The close-up holds the stack in frame until the parts clear. The three launch chapters allocate more screen time to separation, preserve their mission event order and support reverse scrubbing. Stardust reaches parking orbit in this chapter. Relative drift and rotation are illustrative.
- Checks: 737 unit tests, standalone build, PPT export, site check and CSS audit passed. Flight frames, mission continuity and the Stardust browser suite passed. The final desktop and phone run checks part labels on all three missions and scrubs back across each release. Before and after frame sheets are in the local handoff folder.
- Commit: uncommitted.
- Status: uncommitted, waiting for the owner.
- Next: publish the local changes on the owner's instruction.

## 2026-11-30 — Codex — Stardust dust capture and Utah return

- Did: extended the player to seven Stardust chapters with a deployable collector, a scrub-linked aerogel section, sealing, separate carrier and capsule tracks, two parachutes and Utah recovery. Corrected Hayabusa2 antennas, sampling geometry, OSIRIS-REx TAG and entry timing, and two close-encounter interpolations. The player identifies estimated and illustrated motion.
- Checks: 733 unit tests, build, PPT export, site check, CSS audit, image inventory and 21 mission and flight browser scripts passed in independent copies. Recorded the Returned samples snapshot across six theme and width combinations and compared Origins. The handoff, full file list and visual checks are in STARDUST_PHASE2.md.
- Commit: uncommitted.
- Status: uncommitted, waiting for the owner.
- Next: publish upon the owner's instruction. The local handoff lists optional measured terrain, spacecraft details and real-phone performance work.

## 2026-11-30 — Claude Code — The entrance closes softly; Home's name comes out of the dark

- Did: the owner saw the Home name, the navigation and the scrollbar appear all at once when the entrance ended. Home's name, imprint and question now rise from 0 after an entrance (`html.cosmic-arrival-seen`; a plain load still starts them at half strength for the LCP); Skip and Escape fade the entrance out over 500 ms before it closes (at once with reduced motion); the root scrollbar returns in the gutter's night and turns to the theme over 700 ms, which also softens the Light-theme strip that waited for the owner. `pages/home-opening.css` budget 18 to 19 KB.
- Checks: 718 unit tests, the CSS lint, the site check, and nine entrance, Home and scrollbar browser tests (`arrival` and `page-width` now expect the fades).
- Commit: "Fade the entrance out on Skip and bring Home's name and scrollbar in softly" (hash in `git log`).
- Status: pushed on the owner's 上線.
## 2026-11-30 — Claude Code — Shared maintainer guide and this log

- Did: wrote `AGENTS.md`, the shared rules and site map that Codex reads directly and Claude Code imports through its local `CLAUDE.md`, and this log, filled in from 2026-09-01 to `6bf93d1`. Machine paths moved to the untracked `AGENTS.local.md`. The local handoff note was frozen with a pointer here.
- Decided (the owner delegated all four, "你決定"): publish the guide; git now ignores `CLAUDE.md`, `AGENTS.local.md` and `docs/design-study/`; the older local paths in the docs stay, because the publisher's default and the generated image inventory carry the same path and git history keeps it; the leftover rebuild worktrees and the merged branch `claude/modeling-animation-improvements` are removed.
- Commit: `e96fd92` Add a shared maintainer guide and log for Codex and Claude Code.
- Status: deployed on the owner's delegation (run 46301176470: build and deploy succeeded).

## 2026-11-30 — Codex — Stardust phase 1 (Returned samples)

- Did: started from `286468a` on the owner's plan A. The Ryugu & Bennu page becomes "Returned samples" with the same URL and chapter links; a general mission picker; Stardust's first three chapters (launch, Earth gravity assist, Wild 2 flyby) with official models and sources; regression checks. Codex reports 718 unit tests, 22 mission browser tests (also re-run in isolation), the CSS lint, the image audit and the normal and strict site checks passing; 39 requests on a cold start of the default mission, as at the baseline; the two older mission canvases identical pixel for pixel. Report: `2026-11-30/codex/STARDUST_PHASE1.md` in the local handoff folder.
- Commit: `6bf93d1` Add Stardust and comet Wild 2 as a third returned-sample mission (phase 1); 49 files, committed and pushed by Claude Code at the owner's request.
- Status: deployed (run 46300461625).
- Next: the owner reviews it on the live site and decides on phase 2 (aerogel cross-section, collector stowing, return capsule).

## 2026-11-30 — Claude Code — Entrance hand-over, Skip arrow, name shade

- Did: the entrance hands over to the page without a stall or flash; the Space scrollbar takes the theme's colours; Skip's arrow is drawn from the first frame. Then the top-right corner of Home's name shade was rounded. Handed the active-editor role to Codex for Stardust and Wild 2.
- Commit: `286468a` Smooth the entrance hand-over and draw the Skip arrow from the first frame; `d235e82` Round the top-right corner of Home's name shade.
- Status: deployed (runs 46291762416 and 46299111175).
- Next: the Light-theme scrollbar strip at the end of the entrance waits for the owner.

## 2026-11-29 — Claude Code — Entrance veil, hover fades, one page width, Home set-in

- Did: the entrance title no longer lies on a dark box (the dust passes behind it); pointer light now fades in over 240 ms and out over 360 ms instead of popping; the root keeps its scrollbar so the page never changes width; Home's blocks come out of the dark once as they are reached.
- Commit: `d1fd016` Fix the entrance veil, hover pops, scrollbar jump and Home set-in.
- Status: deployed (run 46247234728).

## 2026-11-25 to 2026-11-29 — Claude Code — Fusion, de-box pass, comet opening, a sky for every page

- Did: the owner asked to fuse version 1's layouts with the restored effects ("1 and 3"), then to drop the boxes in favour of the lab site's language (light pools, fading hairlines, text controls), and on 2026-11-28 to bring back the gold labels. Home opens on a comet plate; every page has its own backdrop picture and share card. The formal thesis title set by the owner on 2026-11-26 went into `src/data/project.mjs` and `src/data/cv.ts`. The stylesheet cap was raised by the owner to 260 KB.
- Commit: `982c56d` Open Home with a comet and give each page its own sky (217 files).
- Status: deployed (run 46160726234).

## 2026-11-25 — Claude Code — Old effects restored on Folio 2046

- Did: after previews of three versions (old site, rebuild without effects, rebuild with effects) the owner chose the effects version: the fixed backdrops, pointer light, glow and metal faces, the translucent floating header, and the other effects of the last old version that the rebuild lacked. The old site is kept as the tag `old-site-backup` (`2f20d7e`).
- Commit: `5aaef9e` Restore the old site's visual effects on the Folio 2046 edition.
- Status: deployed (run 45547523718).
- Next: the owner still had to unlock the Mission Log on the rebuilt site to check it.

## 2026-11-18 — Claude Code — Folio 2046 rebuild

- Did: rewrote all styles as `src/styles/folio/` (replacing `public/assets/css/`), renamed the shell `SiteShell.astro` and moved the legacy page fragments into Astro pages and data files. Content, scientific wording, the encrypted Mission Log flow, the Content Security Policy, the 3-D scenes and soft navigation stayed the same. The owner then asked for every old effect back; an inventory of the old site's effects followed, and the owner raised the stylesheet cap step by step (145, 150, 170, 200 KB) so that no effect is cut.
- Commit: `68bd552` Rebuild the site as the Folio 2046 edition.
- Status: deployed (run 44125236984).

## 2026-11-05 — Claude Code — Ink & Brass palette

- Did: three palette directions were built and compared; the owner chose "Ink & Brass" (colour changes only; specification in `docs/ui-invariants.md`). A full redesign ("Folio 2046") was proposed next.
- Commit: `2f20d7e` Adopt the Ink & Brass palette.
- Status: deployed (run 41975941868).

## 2026-10-28 — Claude Code — Site review, rounds two and three

- Did: structure and design (project facts in one source, `src/data/project.mjs`; Research and Research Log; Home and navigation; evidence tags; Paper Shelf; Photography) and engineering (dead code removed, soft-navigation lifecycle, automatic script versions, 3-D loaded on demand, an Origins worker, the Content Security Policy with an external-request guard, the style snapshot, one render-blocking stylesheet). The first deploy failed because a unit test read the untracked `CLAUDE.md`, which CI does not have; `fe19a00` runs that comparison only where the file exists.
- Commit: `cde9fa0` Restructure research pages and clean up the site engineering (rounds two and three); `fe19a00` Compare the question with CLAUDE.md only where that local file exists.
- Status: deployed (run 40649482817).

## 2026-10-27 — Claude Code — Site review, round one

- Did: bugs, speed, wording and accessibility: the phone lightbox guard, soft-navigation page classes, no layout shift in the phone header, a passphrase check in the publisher, faster Photography and Home opening, Mission Log images resized with metadata stripped, calibrated public wording, CI running every unit test. The research proposal PDF was withdrawn from the public site (a decision the owner delegated). The first deploy failed because a data-pack test could not reproduce the committed data on Node 22; `4d94b83` moved CI and `engines` to Node 24.
- Commit: `412c262` Fix site-wide bugs, speed, wording and accessibility (round one); `4d94b83` Run CI on Node 24.
- Status: deployed (run 40523307912).

## 2026-10-24 — Claude Code — Mission Log 012–021, phone scrolling

- Did: ten Mission Log entries (012–021) drafted from the owner's records, checked by the owner and added to the private source; the owner published the encrypted archive (21 entries) with 28 display images and thumbnails. On phones, leaving a 3-D view's Explore mode no longer traps page scrolling.
- Commit: `766eb1b` Keep page scrolling free on phones after exploring a 3D view; `d8cb99f` Add Mission Log 012-021.
- Status: deployed (run 39997014662).
- Next: `planetary-label-touch` fails on days when the Mercury and Venus labels sit close together (it failed before this change too).

## 2026-10-09 — Claude Code — Astromineralogy and Planetology

- Did: the research field became "Astromineralogy · Planetology · Meteoritics", replacing "Cosmic Mineralogy" in the preserved concepts at the owner's request.
- Commit: `e1f9637` Name the research field Astromineralogy and Planetology.
- Status: deployed (run 37799358652).

## 2026-09-29 to 2026-09-30 — Claude Code — Academic name, ORCID iD, contact address

- Did: on 2026-09-29 an earlier form of the academic name, the ORCID iD, a new contact address (shown only in obfuscated form) and one wording of the affiliation; on 2026-09-30 the final signature I. Mads Lieu (Home shows the full name Ioong Mads Lieu with its pronunciation; the name is set in Georgia; JSON-LD names).
- Commit: `4f303ee` (2026-09-29, superseded the next day); `adf4d94` Adopt the academic signature I. Mads Lieu.
- Status: deployed (runs 36576151788 and 36634175025).

## 2026-09-28 — Claude Code — Section guide; mission, field guide and Origins improvements

- Did: redesigned the "On this page" section guide and fixed two hover conflicts. Then twelve improvements to the modelled missions, the planetary field guide and Origins (among them the Bennu shape model from OLA v20), and the thesis title synced with the thesis cover of that time. The second change went through https://github.com/erdwmads/erdwmads.github.io/pull/1, merged fast-forward.
- Commit: `e1e169e` Redesign the section guide and keep controls and records quiet on hover; `a86e929` Improve the modelled mission, field-guide and Origins animations; sync the thesis title.
- Status: deployed (runs 36372103655 and 36442181577).

## 2026-09-25 — Claude Code — Ryugu & Bennu page, lighter CSS and models, touch targets

- Did: the sample-return missions, field guide and published microscopy moved from Research to their own page, `ryugu-bennu.html` (old anchors forward); the CSS files merged at build time; the Ryugu model as a lossless GLB; phone readability; the contact address no longer in plain HTML; a scripts index. Then 44 px touch targets in the workspaces, and the browser tests brought up to date (34 outdated tests updated or retired).
- Commit: `8d592d6` Split Ryugu & Bennu into its own page and slim the site's CSS and models; `4e14512` Enlarge workspace touch targets and bring the browser tests up to date.
- Status: deployed (runs 36073650061 and 36099892590).

## 2026-09-21 — Claude Code — Joined; backgrounds, 404 and SEO

- Did: a read-only check of the repository and a site review; the owner switched GitHub Pages to deploy from GitHub Actions. Then WebP backgrounds, a 404 page, SEO metadata and enforceable audits; `.claude/` ignored. The owner accepted that Mission Log images are not protected by the encryption. The same day Codex wrote the coordination protocol in the local handoff note.
- Commit: `be10de7` Lighten site backgrounds, add 404 and SEO metadata, and make audits enforceable.
- Status: deployed (run 35576043208).

## 2026-09-14 — Codex — Reading flow, observation workspaces, passkey unlock

- Did: refined the site's reading flow and the source-backed observation workspaces; added an encrypted passkey unlock for the Research Log, then restored the Home layout and backgrounds and made passkey failures identifiable without exposing credentials.
- Commit: `972dc30`, `2f02d9c` Add encrypted passkey unlock for the Research Log, `64c792c`, `d86b1e1`.
- Status: on `main`; `d86b1e1` was the shared baseline when joint maintenance began.

## 2026-09-09 to 2026-09-11 — Codex — Arrival, Origins study, mission trajectories

- Did: launched the cosmic arrival with immersive effects on by default (`b8ab393`); refined lighting and mission progress; published the approved four-chapter Origins study and moved it to its own page; published the refined site with source-backed asteroid mission experiences; refined mission trajectories, physical models and interaction.
- Commit: `b8ab393`, `d2b7de2`, `ef691ca`, `78a0914`, `000abf8`, `07d8855`, `3eb55ca`, `ae863b4`.
- Status: on `main`.

## 2026-09-06 to 2026-09-08 — Codex — Observatory interface, planetary explorer, typography

- Did: the observatory interface with the photo flight and the research scale journey; Orgueil and Ryugu comparisons; the planetary explorer and a refined Origins experience; a Mission Log entry (encrypted); unified Mission Log layouts; prism buttons, locally hosted type and the original Montserrat.
- Commit: `6c8ef8c`, `1413980`, `1b3e962`, `0f40fc0`, `d06afad`, `3335216`, `a6b3fe1`, `7486dce`.
- Status: on `main`.

## 2026-09-01 — Codex — Theme toggle and ambient particles

- Did: the theme toggle stays responsive after navigation; ambient particles stay continuous in Edge.
- Commit: `b8658cc`, `dc76774`.
- Status: on `main`.
