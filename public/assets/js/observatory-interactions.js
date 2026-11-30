(() => {
  if (window.__madsObservatoryReady) return;
  window.__madsObservatoryReady = true;
  const root = document.documentElement;
  const body = document.body;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const desktop = matchMedia('(min-width: 761px) and (pointer: fine)');
  const nav = document.querySelector('.header-actions .nav');
  const header = document.querySelector('.site-header');
  const fx = document.querySelector('.ambient-fx-toggle');
  const orbitMap = { home: 2, research: 3, 'paper-shelf': 5, cv: 0, photography: 7, contact: 1 };
  let intensity = 'immersive';
  try { if (localStorage.getItem('madsFxIntensity') === 'standard') intensity = 'standard'; } catch {}
  root.dataset.fxIntensity = intensity;

  // Lucide icons (ISC): sliders-horizontal, presentation, maximize, x and chevrons.
  const paths = {
    settings: '<path d="M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3M14 2v4M8 10v4M16 18v4"/>',
    present: '<path d="M2 3h20M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3M7 21l5-5 5 5M12 16v5"/>',
    fullscreen: '<path d="M8 3H5a2 2 0 0 0-2 2v3m13-5h3a2 2 0 0 1 2 2v3m0 8v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3"/>',
    minimise: '<path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3M3 16h3a2 2 0 0 1 2 2v3m8 0v-3a2 2 0 0 1 2-2h3"/>',
    close: '<path d="m18 6-12 12M6 6l12 12"/>',
    prev: '<path d="m15 18-6-6 6-6"/>',
    next: '<path d="m9 18 6-6-6-6"/>'
  };
  const icon = name => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
  const activeLink = () => header.querySelector('[aria-current="page"]') || header.querySelector('a[href="index.html"]');
  const routeOf = link => {
    const name = new URL(link?.href || location.href).pathname.split('/').pop().replace('.html', '');
    return name === 'index' || !name ? 'home' : name;
  };
  let route = routeOf(activeLink());

  const beam = document.createElement('span');
  beam.className = 'obs-nav-beam';
  beam.setAttribute('aria-hidden', 'true');
  beam.hidden = true;
  nav.appendChild(beam);
  nav.classList.add('obs-nav-ready');
  function moveBeam(link = activeLink(), animate = true) {
    const inside = nav.contains(link);
    if (!inside || !desktop.matches) {
      beam.hidden = true;
      return;
    }
    const snap = beam.hidden || !animate;
    const parent = nav.getBoundingClientRect();
    const box = link.getBoundingClientRect();
    if (snap) beam.style.transition = 'none';
    beam.style.width = `${Math.max(0, box.width - 20)}px`;
    beam.style.top = `${box.bottom - parent.top - nav.clientTop - 5}px`;
    beam.style.transform = `translateX(${box.left - parent.left - nav.clientLeft + 10}px)`;
    beam.hidden = false;
    if (snap) {
      // Commit the measured position before enabling horizontal transitions.
      beam.getBoundingClientRect();
      beam.style.removeProperty('transition');
    }
  }
  function lightOrbit(nextRoute = route) {
    body.dataset.orbitRoute = nextRoute;
    document.querySelectorAll('.ui2046-system-orbit').forEach(orbit => {
      orbit.classList.toggle('is-route-active', Number(orbit.querySelector('[data-index]')?.dataset.index) === orbitMap[nextRoute]);
    });
  }
  function previewLink(event) {
    const link = event.target.closest('.nav a, .nav-log-gate');
    if (!link) return;
    moveBeam(link);
    lightOrbit(routeOf(link));
  }
  header.addEventListener('pointerover', previewLink);
  header.addEventListener('focusin', previewLink);
  header.addEventListener('pointerleave', () => { moveBeam(); lightOrbit(); });
  header.addEventListener('focusout', event => {
    if (!header.contains(event.relatedTarget)) { moveBeam(); lightOrbit(); }
  });
  new ResizeObserver(() => moveBeam(activeLink(), false)).observe(header);
  window.addEventListener('mads:fx-state', () => lightOrbit());

  // Edge light (the owner's choice of 2026-11-18, after the old site's): under a mouse, the control beneath it gets
  // [data-edge-active] and --edge-angle, the pointer's direction from its centre, and components/surface-light.css
  // lights its border on that side. One pointermove handler and at most one style write per frame; the control's box
  // is read once, when the pointer enters it, never per move. Off with FX off, reduced motion, low power, a hidden
  // page, and while the entrance, lightbox, atlas or presentation is open. The old site also lit the planetary
  // explorer's buttons (owner, 2026-11-18: "all of my previous effects").
  const edgeMedia = matchMedia('(min-width: 761px) and (hover: hover) and (pointer: fine)');
  const edgeSelector = '.button, .icon-button, .nav-log-gate, .theme-toggle, .obs-fx-settings, .planetary-materials button, .planetary-toolbar button, .planetary-mineral-tabs button, .paper-filter';
  const edgeOff = '.ambient-fx-disabled, .mads-power-low, .mads-page-hidden, .cosmic-arrival-active, .mission-lightbox-open, .mineral-atlas-open, .obs-presenting';
  let edgeTarget = null, edgeCentre = null, edgeFrame = 0, edgeX = 0, edgeY = 0;
  function clearEdge() {
    cancelAnimationFrame(edgeFrame);
    edgeFrame = 0;
    edgeTarget?.removeAttribute('data-edge-active');
    edgeTarget?.style.removeProperty('--edge-angle');
    edgeTarget = edgeCentre = null;
  }
  function paintEdge() {
    edgeFrame = 0;
    if (!edgeTarget?.isConnected) return clearEdge();
    const angle = Math.atan2(edgeY - edgeCentre.y, edgeX - edgeCentre.x) * 180 / Math.PI + 90;
    edgeTarget.style.setProperty('--edge-angle', `${angle.toFixed(1)}deg`);
    if (!edgeTarget.hasAttribute('data-edge-active')) edgeTarget.setAttribute('data-edge-active', '');
  }
  document.addEventListener('pointermove', event => {
    const on = event.pointerType === 'mouse' && edgeMedia.matches && !reduced.matches && !root.matches(edgeOff);
    const target = on ? event.target.closest?.(edgeSelector) : null;
    if (!target || target.matches(':disabled, [aria-disabled="true"]')) {
      if (edgeTarget) clearEdge();
      return;
    }
    if (target !== edgeTarget) {
      clearEdge();
      const box = target.getBoundingClientRect();
      edgeTarget = target;
      edgeCentre = { x: box.left + box.width / 2, y: box.top + box.height / 2 };
    }
    edgeX = event.clientX;
    edgeY = event.clientY;
    if (!edgeFrame) edgeFrame = requestAnimationFrame(paintEdge);
  }, { passive: true });
  document.addEventListener('pointerout', event => { if (!event.relatedTarget) clearEdge(); });
  document.addEventListener('scroll', clearEdge, { capture: true, passive: true });
  for (const name of ['resize', 'blur', 'pagehide', 'mads:soft-nav-start', 'mads:fx-state']) window.addEventListener(name, clearEdge);
  window.addEventListener('mads:power-state', event => { if (event.detail?.idle || event.detail?.hidden || event.detail?.lowPower) clearEdge(); });
  edgeMedia.addEventListener('change', clearEdge);
  reduced.addEventListener('change', clearEdge);

  // Backdrops (components/backdrop.css): Bennu waits until the page has loaded and the browser is idle, so its image
  // never shares the first requests with the page's own largest image; then it fades in. Once per document. While the
  // entrance is open (2026-11-29) it comes at load instead: preparing the scene leaves no idle time until the scene's
  // clock starts, so an idle wait landed the Home comet print's decode in the scene's first frame (a 50-230 ms freeze);
  // at load the print decodes behind the opaque dialog.
  const addBackdrop = () => root.classList.add('backdrop-ready');
  const showBackdrop = () => root.classList.contains('cosmic-arrival-active') ? addBackdrop() : (window.requestIdleCallback || setTimeout)(addBackdrop, { timeout: 1200 });
  if (document.readyState === 'complete') showBackdrop();
  else window.addEventListener('load', showBackdrop, { once: true });

  let dock;
  if (fx) {
    dock = document.createElement('div');
    dock.className = 'obs-fx-dock';
    dock.innerHTML = `<button class="obs-fx-settings" type="button" title="Visual effects" aria-label="Visual effects" aria-expanded="false" aria-controls="obs-fx-panel">${icon('settings')}</button>
      <fieldset id="obs-fx-panel" class="obs-fx-panel" hidden><legend>Visual effects</legend>
        <label><input type="radio" name="obs-intensity" value="standard"> Standard</label>
        <label><input type="radio" name="obs-intensity" value="immersive"> Immersive</label>
      </fieldset>`;
    body.appendChild(dock);
    const settings = dock.querySelector('.obs-fx-settings');
    const panel = dock.querySelector('fieldset');
    panel.querySelector('legend').after(fx);
    const coordinates = document.querySelector('.research-coordinates');
    if (coordinates) panel.appendChild(coordinates);
    const compactDock = matchMedia('(max-width: 760px)');
    const sheet = document.querySelector('[data-mobile-nav]');
    const docked = () => panel.parentElement === dock;
    // Open and close apply only to the floating dock; in the navigation sheet the panel is always shown.
    const closeSettings = () => {
      if (!docked()) return;
      panel.hidden = true;
      settings.setAttribute('aria-expanded', 'false');
    };
    // Phones (760 px and below), as on the old site (owner decision E136, 2026-11-18): the one panel moves into the
    // navigation sheet after the theme toggle and the dock is hidden (components/fx-dock.css), so the FX switch stays
    // in reach and no floating control covers the reading column. Wider windows, and a page whose header controller
    // failed (no data-nav-ready, the sheet cannot close), keep the dock. A focus inside the panel follows it: to the
    // Menu button on a phone, to the settings button in the dock.
    const placePanel = () => {
      const restoreFocus = panel.contains(document.activeElement);
      const inSheet = Boolean(compactDock.matches && sheet && root.hasAttribute('data-nav-ready'));
      settings.setAttribute('aria-expanded', 'false');
      const themeToggle = sheet?.querySelector('.theme-toggle');
      if (inSheet && panel.parentElement !== sheet) themeToggle ? themeToggle.after(panel) : sheet.appendChild(panel);
      if (!inSheet && !docked()) dock.appendChild(panel);
      panel.hidden = !inSheet;
      if (restoreFocus) (inSheet ? document.querySelector('[data-nav-toggle]') : settings)?.focus({ preventScroll: true });
    };
    compactDock.addEventListener('change', placePanel);
    placePanel();
    panel.querySelector(`input[value="${intensity}"]`).checked = true;
    settings.addEventListener('click', () => {
      panel.hidden = !panel.hidden;
      settings.setAttribute('aria-expanded', String(!panel.hidden));
    });
    panel.addEventListener('change', event => {
      intensity = event.target.value === 'immersive' ? 'immersive' : 'standard';
      root.dataset.fxIntensity = intensity;
      try { localStorage.setItem('madsFxIntensity', intensity); } catch {}
    });
    document.addEventListener('pointerdown', event => { if (!dock.contains(event.target)) closeSettings(); });
    window.addEventListener('pagehide', closeSettings);
    window.addEventListener('mads:soft-nav-start', closeSettings);
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && docked() && !panel.hidden) { closeSettings(); settings.focus(); }
    });
  }

  const dialog = document.createElement('dialog');
  dialog.className = 'obs-presentation';
  dialog.setAttribute('aria-label', 'Image presentation');
  dialog.innerHTML = `<div class="obs-presentation-surface"><div class="obs-presentation-toolbar">
      <span class="obs-fullscreen-status" role="status" hidden></span>
      <button class="obs-present-fullscreen" type="button" title="Enter browser full screen" aria-label="Enter browser full screen" aria-pressed="false">${icon('fullscreen')}</button>
      <button class="obs-present-close" type="button" title="Close presentation" aria-label="Close presentation">${icon('close')}</button>
    </div>
    <button class="obs-present-prev" type="button" title="Previous image" aria-label="Previous image">${icon('prev')}</button>
    <figure><div class="obs-presentation-stage"><img alt="" decoding="async">
      <div class="obs-presentation-feedback" hidden><span class="obs-image-status" role="status"></span>
        <button class="obs-present-retry" type="button" hidden>Retry image</button>
        <a class="obs-present-original" target="_blank" rel="noopener">Open original image</a>
      </div></div>
      <figcaption aria-live="polite"><span class="obs-presentation-caption"></span><span class="obs-presentation-counter"></span></figcaption>
    </figure>
    <button class="obs-present-next" type="button" title="Next image" aria-label="Next image">${icon('next')}</button></div>`;
  body.appendChild(dialog);
  const surface = dialog.querySelector('.obs-presentation-surface');
  let image = dialog.querySelector('img');
  image.draggable = false;
  const caption = dialog.querySelector('.obs-presentation-caption');
  const counter = dialog.querySelector('.obs-presentation-counter');
  const fullscreen = dialog.querySelector('.obs-present-fullscreen');
  const fullscreenStatus = dialog.querySelector('.obs-fullscreen-status');
  const feedback = dialog.querySelector('.obs-presentation-feedback');
  const imageStatus = dialog.querySelector('.obs-image-status');
  const retryImage = dialog.querySelector('.obs-present-retry');
  const originalImage = dialog.querySelector('.obs-present-original');
  let imageRequest = 0;
  let imageReady = false;
  let images = [];
  let imageIndex = 0;
  let origin = null;
  let touchStart = null;
  let ownsFullscreen = false;
  let fullscreenPending = false;
  let presentationVersion = 0;
  let photoFlight = null;
  let closingPhoto = false;
  const flightAllowed = () => !reduced.matches && !document.hidden &&
    !root.classList.contains('ambient-fx-disabled') && !window.__madsPowerState?.lowPower;
  function stopPhotoFlight() {
    photoFlight?.animation.cancel();
    photoFlight?.node.remove();
    photoFlight = null;
    closingPhoto = false;
    image.style.visibility = '';
  }
  function flyPhoto(tile, returning = false) {
    const interrupted = returning ? photoFlight?.node.getBoundingClientRect() : null;
    stopPhotoFlight();
    const thumbnail = tile?.querySelector('img');
    if (!flightAllowed() || document.fullscreenElement || !thumbnail?.isConnected) return false;
    const small = thumbnail.getBoundingClientRect();
    if (!small.width || small.bottom <= 0 || small.top >= innerHeight) return false;
    const frame = image.getBoundingClientRect();
    const ratio = Number(thumbnail.getAttribute('width')) / Number(thumbnail.getAttribute('height'));
    if (!Number.isFinite(ratio) || !frame.width || !frame.height) return false;
    const width = Math.min(frame.width, frame.height * ratio);
    const height = width / ratio;
    const left = frame.left + (frame.width - width) / 2;
    const top = frame.top + (frame.height - height) / 2;
    const bounds = surface.getBoundingClientRect();
    const node = document.createElement('img');
    node.className = 'obs-photo-flight';
    node.alt = '';
    node.setAttribute('aria-hidden', 'true');
    node.src = returning ? image.currentSrc || image.src : thumbnail.currentSrc || thumbnail.src;
    Object.assign(node.style, { left: `${left - bounds.left}px`, top: `${top - bounds.top}px`, width: `${width}px`, height: `${height}px` });
    surface.append(node);
    image.style.visibility = 'hidden';
    const collapsed = `translate(${small.left - left}px, ${small.top - top}px) scale(${small.width / width})`;
    const expanded = interrupted
      ? `translate(${interrupted.left - left}px, ${interrupted.top - top}px) scale(${interrupted.width / width})`
      : 'none';
    const frames = [{ transform: collapsed }, { transform: expanded }];
    const animation = node.animate(returning ? frames.reverse() : frames, {
      duration: returning ? 220 : 300, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'both'
    });
    photoFlight = { node, animation };
    closingPhoto = returning;
    animation.onfinish = () => {
      stopPhotoFlight();
      if (returning) closePresentation();
    };
    return true;
  }
  // The tile the viewer closes onto comes into view first (owner, 2026-11-30): after stepping to a later photograph its
  // tile can lie far below where the viewer opened, and the photograph flies back to it and the focus returns to it.
  function revealTile(tile) {
    const box = tile.getBoundingClientRect();
    if (box.top < 0 || box.bottom > innerHeight) tile.scrollIntoView({ block: 'center', behavior: 'instant' });
  }
  function requestClosePresentation() {
    imageRequest += 1;
    if (imageReady && !closingPhoto && origin?.hasAttribute('data-photo-index')) {
      const tile = images[imageIndex]?.tile;
      if (tile?.isConnected) { origin = tile; revealTile(tile); }
      if (flyPhoto(tile, true)) return;
    }
    closePresentation();
  }
  function syncFullscreenButton() {
    const active = Boolean(document.fullscreenElement);
    const label = active ? 'Exit browser full screen' : 'Enter browser full screen';
    fullscreen.hidden = !document.fullscreenEnabled && !active;
    fullscreen.disabled = fullscreenPending;
    fullscreen.title = label;
    fullscreen.setAttribute('aria-label', label);
    fullscreen.setAttribute('aria-pressed', String(active));
    fullscreen.innerHTML = icon(active ? 'minimise' : 'fullscreen');
  }
  function powerState() { window.dispatchEvent(new CustomEvent('mads:power-state', { detail: window.__madsPowerState || {} })); }
  function showImage(index) {
    stopPhotoFlight();
    if (!images.length) return;
    imageIndex = (index + images.length) % images.length;
    const item = images[imageIndex];
    const request = ++imageRequest;
    const version = presentationVersion;
    const count = `${String(imageIndex + 1).padStart(2, '0')} / ${String(images.length).padStart(2, '0')}`;
    imageReady = false;
    image.style.opacity = '0';
    image.alt = '';
    caption.textContent = '';
    counter.textContent = '';
    feedback.hidden = false;
    imageStatus.textContent = `Loading image ${imageIndex + 1} of ${images.length}…`;
    retryImage.hidden = true;
    originalImage.href = item.original || item.src;
    const pending = new Image();
    pending.alt = item.caption;
    pending.decoding = 'async';
    pending.draggable = false;
    const current = () => dialog.open && request === imageRequest && version === presentationVersion;
    pending.onload = async () => {
      if (!current()) return;
      try {
        if (typeof pending.decode === 'function') await pending.decode();
      } catch {
        pending.onerror?.();
        return;
      }
      if (!current()) return;
      pending.onload = pending.onerror = null;
      // Replace the image and its description together once this request is decoded.
      if (photoFlight) pending.style.visibility = 'hidden';
      image.replaceWith(pending);
      image = pending;
      imageReady = true;
      caption.textContent = item.caption;
      counter.textContent = count;
      feedback.hidden = true;
      imageStatus.textContent = '';
    };
    pending.onerror = () => {
      if (!current()) return;
      pending.onload = pending.onerror = null;
      stopPhotoFlight();
      imageStatus.textContent = 'This image could not be loaded. Retry or open the original image.';
      retryImage.hidden = false;
    };
    pending.src = item.src;
    dialog.querySelector('.obs-present-prev').disabled = images.length < 2;
    dialog.querySelector('.obs-present-next').disabled = images.length < 2;
  }
  function purgePresentation() {
    stopPhotoFlight();
    presentationVersion += 1;
    imageRequest += 1;
    imageReady = false;
    feedback.hidden = true;
    imageStatus.textContent = '';
    originalImage.removeAttribute('href');
    const version = presentationVersion;
    const returnTarget = origin;
    if (document.fullscreenElement === surface || (ownsFullscreen && document.fullscreenElement)) {
      document.exitFullscreen().then(() => {
        if (version === presentationVersion && !dialog.open && returnTarget?.isConnected) returnTarget.focus({ preventScroll: true });
      }).catch(() => {});
    }
    ownsFullscreen = false;
    images = [];
    imageIndex = 0;
    image.removeAttribute('src');
    image.alt = '';
    caption.textContent = '';
    counter.textContent = '';
    fullscreenStatus.textContent = '';
    fullscreenStatus.hidden = true;
    touchStart = null;
    root.classList.remove('obs-presenting', 'mission-lightbox-open');
    body.classList.remove('obs-presenting', 'mission-lightbox-open');
    powerState();
    if (origin?.isConnected) { origin.focus({ preventScroll: true }); if (origin.hasAttribute('data-photo-index')) revealTile(origin); }
    origin = null;
  }
  function closePresentation() { if (dialog.open) dialog.close(); purgePresentation(); }
  function present(button) {
    const mission = button.hasAttribute('data-present-mission');
    if (mission && !Array.isArray(window.MadsProtectedArchive?.entries)) return;
    const scope = mission ? button.closest('.mission-log-entry') : document.querySelector('.photo-wall');
    if (!scope) return;
    const nodes = [...scope.querySelectorAll(mission ? '.mission-photo-grid figure img' : '.photo-tile img')];
    images = nodes.map(img => ({
      src: (!desktop.matches && img.dataset.mobileFullSrc) || img.dataset.fullSrc || img.currentSrc || img.src,
      original: img.dataset.fullSrc || img.currentSrc || img.src,
      tile: mission ? null : img.closest('[data-photo-index]'),
      caption: img.closest('figure')?.querySelector('figcaption')?.textContent.trim() || img.alt
    })).filter(item => item.src);
    if (!images.length) return;
    origin = button;
    presentationVersion += 1;
    syncFullscreenButton();
    dialog.showModal();
    root.classList.add('obs-presenting', 'mission-lightbox-open');
    body.classList.add('obs-presenting', 'mission-lightbox-open');
    showImage(mission ? 0 : Number(button.dataset.photoIndex || 0));
    powerState();
    dialog.querySelector('.obs-present-close').focus();
    if (button.hasAttribute('data-photo-index')) flyPhoto(button);
  }
  retryImage.addEventListener('click', () => showImage(imageIndex));
  dialog.querySelector('.obs-present-close').addEventListener('click', requestClosePresentation);
  dialog.addEventListener('cancel', event => { event.preventDefault(); requestClosePresentation(); });
  dialog.addEventListener('close', () => { if (!dialog.open && images.length) purgePresentation(); });
  dialog.querySelector('.obs-present-prev').addEventListener('click', () => showImage(imageIndex - 1));
  dialog.querySelector('.obs-present-next').addEventListener('click', () => showImage(imageIndex + 1));
  syncFullscreenButton();
  fullscreen.addEventListener('click', async () => {
    if (fullscreenPending) return;
    stopPhotoFlight();
    const version = presentationVersion;
    fullscreenPending = true;
    fullscreenStatus.hidden = true;
    syncFullscreenButton();
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else {
        // Fullscreen the modal's contents, never its inert page ancestor.
        await surface.requestFullscreen();
        if (!dialog.open || version !== presentationVersion) {
          if (document.fullscreenElement === surface) await document.exitFullscreen();
        } else ownsFullscreen = true;
      }
    } catch {
      if (dialog.open && version === presentationVersion) {
        fullscreenStatus.textContent = 'Browser full screen is unavailable. Image view remains open.';
        fullscreenStatus.hidden = false;
      }
    } finally {
      fullscreenPending = false;
      syncFullscreenButton();
    }
  });
  document.addEventListener('fullscreenchange', () => {
    stopPhotoFlight();
    if (!document.fullscreenElement) ownsFullscreen = false;
    syncFullscreenButton();
  });
  const settlePhotoFlight = () => {
    const wasClosing = closingPhoto;
    stopPhotoFlight();
    if (wasClosing) closePresentation();
  };
  window.addEventListener('resize', settlePhotoFlight);
  reduced.addEventListener('change', settlePhotoFlight);
  window.addEventListener('mads:power-state', () => { if (!flightAllowed()) settlePhotoFlight(); });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); showImage(imageIndex - 1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); showImage(imageIndex + 1); }
  });
  dialog.addEventListener('pointerdown', event => { if (event.pointerType === 'touch') touchStart = { x: event.clientX, y: event.clientY }; });
  dialog.addEventListener('pointerup', event => {
    if (!touchStart) return;
    const dx = event.clientX - touchStart.x;
    const dy = event.clientY - touchStart.y;
    touchStart = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) showImage(imageIndex + (dx < 0 ? 1 : -1));
  });
  dialog.addEventListener('pointercancel', () => { touchStart = null; });
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-present-photos], [data-present-mission], [data-photo-index]');
    if (!button || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (typeof dialog.showModal !== 'function') return;
    event.preventDefault();
    present(button);
  });
  document.addEventListener('mads:research-locked', closePresentation);
  window.addEventListener('pagehide', closePresentation);

  function enhancePage() {
    route = routeOf(activeLink());
    lightOrbit();
    moveBeam();
    const scope = document.querySelector('.mission-log-entry');
    if (scope?.querySelector('.mission-photo-grid img') && !scope.querySelector('[data-present-mission]')) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'button secondary obs-present-launch';
      button.setAttribute('data-present-mission', '');
      button.innerHTML = `${icon('present')}<span>Present images</span>`;
      (scope.querySelector('.mission-record-actions') || scope.querySelector('.research-note-body')).prepend(button);
    }
    document.querySelectorAll('[data-present-photos]').forEach(button => {
      if (!button.querySelector('svg')) button.insertAdjacentHTML('afterbegin', icon('present'));
      button.hidden = typeof dialog.showModal !== 'function';
    });
  }
  let entrance;
  window.addEventListener('mads:soft-nav-start', () => { closePresentation(); entrance?.cancel(); });
  window.addEventListener('mads:soft-nav-ready', () => {
    enhancePage();
    if (!reduced.matches && !window.__madsPowerState?.lowPower) {
      entrance = document.querySelector('main').animate([{ opacity: .5 }, { opacity: 1 }], { duration: 240, easing: 'ease-out' });
    }
  });
  document.addEventListener('mads:mission-log-rendered', enhancePage);
  enhancePage();
})();
