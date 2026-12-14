// The brand's mark (owner, 2026-12-02 and 2026-12-03): "I. Mads Lieu" is drawn, a signature-style logotype, and its full
// stop is a small gold rhombic grain, a rhomb at dolomite's cleavage angle (src/components/SiteHeader.astro,
// src/data/brand-signature.ts, src/styles/folio/components/brand-mark.css). A shell script: it runs once per document
// and keeps running across soft navigation, which never replays the entrance.
// 1. Entrance, once a browser session on the first page shown: site-header.js, inline before the first paint, sets
//    html.brand-landing when it has not played, FX is on and motion is allowed, so the name is unwritten and the grain
//    waits off its place (a CSS fallback shows both after 8 s if this script never runs). This script takes over
//    (html.brand-unwritten, html.brand-waiting), waits until the entrance dialog has closed (html.cosmic-arrival-active)
//    and the page is shown, then writes the name stroke by stroke in its drawing's order at an even pen speed, and as
//    the last stroke ends flies the grain in on a short arc over the name with a fine fading dust tail of a few striae;
//    it lands as the full stop with a soft glint. On Home wider than 760 px (owner, 2026-12-10) the grain comes out of
//    the head of Comet McNaught in the opening instead, once the print shows it, and turns only counterclockwise, as the
//    comet's tail curls into its head (owner, 2026-12-11): on from the head round a small curl, up beside the tail,
//    across the sky and level into the short arc's crest over the name, then down onto the stop, in 2.3 s. Reduced
//    motion, low power, FX off, a brand that is hidden or out of view, or a soft navigation first show the name and the
//    grain at rest; on phone Home, whose poster hides the brand, the name is shown as it comes back and the flight
//    waits until the brand is fully back. The strokes and three small elements are animated by WAAPI and released or
//    removed as they finish: nothing animates at rest.
// 2. Hover and keyboard focus: extinction under crossed polars. A dark band sweeps across the name once, left to
//    right (.brand.is-sweeping, a mask in brand-mark.css), luminance only and never below 40 % of the name's
//    brightness, while a hairline cross turns once over the grain. A touch tap navigates as before; reduced motion,
//    low power and FX off keep the name still.
(() => {
  const root = document.documentElement;
  const brand = document.querySelector(".site-header .brand");
  const grain = brand && brand.querySelector(".brand__grain");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const rest = () => root.classList.remove("brand-landing", "brand-waiting", "brand-unwritten");
  const written = () => root.classList.remove("brand-unwritten");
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
  root.classList.add("brand-waiting", "brand-unwritten");
  root.classList.remove("brand-landing");

  let started = false, halted = false, comet = null, pens = [];
  const cancel = () => {
    started = true;
    halted = true;
    pens.forEach((animation) => animation.cancel());
    comet?.getAnimations({ subtree: true }).forEach((animation) => animation.cancel());
    comet?.remove();
    comet = null;
    rest();
  };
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
      try { fly(false); } catch { cancel(); }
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
    if (!shown()) { if (poster()) { written(); later(); } else rest(); return; }
    try { fly(true); } catch { cancel(); }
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

  // Home, wider than 760 px (owner, 2026-12-10): the grain comes out of Comet McNaught. The head of the comet is the
  // sky's transform origin (--open-head-x, 88 %; pages/home-opening.css), which the sky's slow drift keeps still. Returns
  // the head's place in the window once the print shows it, "wait" while the print develops or its file is still on its
  // way (Light develops it after the entrance dialog; a wider window or the other theme fetches another file, which an
  // Image of the same address, from the cache, tells has arrived), or "no": another page, a phone, no
  // picture (more contrast), the sky faded, or the head out of view or already under the sheet that rises from the
  // opening's foot as the page scrolls.
  const prints = new Map();
  const painted = (value) => {
    const url = /url\(["']?([^"')]+)["']?\)/.exec(value)?.[1];
    if (!url) return false;
    if (!prints.has(url)) { const image = new Image(); image.src = url; prints.set(url, image); }
    const image = prints.get(url);
    return image.complete && image.naturalWidth > 0;
  };
  const fromComet = () => {
    if (!document.body.classList.contains("ui-page-home") || window.matchMedia("(max-width: 760px)").matches) return "no";
    const sky = document.querySelector(".home-opening__sky");
    if (!sky || !sky.offsetWidth) return "no";
    const style = getComputedStyle(sky), print = getComputedStyle(sky, "::before");
    if (style.visibility === "hidden" || Number(style.opacity) < .6 || print.display === "none") return "no";
    const box = sky.getBoundingClientRect(), scale = box.width / sky.offsetWidth;
    const [ox, oy] = style.transformOrigin.split(" ").map(parseFloat);
    const x = box.left + scale * ox, y = box.top + scale * oy;
    const band = grain.closest(".site-header")?.getBoundingClientRect().bottom || 0;
    const foot = Math.min(window.innerHeight, sky.closest(".home-opening")?.getBoundingClientRect().bottom ?? Infinity);
    if (!(x > 0 && x < window.innerWidth && y > band + 24 && y < foot - 8)) return "no";
    return print.backgroundImage === "none" || Number(print.opacity) < .55 || !painted(print.backgroundImage) ? "wait" : { x, y };
  };

  function fly(write) {
    // The write-on: each stroke of the drawn name (the I, its foot, "Mads", "Lieu", the i's dot) is drawn from its start
    // to its end, the pen's speed even across the name, with a short lift between strokes; the grain sets off as the
    // last stroke ends. Each stroke's animation lets go as it finishes, at the drawn state.
    let delay = 0;
    if (write) {
      const WRITE = 1150, LIFT = 80;
      const strokes = [...brand.querySelectorAll(".brand__ink path")];
      const lengths = strokes.map((path) => path.getTotalLength());
      const total = lengths.reduce((sum, length) => sum + length, 0) || 1;
      pens = strokes.map((path, i) => {
        const duration = Math.max(90, WRITE * lengths[i] / total);
        const pen = path.animate([
          { strokeDasharray: "1 2", strokeDashoffset: 1, opacity: 0 },
          { strokeDasharray: "1 2", strokeDashoffset: .99, opacity: 1, offset: .01 },
          { strokeDasharray: "1 2", strokeDashoffset: 0, opacity: 1 }
        ], { duration, delay, fill: "both", easing: "cubic-bezier(.3, 0, .6, 1)" });
        pen.finished.then(() => pen.cancel(), () => {});
        delay += duration + LIFT;
        return pen;
      });
      written();
      delay -= LIFT;
    }
    if (fromComet() === "no") { launch(null, delay); return; }
    // Home: the choice waits for the last stroke, when the print has usually developed; should it still be developing,
    // up to 2.4 s more, then the short arc.
    const until = performance.now() + delay + 2400;
    const attempt = () => {
      if (halted) return;
      if (quiet()) { rest(); return; }
      const head = fromComet();
      try {
        if (typeof head === "object") launch(head, 0);
        else if (head === "wait" && performance.now() < until) window.setTimeout(attempt, 120);
        else launch(null, 0);
      } catch { cancel(); }
    };
    Promise.all(pens.map((pen) => pen.finished.catch(() => {}))).then(() => window.setTimeout(attempt, 0));
  }

  function launch(from, delay) {
    const strong = grain.parentElement;
    const f = parseFloat(getComputedStyle(strong).fontSize) || 23;
    const box = grain.getBoundingClientRect();
    // The name's own extent (the strong stretches to the tagline's width in the brand's column).
    const text = document.createRange();
    text.selectNodeContents(strong);
    const name = text.getBoundingClientRect();
    const reach = name.right - (box.left + box.width / 2);
    // The comet takes the grain's box, so its centre at rest is the grain's resting centre (.32 em above the foot of its
    // span, brand-mark.css); every figure below is in px from there.
    comet = document.createElement("span");
    comet.className = "brand__comet";
    comet.setAttribute("aria-hidden", "true");
    grain.append(comet);
    const home = comet.getBoundingClientRect(), cx = home.left + home.width / 2, cy = home.top + home.height / 2;
    // The short arc: from beyond the end of the name, a little above its tallest strokes, over the name and down onto
    // the stop, in em of the name so every header layout gets the same figure. The figures were set for type, which rose
    // about 0.8 em over the grain; the drawn name rises about 1.6 em, so the whole arc is lifted by what it rises over
    // 0.7 em, clear of its tall strokes.
    // From the comet (Home): out of the head and on the way the comet's tail curls into it, counterclockwise, round a
    // small curl about the head and up beside the tail, then across the sky to the corner, where it joins the short arc
    // at its crest over the name, level and heading the same way, so the grain glides in over the name, clear of the
    // tagline, and drops onto the stop as it does on every page. Every turn of the flight is to the left.
    const over = Math.max(0, box.bottom - .32 * f - name.top - .7 * f);
    const Q = [[reach + .45 * f, -.7 * f - over], [.55 * reach, -1.38 * f - over], [.6 * f, -1.15 * f - over * .6], [0, 0]];
    // The curl and the climb need room: with the head less than 9 em below the stop (a browser without scroll-driven
    // animations, where the sky scrolls with the page, scrolled until the head sits just under the header) the climb
    // would leave the curl at a corner, so the grain takes the short arc.
    const S = from && from.y - cy >= 9 * f ? [from.x - cx, from.y - cy] : null;
    const mix = (a, b, s) => [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s];
    let segments = [Q];
    if (S) {
      // The crest (the arc's highest point) and the arc's rest from there (de Casteljau), and the long way to it.
      let s = 0;
      for (let i = 1, best = Infinity; i < 60; i++) { const v = i / 60, u = 1 - v, y = u * u * u * Q[0][1] + 3 * u * u * v * Q[1][1] + 3 * u * v * v * Q[2][1] + v * v * v * Q[3][1]; if (y < best) { best = y; s = v; } }
      const q12 = mix(Q[1], Q[2], s), q123 = mix(q12, mix(Q[2], Q[3], s), s), crest = mix(mix(mix(Q[0], Q[1], s), q12, s), q123, s);
      const way = Math.hypot(q123[0] - crest[0], q123[1] - crest[1]) || 1;
      // The curl: the tail comes into the head heading down and a little right, turning counterclockwise; the grain
      // leaves heading 15 degrees below east (steeper would take it under the horizon, 14 px below the head at 1440 px)
      // and turns left on a circle of 4 em to heading straight up at its far side (K); it dips about 3 px below the
      // head's height. The climb is one cubic curve from K to the crest, its first handle straight above K, three
      // quarters of the way up to the stop's height, its second 10 em back from the crest along the arc's way in, so it
      // comes level into the crest. With one header row the flight keeps clear of the tagline and the links (measured
      // at 1200 to 2560 px); with two rows it must cross the links' row to reach the name.
      const r = 4 * f, a = 15 * Math.PI / 180, h = 4 / 3 * Math.tan((Math.PI / 2 + a) / 4) * r;
      const K = [S[0] + r * Math.sin(a) + r, S[1] - r * Math.cos(a)];
      const back = [0, 1].map((k) => crest[k] - 10 * f * (q123[k] - crest[k]) / way);
      // Two header rows: choose the nearest clear crossing between the ink
      // bounds. Changing the handle length leaves both end tangents intact.
      if (innerWidth < 1200) {
        const words = Array.from(document.querySelectorAll('.nav a'),link=>{
          const range = document.createRange();
          range.selectNodeContents(link);
          return range.getBoundingClientRect();
        }).filter(rect=>rect.width);
        let best = -Infinity, chosen = back[0];
        for (let step=-12; words.length && step<=12; step++) {
          const x = back[0] + step * .42 * f;
          if (x <= crest[0] || x >= K[0]) continue;
          let clearance = 12;
          for (let i=1; i<100; i++) {
            const t = i/100, u = 1-t;
            const py = cy + u*u*(u+.75*t)*K[1] + t*t*(3*u*back[1]+t*crest[1]);
            if (py < words[0].top-8 || py > words[0].bottom+8) continue;
            const px = cx + u*u*(u+3*t)*K[0] + t*t*(3*u*x+t*crest[0]);
            for (const box of words) clearance = Math.min(clearance,Math.hypot(
              Math.max(0,box.left-px,px-box.right),Math.max(0,box.top-py,py-box.bottom)));
          }
          const score = clearance - .12*Math.abs(step);
          if (score > best) { best=score; chosen=x; }
        }
        back[0] = chosen;
      }
      segments = [[S, [S[0] + h * Math.cos(a), S[1] + h * Math.sin(a)], [K[0], K[1] + h], K], [K, [K[0], .25 * K[1]], back, crest],
        [crest, q123, mix(Q[2], Q[3], s), Q[3]]];
    }
    const STEPS = S ? 480 : 160;
    const at = (v) => {
      const k = Math.min(segments.length - 1, Math.floor(v * segments.length)), t = v * segments.length - k, P = segments[k], u = 1 - t;
      return [0, 1].map((i) => u * u * u * P[0][i] + 3 * u * u * t * P[1][i] + 3 * u * t * t * P[2][i] + t * t * t * P[3][i]);
    };
    const table = [[0, ...at(0)]];
    for (let i = 1; i <= STEPS; i++) {
      const [x, y] = at(i / STEPS), last = table[i - 1];
      table.push([last[0] + Math.hypot(x - last[1], y - last[2]), x, y]);
    }
    const length = table[STEPS][0];
    const point = (fraction) => {
      const target = fraction * length;
      let i = 1;
      while (i < STEPS && table[i][0] < target) i++;
      const a = table[i - 1], b = table[i], w = b[0] > a[0] ? (target - a[0]) / (b[0] - a[0]) : 0;
      return { x: a[1] + (b[1] - a[1]) * w, y: a[2] + (b[2] - a[2]) * w, angle: Math.atan2(b[2] - a[2], b[1] - a[1]) * 180 / Math.PI };
    };
    const smooth = (v) => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };
    // The short arc enters moving and settles: arc fraction 1 - (1 - t)^2.2, so the tail, as long as the speed allows,
    // shrinks to nothing as the grain lands. From the comet the grain is let go from rest, gathers speed round the curl
    // and up beside the tail, and settles slowly (cubic-bezier(.42, 0, .2, 1) over 2.3 s); its tail follows its speed in the same way.
    const eased = (x) => {
      let t = x;
      for (let i = 0; i < 8; i++) {
        const u = 1 - t, error = 3 * u * u * t * .42 + 3 * u * t * t * .2 + t * t * t - x, slope = 3 * u * u * .42 + 6 * u * t * (.2 - .42) + 3 * t * t * .8;
        if (Math.abs(error) < 1e-5 || !slope) break;
        t = Math.min(1, Math.max(0, t - error / slope));
      }
      return 3 * (1 - t) * t * t + t * t * t;
    };
    const progress = S ? eased : (t) => 1 - Math.pow(1 - t, 2.2);
    const DURATION = S ? 2300 : 1150, FRAMES = S ? 110 : 44;
    const speeds = Array.from({ length: FRAMES }, (_, i) => S
      ? (progress(Math.min(1, (i + .5) / (FRAMES - 1))) - progress(Math.max(0, (i - .5) / (FRAMES - 1)))) * (FRAMES - 1)
      : 2.2 * Math.pow(1 - i / (FRAMES - 1), 1.2) / 1.3);
    const fastest = S ? Math.max(...speeds) : 1;
    // The tail's heading is kept within half a turn of the frame before (atan2 wraps from -180 to 180 degrees where the
    // grain heads due west, at the crest over the name), so it never spins round between two frames.
    const moves = [], turns = [], tails = [];
    let heading = null;
    for (let i = 0; i < FRAMES; i++) {
      const t = i / (FRAMES - 1), p = progress(t), here = point(p);
      heading = heading === null ? here.angle : heading + ((here.angle - heading + 540) % 360) - 180;
      const x = i === FRAMES - 1 ? 0 : here.x, y = i === FRAMES - 1 ? 0 : here.y;
      moves.push({ transform: `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)` });
      // From the comet the grain swells out of the head to 1.6 times its size in flight and settles to its size; it
      // turns a little under a full turn, counterclockwise with its flight.
      turns.push(S
        ? { transform: `rotate(${(-18 + 320 * (1 - p)).toFixed(1)}deg) scale(${(.35 + 1.25 * smooth(t / .25) - .6 * smooth((t - .5) / .5)).toFixed(3)})`, opacity: smooth(t / .05) }
        : { transform: `rotate(${(-18 - 180 * (1 - p)).toFixed(1)}deg) scale(${(.6 + .4 * smooth(t / .35)).toFixed(3)})`, opacity: smooth(t / .08) });
      const tail = Math.min(1, speeds[i] / fastest);
      tails.push({ transform: `rotate(${heading.toFixed(1)}deg) scale(${tail.toFixed(3)})`, opacity: (smooth(t / .12) * Math.min(1, tail * 1.6)).toFixed(3) });
    }

    // The dust tail in the comet's own frame (the head at the origin, travelling along +x): a short bright trail, three
    // fine striae bending away from the name as they age, a faint sheet between them and two specks; longer from the
    // comet, whose flight is faster.
    const L = (S ? 3.2 : 2.3) * f, n = (value) => (value * L).toFixed(2);
    const line = (d, width, alpha) => `<path d="${d}" stroke-width="${width}" opacity="${alpha}" vector-effect="non-scaling-stroke"/>`;
    const striae = [[.92, .13, .6, .5], [.8, .24, .5, .38], [.68, .36, .45, .28]]
      .map(([reachOf, off, width, alpha]) => line(`M${n(-.06)} 0Q${n(-.5 * reachOf)} ${n(.12 * off)} ${n(-reachOf)} ${n(off)}`, width, alpha)).join("");
    comet.innerHTML = `<svg focusable="false"><defs><linearGradient id="brand-dust" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${n(-1)}" y2="0">` +
      `<stop offset="0" stop-color="currentColor"/><stop offset=".4" stop-color="currentColor" stop-opacity=".5"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>` +
      `<g fill="none" stroke="url(#brand-dust)" stroke-linecap="round"><path d="M0 0Q${n(-.5)} ${n(.03)} ${n(-1)} ${n(.06)}L${n(-.68)} ${n(.36)}Q${n(-.34)} ${n(.05)} 0 0Z" fill="url(#brand-dust)" stroke="none" opacity=".12"/>` +
      `${line(`M0 0Q${n(-.5)} ${n(.02)} ${n(-1)} ${n(.06)}`, 1.1, .9)}${striae}</g>` +
      `<g fill="currentColor"><circle cx="${n(-.48)}" cy="${n(.16)}" r=".55" opacity=".5"/><circle cx="${n(-.74)}" cy="${n(.29)}" r=".45" opacity=".34"/></g></svg>` +
      `<i class="brand__comet-head"></i><i class="brand__glint"></i>`;
    const [svg, head, glint] = [comet.querySelector("svg"), comet.querySelector(".brand__comet-head"), comet.querySelector(".brand__glint")];
    const timing = { duration: DURATION, delay: Math.max(0, delay), fill: "both" };
    const flight = comet.animate(moves, timing);
    head.animate(turns, timing);
    svg.animate(tails, timing);
    // From the comet: a soft glint as the grain leaves the head, and a change of window width (the header's layout, the
    // stop's place) lays the grain on its place at once.
    const width = window.innerWidth;
    const relaid = () => { if (window.innerWidth !== width) cancel(); };
    if (S) {
      glint.animate([{ opacity: 0, transform: "scale(.5)" }, { opacity: .8, transform: "scale(1.5)", offset: .04 }, { opacity: 0, transform: "scale(2.4)", offset: .2 }, { opacity: 0, transform: "scale(2.4)" }], { duration: DURATION });
      window.addEventListener("resize", relaid, { passive: true });
    }
    flight.finished.then(() => {
      window.removeEventListener("resize", relaid);
      if (!comet) return;
      head.remove();
      svg.remove();
      rest();
      const shine = glint.animate([{ opacity: 0, transform: "scale(.5)" }, { opacity: .85, transform: "scale(1)", offset: .25 }, { opacity: 0, transform: "scale(1.7)" }], { duration: 620, easing: "ease-out" });
      shine.finished.then(() => { comet?.remove(); comet = null; }, () => {});
    }, () => window.removeEventListener("resize", relaid));
  }
})();
