// The brand's mark (owner, 2026-12-02): the full stop of "I. Mads Lieu" is a small gold rhombic grain, a rhomb at
// dolomite's cleavage angle (src/components/SiteHeader.astro, src/styles/folio/components/brand-mark.css). A shell script: it runs
// once per document and keeps running across soft navigation, which never replays the entrance.
// 1. Entrance, once a browser session on the first page shown: site-header.js, inline before the first paint, sets
//    html.brand-landing when it has not played, FX is on and motion is allowed, so the grain waits off its place (a
//    CSS fallback brings it back after 8 s if this script never runs). This script takes over (html.brand-waiting),
//    waits until the entrance dialog has closed (html.cosmic-arrival-active) and the page is shown, then flies the
//    grain in on a short arc over the name with a fine fading dust tail of a few striae; it lands as the full stop
//    with a soft glint. The name stays fully readable. Reduced motion, low power, FX off, a brand that is hidden or out
//    of view, or a soft navigation first leave the grain at rest; on phone Home, whose poster hides the brand, the
//    flight waits until the brand has come back. Three small elements animated by WAAPI, removed on
//    landing: nothing animates at rest.
// 2. Hover and keyboard focus: extinction under crossed polars. A dark band sweeps across the name once, left to
//    right (.brand.is-sweeping, a mask in brand-mark.css), luminance only and never below 40 % of the name's
//    brightness, while a hairline cross turns once over the grain. A touch tap navigates as before; reduced motion,
//    low power and FX off keep the name still.
(() => {
  const root = document.documentElement;
  const brand = document.querySelector(".site-header .brand");
  const grain = brand && brand.querySelector(".brand__grain");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const rest = () => root.classList.remove("brand-landing", "brand-waiting");
  if (!grain) { rest(); return; }
  const fxStoredOff = () => { try { return localStorage.getItem("madsAmbientFxEnabled") === "0"; } catch { return false; } };
  const quiet = () => reduce.matches || fxStoredOff() || root.classList.contains("ambient-fx-disabled") || root.classList.contains("mads-power-low");

  // 2. The extinction sweep.
  const sweep = () => {
    if (quiet() || root.classList.contains("brand-waiting") || brand.classList.contains("is-sweeping")) return;
    brand.classList.add("is-sweeping");
  };
  brand.addEventListener("pointerenter", (event) => { if (event.pointerType !== "touch") sweep(); });
  brand.addEventListener("focus", () => { try { if (brand.matches(":focus-visible")) sweep(); } catch {} });
  const swept = (event) => { if (event.animationName === "brand-extinction") brand.classList.remove("is-sweeping"); };
  brand.addEventListener("animationend", swept);
  brand.addEventListener("animationcancel", swept);

  // 1. The entrance.
  if (!root.classList.contains("brand-landing")) return;
  try { sessionStorage.setItem("mads-brand-landed-v1", "done"); } catch {}
  root.classList.add("brand-waiting");
  root.classList.remove("brand-landing");

  let started = false, comet = null;
  const cancel = () => { started = true; comet?.getAnimations({ subtree: true }).forEach((animation) => animation.cancel()); comet?.remove(); comet = null; rest(); };
  window.addEventListener("mads:soft-nav-start", () => { if (!started) cancel(); }, { once: true });
  window.addEventListener("mads:fx-state", (event) => { if (event.detail?.enabled === false && root.classList.contains("brand-waiting")) cancel(); });

  // The brand is on screen and drawn: not hidden, faded out or scrolled away (a phone header is in the page flow).
  const shown = () => {
    const box = grain.getBoundingClientRect();
    if (!box.width || box.bottom < 0 || box.top > window.innerHeight) return false;
    for (let element = grain; element && element !== document.body; element = element.parentElement) {
      const style = getComputedStyle(element);
      if (style.visibility === "hidden" || Number(style.opacity) < .5) return false;
    }
    return true;
  };

  // Phone Home hides the brand while the poster's own name is in view (pages/home-opening.css). The grain keeps waiting
  // off its place (html.brand-waiting), so the name fades back in without its stop, and the flight comes once the brand
  // is fully back over its ground (scrolled past the opening, or a rotation to a wider window). Should the brand show
  // another way first (the menu opened, the brand focused), or a soft navigation or the FX switch come first, the grain
  // simply rests in its place.
  const poster = () => document.body.classList.contains("ui-page-home") && window.matchMedia("(max-width: 760px)").matches;
  const later = () => {
    let frame = 0, done = false;
    const watch = new MutationObserver(() => { if (root.classList.contains("mobile-nav-open")) settle(); });
    const onFx = (event) => { if (event.detail?.enabled === false) settle(); };
    const stop = () => {
      if (done) return;
      done = true;
      cancelAnimationFrame(frame);
      removeEventListener("scroll", look);
      removeEventListener("resize", look);
      watch.disconnect();
      brand.removeEventListener("focus", settle);
      window.removeEventListener("mads:soft-nav-start", settle);
      window.removeEventListener("mads:fx-state", onFx);
    };
    function settle() { stop(); rest(); }
    function check() {
      frame = 0;
      if (done || Number(getComputedStyle(brand).opacity) < .98 || !shown()) return;
      if (quiet() || root.classList.contains("mobile-nav-open")) { settle(); return; }
      stop();
      try { fly(); } catch { cancel(); }
    }
    function look() { if (!frame && !done) frame = requestAnimationFrame(check); }
    addEventListener("scroll", look, { passive: true });
    addEventListener("resize", look, { passive: true });
    watch.observe(root, { attributes: true, attributeFilter: ["class"] });
    brand.addEventListener("focus", settle);
    window.addEventListener("mads:soft-nav-start", settle);
    window.addEventListener("mads:fx-state", onFx);
  };

  const start = () => {
    if (started) return;
    if (document.hidden) { document.addEventListener("visibilitychange", start, { once: true }); return; }
    started = true;
    if (quiet()) { rest(); return; }
    if (!shown()) { if (poster()) later(); else rest(); return; }
    try { fly(); } catch { cancel(); }
  };
  const soon = (delay) => window.setTimeout(() => window.requestAnimationFrame(start), delay);
  if (root.classList.contains("cosmic-arrival-active")) {
    // The entrance dialog takes the class off before it closes; a replay later never brings the flight back.
    const watch = new MutationObserver(() => {
      if (root.classList.contains("cosmic-arrival-active")) return;
      watch.disconnect();
      soon(260);
    });
    watch.observe(root, { attributes: true, attributeFilter: ["class"] });
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => soon(420), { once: true });
  } else {
    soon(420);
  }

  function fly() {
    const strong = grain.parentElement;
    const f = parseFloat(getComputedStyle(strong).fontSize) || 23;
    const box = grain.getBoundingClientRect();
    // The name's own extent (the strong stretches to the tagline's width in the brand's column).
    const text = document.createRange();
    text.selectNodeContents(strong);
    const reach = text.getBoundingClientRect().right - (box.left + box.width / 2);
    // From beyond the end of the name, a little above its capitals, over the name and down onto the stop; px from the
    // grain's resting centre, in em of the name so every header layout gets the same figure.
    const P = [[reach + .45 * f, -.7 * f], [.55 * reach, -1.38 * f], [.6 * f, -1.15 * f], [0, 0]];
    const at = (t) => { const u = 1 - t; return [0, 1].map((k) => u * u * u * P[0][k] + 3 * u * u * t * P[1][k] + 3 * u * t * t * P[2][k] + t * t * t * P[3][k]); };
    const table = [[0, ...at(0)]];
    for (let i = 1; i <= 160; i++) {
      const [x, y] = at(i / 160), last = table[i - 1];
      table.push([last[0] + Math.hypot(x - last[1], y - last[2]), x, y]);
    }
    const length = table[160][0];
    const point = (fraction) => {
      const target = fraction * length;
      let i = 1;
      while (i < 160 && table[i][0] < target) i++;
      const a = table[i - 1], b = table[i], w = b[0] > a[0] ? (target - a[0]) / (b[0] - a[0]) : 0;
      return { x: a[1] + (b[1] - a[1]) * w, y: a[2] + (b[2] - a[2]) * w, angle: Math.atan2(b[2] - a[2], b[1] - a[1]) * 180 / Math.PI };
    };
    const smooth = (v) => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };
    // Enters moving and settles: arc fraction 1 - (1 - t)^2.2, so the tail, as long as the speed allows, shrinks to
    // nothing as the grain lands.
    const progress = (t) => 1 - Math.pow(1 - t, 2.2);
    const speed = (t) => 2.2 * Math.pow(1 - t, 1.2);
    const DURATION = 1150, FRAMES = 44;
    const moves = [], turns = [], tails = [];
    for (let i = 0; i < FRAMES; i++) {
      const t = i / (FRAMES - 1), p = progress(t), here = point(p);
      const x = i === FRAMES - 1 ? 0 : here.x, y = i === FRAMES - 1 ? 0 : here.y;
      moves.push({ transform: `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)` });
      turns.push({ transform: `rotate(${(-18 - 180 * (1 - p)).toFixed(1)}deg) scale(${(.6 + .4 * smooth(t / .35)).toFixed(3)})`, opacity: smooth(t / .08) });
      const tail = Math.min(1, speed(t) / 1.3);
      tails.push({ transform: `rotate(${here.angle.toFixed(1)}deg) scale(${tail.toFixed(3)})`, opacity: (smooth(t / .12) * Math.min(1, tail * 1.6)).toFixed(3) });
    }

    // The dust tail in the comet's own frame (the head at the origin, travelling along +x): a short bright trail, three
    // fine striae bending away from the name as they age, a faint sheet between them and two specks.
    const L = 2.3 * f, n = (value) => (value * L).toFixed(2);
    const line = (d, width, alpha) => `<path d="${d}" stroke-width="${width}" opacity="${alpha}" vector-effect="non-scaling-stroke"/>`;
    const striae = [[.92, .13, .6, .5], [.8, .24, .5, .38], [.68, .36, .45, .28]]
      .map(([reachOf, off, width, alpha]) => line(`M${n(-.06)} 0Q${n(-.5 * reachOf)} ${n(.12 * off)} ${n(-reachOf)} ${n(off)}`, width, alpha)).join("");
    comet = document.createElement("span");
    comet.className = "brand__comet";
    comet.setAttribute("aria-hidden", "true");
    comet.innerHTML = `<svg focusable="false"><defs><linearGradient id="brand-dust" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${n(-1)}" y2="0">` +
      `<stop offset="0" stop-color="currentColor"/><stop offset=".4" stop-color="currentColor" stop-opacity=".5"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>` +
      `<g fill="none" stroke="url(#brand-dust)" stroke-linecap="round"><path d="M0 0Q${n(-.5)} ${n(.03)} ${n(-1)} ${n(.06)}L${n(-.68)} ${n(.36)}Q${n(-.34)} ${n(.05)} 0 0Z" fill="url(#brand-dust)" stroke="none" opacity=".12"/>` +
      `${line(`M0 0Q${n(-.5)} ${n(.02)} ${n(-1)} ${n(.06)}`, 1.1, .9)}${striae}</g>` +
      `<g fill="currentColor"><circle cx="${n(-.48)}" cy="${n(.16)}" r=".55" opacity=".5"/><circle cx="${n(-.74)}" cy="${n(.29)}" r=".45" opacity=".34"/></g></svg>` +
      `<i class="brand__comet-head"></i><i class="brand__glint"></i>`;
    grain.append(comet);
    const [svg, head, glint] = [comet.querySelector("svg"), comet.querySelector(".brand__comet-head"), comet.querySelector(".brand__glint")];
    const timing = { duration: DURATION, fill: "both" };
    const flight = comet.animate(moves, timing);
    head.animate(turns, timing);
    svg.animate(tails, timing);
    flight.finished.then(() => {
      if (!comet) return;
      head.remove();
      svg.remove();
      rest();
      const shine = glint.animate([{ opacity: 0, transform: "scale(.5)" }, { opacity: .85, transform: "scale(1)", offset: .25 }, { opacity: 0, transform: "scale(1.7)" }], { duration: 620, easing: "ease-out" });
      shine.finished.then(() => { comet?.remove(); comet = null; }, () => {});
    }, () => {});
  }
})();
