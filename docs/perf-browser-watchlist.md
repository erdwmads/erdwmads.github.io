# Performance And Browser Watchlist

The main technical risk in this site is rendering complexity, not JavaScript syntax. The site uses fixed layers (the ambient FX and the Interface 2046 HUD), animations and 3D scenes. Since the November 2026 rebuild it has no `backdrop-filter` (the CSS lint bans it), no fixed background images and no override layers. Refactors should keep reducing compositor work.

## Current Stable Ambient Baseline

Treat the current stable ambient baseline as:

```text
ambient_fx_toggle_lightmode_skin
on top of ambient_fx_toggle_stable_bottom
on top of ambient_fx_toggle_low_power
with DOM ambient restored
```

(Until 2026-12-04 it also named the disabled mobile Mission Log lightbox, which left the site with the Research Log.)

## Ambient Rules

- FX default: see "Ambient FX" in `docs/ui-invariants.md` (on for desktop; off at 760px and below and with reduced motion).
- Create the ambient DOM layer only when enabled.
- Remove the layer when disabled.
- Pause timers when the document is hidden.
- Keep dust and pebble positions re-seeded per animation cycle.
- Meteors should enter from offscreen and exit offscreen.
- The orbital solar-system layer is part of FX and must not exist in the DOM while FX is off.
- The orbital layer moves by compositor-only transform animations (one Web Animation per planet and label track in `interface-2046.js`); do not go back to per-frame `left`/`top` or custom-property writes, which cost a style recalculation and layout every frame.
- Mobile/coarse-pointer views must not create the orbital layer, scroll HUD, or research coordinates panel.

Current particle/cadence values:

- desktop dust: 122
- desktop pebble: 20
- desktop meteor interval: 1900 ms
- mobile dust: 88
- mobile pebble: 14
- mobile meteor interval: 2600 ms

If power or heat remains a problem, reduce counts and cadence before redesigning the visual identity.

## Edge White Block History

Microsoft Edge has shown white rectangular tile artifacts around page close/teardown. Several mitigation directions are risky:

- Edge-only mask/observer logic can lock the opening screen.
- closing-frame ambient non-painting mitigations may not fully solve the issue.
- canvas fallback can make ambient dust/pebbles/meteors disappear.

Current practical policy:

- FX defaults follow `docs/ui-invariants.md` (FX has been on by default on desktop since b8ab393); changing the default is the owner's decision, not an Edge workaround
- use small, targeted Edge teardown guards
- do not let teardown guards affect the normal exit of the home arrival screen (the older entry gate is retired)
- test opening screen, normal ambient visibility, mobile image behavior, and close-frame behavior together

## Refactor Direction

The sustainable fix is to reduce rendering load:

- few fixed layers: the Bennu backdrop, the graticule over it (the old site's body::after, now html::after) and the header band (pseudo-elements, static, kept on their own compositing layer in Edge) are the only ones besides the FX field and the Interface 2046 layer, as many as the old site had; add no others
- no `backdrop-filter` surfaces beyond the lint's allow-list (`blurAllowList` in `scripts/lib/css-lint.mjs`: only where the old site rendered a live blur in Edge, the CV education date chips); fall back to a translucent face if Edge shows white blocks or smearing
- fewer always-running animations
- structured content rendered into static HTML
- smaller CSS: each file stays within the budget in its header, inside the one bundle (see "Stylesheet Ownership" in `docs/ui-invariants.md` before splitting it per page)

The site already runs on Astro with TypeScript and JSON/ES module data files; keep moving content into those rather than rendering it at runtime. The goal is not a dynamic app. The goal is a cleaner static site that GitHub Pages can serve reliably.

## Asset Budget Notes

- All stylesheets, every file in `src/styles/folio/`, ship as one render-blocking request, `assets/css/site.css`: 147,515 bytes whitespace-minified and about 27 KB gzip on 2026-11-18 with the effects (141,804 bytes and about 25 KB gzip on 2026-11-17), down from about 543 KB and 76 KB gzip before the rebuild (117 KB gzip across 16 separate requests before bundling). The lint's cap is 260 KB minified; the rebuild planned 100 KB, the owner raised it to 145 KB on 2026-11-17 to keep the reviewed design, to 150 KB on 2026-11-18 for the first four effects, to 170 KB the same day for all of the old site's effects, to 200 KB so that the size never removes one, and to 260 KB on 2026-11-25 for version 1's layouts carrying every effect.
- Until a 3D scene is ready, its stage shows a still WebP poster from `public/assets/img/posters/` (at most 140 KB at 1600 px, 60 KB at 640 px), so the scenes no longer open on an empty box.
- The Ryugu shape model ships as `ryugu.glb` (0.6 MB) instead of the 2.6 MB OBJ. It is an exact float32 re-encoding; `restoreFacetedShape` rebuilds the OBJ loader's geometry bit for bit.
- The comparison workspaces (sample-return missions, planetary field guide, published microscopy) live on `ryugu-bennu.html`, and `src/scripts/feature-loader.js` imports each heavy feature only on a page that contains it, so the Research page does not load three.js or the shape models.

Run `npm run audit:css:check` after any CSS change; it fails if a file exceeds the budget in its header, breaks the specificity or `!important` rules, or the minified bundle passes 272 KB. `npm run audit:css` without `--check` reports every file's size against its budget. A budget changes only through its header and the pinned table in `scripts/lib/css-lint.mjs` together (see `src/styles/folio/README.md`). Loading performance is probed by `node scripts/lib/perf-probe.mjs --compare` against `docs/perf-baseline.json` (LCP and CLS at 390 and 1440 px; see `scripts/README.md`).
