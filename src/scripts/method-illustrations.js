// The method illustrations in the Analytical Pathway on Research (src/components/MethodFigure.astro,
// components/method-figure.css; 2026-12-02). The page already carries each finished drawing; this module only plays
// it, with the Web Animations API on the drawing's own elements, and then lets it rest: once when it comes into view,
// and again under a hovering pointer or when its step takes the keyboard focus. Every animation ends on the drawing as
// the markup has it (fill: backwards only), so nothing is left running or held. Reduced motion, FX off and low power
// leave the still drawing; a drawing already in view when the page opens rests and plays only on hover or focus.
// Loaded by src/scripts/feature-loader.js on pages that hold [data-method-illustration].
//   Kikuchi pattern: the screen lights from the pattern centre outward, a scan front leading, and each zone axis
//   appears as the front reaches it; on hover the crystal tilts a few degrees under the beam and settles.
//   Reciprocal lattice: the goniometer turns the zone axis into place while reflections register frame by frame (strong
//   ones from the inner shells outward, faint ones scattered) and the powder ring develops where it is; on hover the
//   grain rocks 8 degrees and back, faint reflections flash as they cross, strong ones keep their strength and the
//   powder ring stays still.
const root = document.documentElement;
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const quiet = () => !motion.matches || root.classList.contains('ambient-fx-disabled') || root.classList.contains('mads-power-low');
const easeOut = 'cubic-bezier(.33, 1, .68, 1)';
let leave = () => {};

function animate(element, keyframes, options, list) {
  if (element) list.push(element.animate(keyframes, { fill: 'backwards', ...options }));
}

// The tilt under hover: out quickly, then a damped swing back to rest (1.4 s).
function tiltAmplitude(t) {
  if (t <= 0 || t >= 1.4) return 0;
  if (t < 0.42) return 1 - (1 - t / 0.42) ** 3;
  const s = t - 0.42, x = Math.min(1, Math.max(0, (t - 1.15) / 0.25));
  return Math.exp(-4.5 * s) * (Math.cos(5 * s) + 0.9 * Math.sin(5 * s)) * (1 - x * x * (3 - 2 * x));
}

function kikuchi(figure, mode, list) {
  const front = figure.querySelector('[data-illus-front]');
  const sweep = 1300;
  if (mode === 'enter') {
    animate(figure.querySelector('[data-illus-screen]'), [{ opacity: 0 }, { opacity: 1 }], { duration: 600, easing: 'ease-out' }, list);
    animate(figure.querySelector('[data-illus-reveal]'), [{ transform: 'scale(.04)' }, { transform: 'scale(1)' }], { delay: 80, duration: sweep, easing: easeOut }, list);
    animate(front, [{ transform: 'scale(.04)', opacity: 0 }, { opacity: 0.85, offset: 0.1 }, { transform: 'scale(1)', opacity: 0 }], { delay: 80, duration: sweep, easing: easeOut }, list);
    // The front's radius follows a cubic ease-out, so it reaches a share r of the screen at 1 - cbrt(1 - r) of the sweep.
    for (const point of figure.querySelectorAll('[data-illus-reach]')) {
      const reach = Math.min(0.99, Number(point.dataset.illusReach) || 0);
      animate(point, [{ opacity: 0 }, { opacity: 1 }], { delay: 80 + sweep * (1 - Math.cbrt(1 - reach)), duration: 200, easing: 'ease-out' }, list);
    }
    return;
  }
  const frames = [];
  for (let i = 0; i <= 16; i++) {
    const a = tiltAmplitude((i / 16) * 1.4);
    frames.push({ transform: `rotate(${(3.4 * a).toFixed(3)}deg) translate(${(1.8 * a).toFixed(3)}px, ${(-1.3 * a).toFixed(3)}px)` });
  }
  animate(figure.querySelector('[data-illus-tilt]'), frames, { duration: 1400 }, list);
  animate(front, [{ transform: 'scale(.04)', opacity: 0 }, { opacity: 0.4, offset: 0.12 }, { transform: 'scale(1)', opacity: 0 }], { duration: 1100, easing: easeOut }, list);
}

