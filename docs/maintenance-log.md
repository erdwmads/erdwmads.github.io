# Maintenance Log

The one live record of who changed the site, for Codex, Claude Code and the owner. The rules for writing it are in section 4 of `AGENTS.md`. Newest entries first; never rewrite an old one.

The repository is public: no Mission Log text, private data, local paths, email addresses or passphrases here. Long reports stay in the local handoff folder (see `AGENTS.local.md`) and are named here by file.

Until 2026-11-30 the agents kept this record in a local handoff note outside the repository. That note is frozen as an archive; the entries from 2026-09-01 to 2026-11-30 below summarise it and the git history. For anything earlier, see `git log`.

## Now

- Updated: 2026-11-30 by Claude Code (after Codex).
- Active editor: Codex, based on e96fd92 (mission baseline 6bf93d1). Implement Stardust collector, capture and Earth return, then verified Hayabusa2 and OSIRIS-REx science corrections.
- Reserved: mission components, sample-missions scenes/data/physics, mission asset sources, mission tests, trajectory tooling and the Returned samples feature snapshot. Claude Code's entrance/Home round is committed (entry below); its files are free again.
- Live site: `main` = `origin/main` with the entrance fade-in (entry below) on top of `e96fd92` (maintainer guide) and Stardust phase 1 `6bf93d1`.
- Stardust phase 1 (built by Codex) was published at the owner's request so that it can be reviewed on the live site.
- Waiting for the owner:
  - Phase 2 approved for local implementation. Publication awaits the owner.
  - Deferred ideas, not started: Talks & Posters, a favicon, a Japanese edition.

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
