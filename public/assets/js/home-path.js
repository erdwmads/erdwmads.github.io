// Home's path below the opening (owner, 2026-11-28: the Home opening, direction A). A page script (data-page-script,
// getPageScripts("home") in src/data/site.ts), so soft navigation runs it again whenever it opens Home.
// 1. Set-ins: the path's words and pictures (who, Current Focus, Explore) come out of the dark once, part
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
//    of those effects read it), so the band is back before the name could pass under the header. On phones it turns
//    "out" as the name's top reaches the floating bar, and the bar's brand and ground come back then.
// 3. While the opening's sky covers the whole window (fixed over it, opaque, with no feathering mask), the FX field and
//    the orrery under it pause: an observer reports it to power-manager.js (mads:cover), which pauses them as when the
//    page is idle, and they resume as soon as any of the window shows past the sky. Nothing on the sky pauses.
// 4. Where the sky is fixed and scroll-driven (wider than 760 px, motion allowed), its lift follows the scroll and its
//    fade follows it through an easing (owner, 2026-12-02: on a fast scroll the comet vanished, in two or three frames):
//    the opacity eases toward the scroll's value (full down to 58 % of the opening's height, gone at its height, as the
//    scroll-linked fade was) with a 200 ms time constant, so a fast scroll lets the comet dissolve over about half a
//    second while a slow one is followed closely. No painted frame moves it by more than a tenth, so a slow frame (a
//    busy machine, a slow device) cannot take a third of it at once (2026-12-09). A jump (one scroll of more than one
//    and a half openings: find-in-page, a fragment, a restored position) sets it at once. html.home-sky-eased takes
//    the scroll-linked fade off (pages/home-opening.css), so without this script that fade stands.
// 5. The comet print shows only whole (owner, 2026-12-23: on a slow network it painted from one corner): the stylesheet
//    asks for it with the first styles and holds it unseen; once an Image of the same address has decoded,
//    html[data-home-print] lets it develop. The other theme or window size may ask for another file, which is held in
//    the same way unless it has been here before. On a soft navigation to Home a print whole within 800 ms comes with
//    the page's own cross-fade, without a development of its own ("now"). A failed download is tried again, four times.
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
    state.edgeStop?.();
    state.edgeStop = undefined;
    state.cover?.disconnect();
    state.recheckCover = undefined;
    state.skyStop?.();
    state.skyStop = undefined;
    cover(false);
    delete root.dataset.homeOpening;
  };
  stop();
  const prints = state.prints || (state.prints = new Map());
  state.develop = () => {
    const sky = document.querySelector(".home-opening__sky");
    const print = sky?.offsetWidth ? getComputedStyle(sky, "::before") : null;
    const url = print && print.display !== "none" ? /url\(["']?([^"')]+)/.exec(print.backgroundImage)?.[1] : undefined;
    if (url && url === state.print) return;
    // Away from Home a change forgets the print, so Home asks again on the way back.
    state.print = url;
    const arrived = root.classList.contains("mads-soft-nav-active") || root.dataset.backdropFade ? performance.now() : -Infinity;
    const show = () => { if (state.print === url) root.dataset.homePrint = performance.now() - arrived < 800 ? "now" : "whole"; };
    if (!url || !prints.has(url)) delete root.dataset.homePrint;
    if (!url) return;
    if (prints.has(url)) { show(); return; }
    const load = (attempt) => {
      const image = new Image();
      image.src = url;
      image.decode().catch((error) => { if (!image.naturalWidth) throw error; }).then(() => { prints.set(url, image); show(); }, () => {
        if (state.print === url && attempt < 5) setTimeout(load, attempt * 2000, attempt + 1);
        else if (state.print === url) state.print = undefined;
      });
    };
    load(1);
  };
  state.develop();
  if (!state.bound) {
    state.bound = true;
    new MutationObserver(() => state.develop()).observe(root, { attributes: true, attributeFilter: ["data-theme", "data-theme-space"] });
    // The media queries that choose the print's file, or no print at all, in pages/home-opening.css.
    for (const query of ["(max-width: 760px)", "(min-height: 1000px), (min-resolution: 1.5dppx) and (min-height: 700px)", "(prefers-contrast: more)", "(forced-colors: active)"]) matchMedia(query).addEventListener?.("change", () => state.develop());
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
    [".home-title", ".home-title .kicker, .home-title .masthead__meta, .home-lead, .home-interests, .home-actions, .identity-links, .home-portrait, .home-affiliation"],
    [".current-focus-section", ".current-focus-section > :not(dl), .focus-list > div"],
    [".home-explore", ".home-explore > :not(ol), .home-explore-list > li"]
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
  const opening = sky?.closest(".home-opening");
  if (sky && opening && CSS.supports("animation-timeline: scroll()")) {
    const TAU = 200, STEP = .09; // under a tenth with room for the four-decimal rounding of the painted value
    const wide = matchMedia("(min-width: 761px)");
    let shown = 1, frame = 0, then = 0, lastY = scrollY;
    const eased = () => wide.matches && !reduced();
    const height = () => opening.getBoundingClientRect().height || 1;
    const goal = () => Math.min(1, Math.max(0, (height() - scrollY) / (height() * .42)));
    const paint = () => { sky.style.opacity = String(+shown.toFixed(4)); sky.style.visibility = shown === 0 ? "hidden" : ""; };
    const settle = () => { cancelAnimationFrame(frame); frame = 0; then = 0; shown = goal(); paint(); state.recheckCover?.(); };
    const tick = (time) => {
      frame = 0;
      const target = goal(), dt = Math.min(100, Math.max(0, time - then));
      then = time;
      shown += Math.max(-STEP, Math.min(STEP, (target - shown) * (1 - Math.exp(-dt / TAU))));
      if (Math.abs(target - shown) < .003) shown = target;
      paint();
      if (shown !== target) frame = requestAnimationFrame(tick);
      else { then = 0; state.recheckCover?.(); }
    };
    const follow = () => {
      if (!eased()) return;
      const y = scrollY, jump = Math.abs(y - lastY) > height() * 1.5;
      lastY = y;
      if (jump) settle();
      else if (!frame) { then ||= performance.now(); frame = requestAnimationFrame(tick); }
    };
    // Wide and moving: the script eases the fade; narrow (the sky scrolls with its opening) or reduced: CSS alone.
    const mode = () => {
      cancelAnimationFrame(frame); frame = 0; then = 0; lastY = scrollY;
      if (eased()) { root.classList.add("home-sky-eased"); settle(); }
      else { root.classList.remove("home-sky-eased"); sky.style.removeProperty("opacity"); sky.style.removeProperty("visibility"); }
    };
    const media = [wide, matchMedia("(prefers-reduced-motion: reduce)")];
    addEventListener("scroll", follow, { passive: true });
    addEventListener("resize", follow, { passive: true });
    media.forEach((query) => query.addEventListener?.("change", mode));
    mode();
    state.skyStop = () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", follow);
      removeEventListener("resize", follow);
      media.forEach((query) => query.removeEventListener?.("change", mode));
      root.classList.remove("home-sky-eased");
      sky.style.removeProperty("opacity");
      sky.style.removeProperty("visibility");
    };
  }
  if (!name || driven) return;
  // Phones: "out" as the name's top reaches the floating bar's foot (77 px: the name and Menu), so the bar's brand and ground are back
  // before the name passes under it; wider: once it has left the lower two thirds, so the band is back first.
  // The rule follows the width, so a rotation across 760 px takes the other one.
  const edgeMedia = matchMedia("(max-width: 760px)");
  const watchEdge = () => {
    state.edge?.disconnect();
    const narrow = edgeMedia.matches;
    state.edge = new IntersectionObserver(([entry]) => {
      const shown = narrow ? entry.boundingClientRect.top >= (entry.rootBounds?.top ?? 77) - 1 : entry.isIntersecting;
      root.dataset.homeOpening = shown ? "in" : "out";
    }, narrow ? { rootMargin: "-77px 0px 0px 0px", threshold: [0, 1] } : { rootMargin: "-35% 0px 0px 0px" });
    state.edge.observe(name);
  };
  edgeMedia.addEventListener?.("change", watchEdge);
  state.edgeStop = () => edgeMedia.removeEventListener?.("change", watchEdge);
  watchEdge();
})();