function lattice(figure, mode, list) {
  const net = figure.querySelector('[data-illus-net]');
  const reticle = figure.querySelector('[data-illus-reticle]');
  const rest = (element) => Number(element.getAttribute('opacity') ?? 1);
  if (mode === 'enter') {
    animate(net, [{ transform: 'rotate(-13deg)' }, { transform: 'rotate(0deg)' }], { delay: 150, duration: 1650, easing: easeOut }, list);
    for (const group of figure.querySelectorAll('[data-illus-at]')) {
      animate(group, [{ opacity: 0 }, { opacity: rest(group) }], { delay: Number(group.dataset.illusAt) || 0, duration: 140, easing: 'ease-out' }, list);
    }
    animate(figure.querySelector('[data-illus-powder]'), [{ opacity: 0 }, { opacity: 1 }], { delay: 80, duration: 1700, easing: 'ease-in-out' }, list);
    if (reticle) animate(reticle, [{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.66 }, { opacity: rest(reticle) }], { duration: 2600 }, list);
    return;
  }
  animate(net, [
    { transform: 'rotate(0deg)', easing: 'cubic-bezier(.37, 0, .63, 1)' },
    { transform: 'rotate(8deg)', offset: 0.4, easing: 'cubic-bezier(.65, 0, .35, 1)' },
    { transform: 'rotate(0deg)' }
  ], { duration: 1400 }, list);
  // Each faint group flashes once as the rocking grain carries it through the sphere; the strong ones do not change.
  [...figure.querySelectorAll('[data-illus-faint]')].forEach((group, index) => {
    const at = 0.12 + 0.74 * ((index * 0.618034) % 1), o = rest(group);
    animate(group, [{ opacity: o }, { opacity: o, offset: at - 0.08 }, { opacity: 1, offset: at }, { opacity: o, offset: at + 0.1 }, { opacity: o }], { duration: 1400 }, list);
  });
  if (reticle) animate(reticle, [{ opacity: rest(reticle) }, { opacity: 1, offset: 0.5 }, { opacity: rest(reticle) }], { duration: 1400 }, list);
}

function enter() {
  const figures = [...document.querySelectorAll('[data-method-illustration]')].filter((figure) => !figure.dataset.initialized);
  if (!figures.length) return;
  leave();
  const abort = new AbortController(), { signal } = abort;
  const running = new Map();
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) if (entry.isIntersecting) play(entry.target, 'enter');
  }, { threshold: 0.5 });

  function play(figure, mode) {
    if (running.has(figure)) return; // one play at a time; a hover during the entrance is not queued
    if (figure.dataset.illusState === 'armed') mode = 'enter';
    observer.unobserve(figure);
    figure.removeAttribute('data-illus-state');
    if (quiet()) return;
    const list = [];
    (figure.dataset.methodIllustration === 'kikuchi' ? kikuchi : lattice)(figure, mode, list);
    if (!list.length) return;
    running.set(figure, list);
    figure.dataset.illusState = 'playing';
    Promise.all(list.map((animation) => animation.finished)).then(() => {
      running.delete(figure);
      figure.removeAttribute('data-illus-state');
    }, () => {});
  }

  for (const figure of figures) {
    figure.dataset.initialized = 'true';
    const box = figure.getBoundingClientRect();
    // Out of view and allowed to move: wait unseen, then play as it arrives. Already in view: rest.
    if (!quiet() && (box.top >= innerHeight || box.bottom <= 0)) {
      figure.dataset.illusState = 'armed';
      observer.observe(figure);
    }
    figure.addEventListener('pointerenter', () => play(figure, 'hover'), { signal });
    (figure.closest('li') || figure).addEventListener('focusin', () => play(figure, 'hover'), { signal });
  }

  leave = () => {
    abort.abort();
    observer.disconnect();
    for (const figure of figures) {
      for (const animation of running.get(figure) || []) animation.cancel();
      figure.removeAttribute('data-illus-state');
      figure.removeAttribute('data-initialized');
    }
    running.clear();
    leave = () => {};
  };
}

window.addEventListener('mads:soft-nav-before-swap', () => leave());
window.addEventListener('mads:soft-nav-end', enter);
window.addEventListener('pagehide', () => leave());
window.addEventListener('pageshow', enter);
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', enter, { once: true }); else enter();
