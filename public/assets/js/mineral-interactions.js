(() => {
  if (window.__madsMineralReady) return;
  window.__madsMineralReady = true;
  const root = document.documentElement;
  const desktop = matchMedia('(min-width: 761px) and (pointer: fine)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fxAllowed = () => desktop.matches && !reduced.matches && !document.hidden &&
    !root.classList.contains('ambient-fx-disabled') && !window.__madsPowerState?.idle && !window.__madsPowerState?.lowPower;
  const svgNS = 'http://www.w3.org/2000/svg';
  const element = (tag, className) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    return node;
  };

  const cleavage = element('div', 'mineral-cleavage');
  cleavage.setAttribute('aria-hidden', 'true');
  const segments = Array.from({ length: 6 }, () => {
    const svg = document.createElementNS(svgNS, 'svg');
    const path = document.createElementNS(svgNS, 'path');
    svg.append(path);
    cleavage.append(svg);
    return { svg, path };
  });
  document.body.append(cleavage);
  let traceAnimations = [];
  function stopCleavage() {
    for (const animation of traceAnimations) animation.cancel();
    traceAnimations = [];
    cleavage.classList.remove('is-running');
  }
  function runCleavage(target) {
    stopCleavage();
    if (!target || !fxAllowed()) return;
    const box = target.getBoundingClientRect();
    const w = cleavage.clientWidth, h = cleavage.clientHeight;
    const x = box.left + box.width / 2, y = Math.min(box.bottom + 4, h - 70);
    const points = [[x, y], [x + 24, y + 24], [w - 38, y + 24], [w - 18, y + 44],
      [w - 18, h - 64], [w - 58, h - 24], [40, h - 24]];
    const lengths = points.slice(1).map(([endX, endY], i) => Math.hypot(endX - points[i][0], endY - points[i][1]));
    const total = lengths.reduce((sum, length) => sum + length, 0);
    const timing = { duration: 620, easing: 'ease-out', fill: 'both' };
    // Each glowing stroke is painted once. Its transform keeps advancing while the new page is laid out.
    let offset = 0;
    segments.forEach(({ svg, path }, i) => {
      const [startX, startY] = points[i], [endX, endY] = points[i + 1];
      svg.style.left = `${startX}px`;
      svg.style.top = `${startY - 1}px`;
      svg.style.width = `${lengths[i]}px`;
      svg.style.rotate = `${Math.atan2(endY - startY, endX - startX)}rad`;
      path.setAttribute('d', `M 0 1 H ${lengths[i]}`);
      const end = offset + .7 * lengths[i] / total;
      traceAnimations.push(svg.animate([
        { transform: 'scaleX(0)', offset: 0 }, { transform: 'scaleX(0)', offset },
        { transform: 'scaleX(1)', offset: end }, { transform: 'scaleX(1)', offset: 1 }
      ], timing));
      offset = end;
    });
    const glow = cleavage.animate([{ opacity: 0 }, { opacity: .85, offset: .18 }, { opacity: .6, offset: .7 }, { opacity: 0 }], timing);
    traceAnimations.push(glow);
    cleavage.classList.add('is-running');
    glow.onfinish = () => { if (traceAnimations.includes(glow)) stopCleavage(); };
  }

  let polarTarget = null;
  let angle = 0;
  let pointerId = null;
  function setPolarisation(value) {
    angle = ((value % 360) + 360) % 360;
    root.style.setProperty('--mineral-angle', `${angle}deg`);
    root.style.setProperty('--mineral-colour', `hsl(${190 + angle * .7} 78% 66%)`);
    root.style.setProperty('--mineral-extinction', String(.08 + .92 * Math.pow(Math.sin(angle * Math.PI / 90), 2)));
    root.setAttribute('data-polarising', '');
    polarTarget?.setAttribute('aria-pressed', 'true');
  }
  function stopPolarisation() {
    root.removeAttribute('data-polarising');
    polarTarget?.setAttribute('aria-pressed', 'false');
    if (polarTarget?.hasPointerCapture?.(pointerId)) polarTarget.releasePointerCapture(pointerId);
    polarTarget = null;
    pointerId = null;
  }
  document.addEventListener('pointerdown', event => {
    const control = event.target.closest('[data-polarisation]');
    if (!control || event.button !== 0 || !fxAllowed()) return;
    polarTarget = control;
    pointerId = event.pointerId;
    control.setPointerCapture(pointerId);
    control.focus({ preventScroll: true });
    setPolarisation(angle || 30);
    event.preventDefault();
  });
  document.addEventListener('pointermove', event => {
    if (!polarTarget || pointerId !== event.pointerId) return;
    if (!fxAllowed()) return stopPolarisation();
    const box = polarTarget.getBoundingClientRect();
    setPolarisation(Math.atan2(event.clientY - box.top - box.height / 2, event.clientX - box.left - box.width / 2) * 180 / Math.PI + 90);
  }, { passive: true });
  document.addEventListener('pointerup', stopPolarisation);
  document.addEventListener('pointercancel', stopPolarisation);
  document.addEventListener('keydown', event => {
    if (!event.target.matches('[data-polarisation]') || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(event.key) || !fxAllowed()) return;
    event.preventDefault();
    polarTarget = event.target;
    setPolarisation(angle + (['ArrowLeft', 'ArrowDown'].includes(event.key) ? -12 : 12));
  });
  document.addEventListener('keyup', event => { if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(event.key)) stopPolarisation(); });
  document.addEventListener('focusout', event => { if (event.target === polarTarget) stopPolarisation(); });

  function enhance() {
    document.querySelectorAll('[data-polarisation]').forEach(button => button.setAttribute('aria-pressed', 'false'));
  }
  function stopEffects() { stopCleavage(); stopPolarisation(); }
  window.addEventListener('mads:soft-nav-start', ({ detail }) => {
    stopEffects();
    if (detail?.headerLink) runCleavage(detail.headerLink);
  });
  window.addEventListener('mads:header-reselect', ({ detail }) => runCleavage(detail?.headerLink));
  window.addEventListener('mads:soft-nav-ready', ({ detail }) => {
    enhance();
    if (!detail?.headerLink) {
      const current = document.querySelector('.site-header [aria-current="page"]');
      runCleavage(current || (detail?.pageName === 'index.html' && document.querySelector('header a[href$="index.html"]')));
    }
  });
  window.addEventListener('pagehide', stopEffects);
  window.addEventListener('blur', stopEffects);
  window.addEventListener('mads:fx-state', () => { if (!fxAllowed()) stopEffects(); });
  window.addEventListener('mads:power-state', () => { if (!fxAllowed()) stopEffects(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopEffects(); });
  desktop.addEventListener('change', stopEffects);
  reduced.addEventListener('change', stopEffects);
  enhance();
})();
