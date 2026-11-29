// Home's path below the opening (owner, 2026-11-28: the Home opening, direction A). A page script (data-page-script,
// getPageScripts("home") in src/data/site.ts), so soft navigation runs it again whenever it opens Home.
// 1. Set-ins: the path's words and pictures (who, Current Focus, Explore, the timeline) come out of the dark once, part
//    by part, as they are first reached (owner, 2026-11-29: "no pre-appearance at all"; the name and the portrait had
//    shown bright at the foot of the window, then dimmed and brightened again). With a script, motion and FX,
//    pages/home-opening.css holds each block at 0 from the first paint; this script then holds each part of every block
//    not in the window at 0 instead (data-path-part="wait", by an animation, so no transition of the part's own runs)
//    and lets the block itself show (data-path="ready"), so its ground (the who block's shade pool, the hairlines)
//    comes in with the scroll like everything else and never darkens what is already showing. As a part's top reaches
//    88 % of the window it rises 18 px from 0 (800 ms, 70 ms after the one before it in the same step, at most 8
//    steps; the caption number's hairline draws), once, and never dims afterwards. A block already in the window when
//    the script runs (a fragment, a position restored by soft navigation) shows at once (data-path="open"), as do the
//    parts of a block brought in at a jump (find-in-page or a fragment link: a part first seen in the upper half of the
//    window), a block that takes focus or that a fragment link names, everything for print, and everything under
//    reduced motion, low power, FX off or forced colours.
// 2. Where scroll-driven animations do not run (reduced motion, or no support), the header's band, its orbit trace,
//    the running head and the reading beam still wait while the name is in the lower two thirds of the window: one
//    observer flips html[data-home-opening] ("in" or "out", an instant change; pages/home-opening.css and the owners
//    of those effects read it), so the band is back before the name could pass under the header.
// 3. While the opening's sky covers the whole window (fixed over it, opaque, with no feathering mask), the FX field and
//    the orrery under it pause: an observer reports it to power-manager.js (mads:cover), which pauses them as when the
//    page is idle, and they resume as soon as any of the window shows past the sky. Nothing on the sky pauses.
(() => {
  const root = document.documentElement;
  const state = window.madsHomePath || (window.madsHomePath = {});
  const cover = (covered) => {
    if (state.covered === covered) return;
    state.covered = covered;
    dispatchEvent(new CustomEvent("mads:cover", { detail: { covered } }));
  };
  const stop = () => {
    state.setIns?.disconnect();
    state.setIns = state.release = state.releaseAll = undefined;
    state.edge?.disconnect();
    state.cover?.disconnect();
    state.recheckCover = undefined;
    cover(false);
    delete root.dataset.homeOpening;
  };
  stop();
  if (!state.bound) {
    state.bound = true;
    addEventListener("mads:soft-nav-before-swap", stop);
    // After a soft navigation main has faded in: the sky may cover the window now.
    addEventListener("mads:soft-nav-end", () => state.recheckCover?.());
    // The backdrop cross-fade (legacy-navigation.js) has brought the sky up to full strength.
    addEventListener("mads:backdrop-fade-end", () => state.recheckCover?.());
    // A held block shows at once when it takes focus or a fragment link names it, and every block does for print, when
    // FX goes off or when the motion preference changes.
    addEventListener("focusin", (event) => state.release?.(event.target));
    addEventListener("hashchange", () => { try { state.release?.(document.getElementById(decodeURIComponent(location.hash.slice(1)))); } catch {} });
    addEventListener("beforeprint", () => state.releaseAll?.());
    addEventListener("mads:fx-state", (event) => { if (event.detail?.enabled === false) state.releaseAll?.(); });
    matchMedia("screen and (prefers-reduced-motion: no-preference) and (forced-colors: none)").addEventListener?.("change", () => state.releaseAll?.());
  }
  if (!document.body.classList.contains("ui-page-home") || !("IntersectionObserver" in window)) return;

  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  // The conditions of the hold in pages/home-opening.css, plus low power and FX off.
  const motion = matchMedia("screen and (prefers-reduced-motion: no-preference) and (forced-colors: none)");
  const fades = () => motion.matches && !root.classList.contains("mads-power-low") && !root.classList.contains("ambient-fx-disabled");
  const ease = "cubic-bezier(.2, .7, .2, 1)";
  const blocks = new Map([
    [".home-title", ".home-title .kicker, .home-title .masthead__meta, .home-lead, .home-interests, .home-keywords, .home-actions, .identity-links, .home-portrait, .home-affiliation"],
    [".current-focus-section", ".current-focus-section > :not(dl), .focus-list > div"],
    [".home-explore", ".home-explore > :not(ol), .home-explore-list > li"],
    [".home-timeline", ".home-timeline > :not(ul), .home-timeline-list > li"]
  ]);
  const partsOf = new Map();

  const sky = document.querySelector(".home-opening__sky");
  if (sky) {
    let last = null;
    const opaque = (element) => { const style = getComputedStyle(element); return style.opacity === "1" && style.visibility === "visible"; };
    state.recheckCover = () => {
      const area = last?.rootBounds, seen = last?.intersectionRect;
      const style = getComputedStyle(sky);
      cover(!!(last?.isIntersecting && area && seen.left <= area.left + 1 && seen.top <= area.top + 1 && seen.right >= area.right - 1 &&
        seen.bottom >= area.bottom - 1 && opaque(sky) && (style.maskImage || style.webkitMaskImage || "none") === "none" &&
        sky.closest("main") && opaque(sky.closest("main"))));
    };
    // Fine steps near a full window, so the pause ends within a pixel or two of the sky starting to lift.
    state.cover = new IntersectionObserver((entries) => {
      last = entries[entries.length - 1];
      state.recheckCover?.();
    }, { threshold: [0, ...Array.from({ length: 51 }, (_, index) => Math.min(1, .9 + index / 500))] });
    state.cover.observe(sky);
  }

  function setIn(part, index) {
    // The rise settles a little before the fade ends, so the words never sit lower and brighter on the sheet than at rest.
    part.animate([{ opacity: 0, translate: "0 18px" }, { translate: "0 0", offset: .8 }, { opacity: 1, translate: "0 0" }], { duration: 800, delay: Math.min(index, 7) * 70, easing: ease, fill: "backwards" });
    const number = part.matches(".kicker") && part.querySelector(".folio-section__number");
    if (number) number.animate([{ scale: "0 1" }, { scale: "1 1" }], { pseudoElement: "::after", duration: 900, delay: 160, easing: "cubic-bezier(.6, 0, .2, 1)", fill: "backwards" });
  }

  // Parts waiting in the dark, each held at 0 by an animation; let go once, gently (rising from 0) or at once.
  const waits = new Map();
  const hold = (part) => { part.dataset.pathPart = "wait"; waits.set(part, part.animate({ opacity: [0, 0] }, { duration: 1, fill: "forwards" })); };
  const release = (parts, gently) => {
    let index = 0;
    for (const part of parts) {
      const waiting = waits.get(part);
      if (!waiting) continue;
      state.setIns?.unobserve(part);
      if (gently(part) && fades()) setIn(part, index++);
      waiting.cancel();
      waits.delete(part);
      delete part.dataset.pathPart;
    }
  };
  state.release = (target) => {
    const block = target?.closest?.('[data-path="ready"]');
    if (block) release([...block.querySelectorAll(partsOf.get(block))], () => false);
  };
  state.releaseAll = () => release([...waits.keys()], () => false);
  let hashed = null;
  try { if (location.hash) hashed = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch {}

  const held = fades();
  if (held) {
    state.setIns = new IntersectionObserver((entries) => {
      const reached = entries.filter((entry) => entry.isIntersecting);
      if (!reached.length) return;
      // A block with a part first seen in the upper half of the window was reached at a jump: what of it shows, shows at once.
      const jumped = new Set(reached.filter(({ boundingClientRect: { top } }) => top >= 0 && top < innerHeight * .5).map((entry) => entry.target.closest("[data-path]")));
      const parts = reached.map((entry) => entry.target);
      release(parts.sort((a, b) => a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1), (part) => !jumped.has(part.closest("[data-path]")));
    }, { rootMargin: "0px 0px -12% 0px" });
  }
  for (const [selector, parts] of blocks) {
    const block = document.querySelector(selector);
    if (!block) continue;
    partsOf.set(block, parts);
    // Run again over the same page (a test): what has come out stays out, and parts still waiting keep waiting.
    if (block.dataset.path === "ready" || block.dataset.path === "open") {
      block.querySelectorAll('[data-path-part="wait"]').forEach((part) => {
        part.getAnimations().forEach((animation) => { if (animation.constructor === Animation) animation.cancel(); });
        delete part.dataset.pathPart;
        if (held) { hold(part); state.setIns.observe(part); }
      });
      continue;
    }
    const rect = block.getBoundingClientRect();
    if (!held || (rect.top < innerHeight && rect.bottom > 0) || block.contains(hashed)) { block.dataset.path = "open"; continue; }
    block.querySelectorAll(parts).forEach((part) => { hold(part); state.setIns.observe(part); });
    block.dataset.path = "ready";
  }

  const name = document.querySelector("#home-name");
  const driven = CSS.supports("animation-timeline: scroll()") && !reduced();
  if (!name || driven) return;
  state.edge = new IntersectionObserver(([entry]) => {
    root.dataset.homeOpening = entry.isIntersecting ? "in" : "out";
  }, { rootMargin: "-35% 0px 0px 0px" });
  state.edge.observe(name);
})();
