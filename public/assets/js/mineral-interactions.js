(() => {
  if (window.__madsMineralReady) return;
  window.__madsMineralReady = true;
  const root = document.documentElement;
  const desktop = matchMedia('(min-width: 761px) and (pointer: fine)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fxAllowed = () => desktop.matches && !reduced.matches && !document.hidden &&
    !root.classList.contains('ambient-fx-disabled') && !window.__madsPowerState?.idle && !window.__madsPowerState?.lowPower;
  const svgNS = 'http://www.w3.org/2000/svg';
  const element = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  };
  // Lucide share-2 and x, under the existing Lucide ISC licence.
  const networkIcon = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98m-.01-10.98-6.82 3.98"/></svg>';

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

  const atlas = element('dialog', 'evidence-atlas');
  atlas.setAttribute('aria-labelledby', 'atlas-title');
  atlas.innerHTML = '<header class="atlas-header"><div><p class="atlas-kicker">Orgueil / CI1</p><h2 id="atlas-title">Research atlas</h2></div><button type="button" class="atlas-close" aria-label="Close research atlas" title="Close"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m18 6-12 12M6 6l12 12"/></svg></button></header><div class="atlas-layout"><div class="atlas-map" role="group" aria-label="Source relationships"></div><section class="atlas-detail" aria-label="Selected sources" tabindex="0"></section></div><footer class="atlas-footer">Research context and source relationships; not a mineral identification.</footer>';
  document.body.append(atlas);
  const map = atlas.querySelector('.atlas-map');
  const detail = atlas.querySelector('.atlas-detail');
  let groups = [];
  let opener = null;
  function clearAtlas() {
    groups = [];
    atlas.classList.remove('atlas-public');
    map.setAttribute('role', 'group');
    map.setAttribute('aria-label', 'Source relationships');
    map.removeAttribute('aria-orientation');
    detail.removeAttribute('role');
    detail.removeAttribute('aria-labelledby');
    detail.removeAttribute('id');
    detail.setAttribute('aria-label', 'Selected sources');
    map.replaceChildren();
    detail.replaceChildren();
    const wasOpen = root.classList.contains('mineral-atlas-open');
    root.classList.remove('mineral-atlas-open');
    if (wasOpen) window.dispatchEvent(new CustomEvent('mads:power-state', { detail: window.__madsPowerState }));
    if (opener?.isConnected) opener.focus({ preventScroll: true });
    opener = null;
  }
  function closeAtlas() {
    if (atlas.open) atlas.close();
    clearAtlas();
  }
  atlas.querySelector('.atlas-close').addEventListener('click', closeAtlas);
  atlas.addEventListener('close', () => { if (!atlas.open) clearAtlas(); });
  atlas.addEventListener('cancel', event => { event.preventDefault(); closeAtlas(); });
  atlas.addEventListener('click', event => { if (event.target === atlas) closeAtlas(); });
  atlas.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const controls = [...atlas.querySelectorAll('button, a[href], [tabindex]')].filter(node => node.tabIndex >= 0);
    const first = controls[0], last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
  function renderDetail(group) {
    detail.replaceChildren(element('p', 'atlas-kicker', group.kind), element('h3', '', group.title));
    if (group.text) detail.append(element('p', 'atlas-description', group.text));
    if (group.id === 'material') {
      const specimenLink = element('a', 'atlas-source-button', 'View Orgueil specimen in Samples');
      specimenLink.href = 'ryugu-bennu.html#observe=1&view=sample&material=orgueil';
      specimenLink.addEventListener('click', closeAtlas);
      detail.append(specimenLink);
    }
    for (const item of group.items || []) {
      const row = element('article', 'atlas-source');
      if (item.title) row.append(element('h4', '', item.title));
      if (item.text) row.append(element('p', '', item.text));
      if (item.answer) {
        const answer = element('p');
        answer.append(element('strong', '', 'Answers: '), item.answer);
        const limitation = element('p');
        limitation.append(element('strong', '', 'Limitations: '), item.limitation);
        row.append(answer, limitation);
      }
      if (item.status) {
        const status = element('p', 'atlas-status');
        status.append(element('strong', '', 'Status: '), item.status);
        row.append(status);
      }
      if (item.href) {
        const link = element('a', '', item.linkLabel || 'Open source');
        link.href = item.href;
        row.append(link);
      }
      detail.append(row);
    }
    detail.scrollTop = 0;
  }
  function selectGroup(id) {
    const group = groups.find(item => item.id === id);
    if (!group) return;
    map.querySelectorAll('[role="tab"]').forEach(button => {
      const selected = button.dataset.group === id;
      button.setAttribute('aria-selected', String(selected));
      button.tabIndex = selected ? 0 : -1;
    });
    detail.setAttribute('aria-labelledby', `atlas-step-${id}`);
    renderDetail(group);
  }
  function renderPublicWorkflow(data, papers) {
    atlas.classList.add('atlas-public');
    map.setAttribute('role', 'tablist');
    map.setAttribute('aria-label', 'Research workflow');
    map.setAttribute('aria-orientation', 'vertical');
    detail.id = 'atlas-workflow-detail';
    detail.setAttribute('role', 'tabpanel');
    detail.removeAttribute('aria-label');
    // Project facts (question, sub-questions, methods and their statuses) come from src/data/project.mjs
    // through EvidenceAtlasData.astro; this quick view only arranges them.
    const methods = (data.methods || []).map(method => ({ ...method, status: method.status && data.statusAsOf ? `${method.status} (as of ${data.statusAsOf})` : method.status }));
    groups = [
      { id: 'material', label: 'Material', summary: 'Orgueil CI1 meteorite', kind: '01 / Material', title: 'Orgueil CI1', text: data.materialSummary, items: [
        { title: 'From specimen to mineral', text: 'A meteorite specimen, or a bright grain in an electron image, does not identify dolomite. Mineral identity requires chemical and structural evidence.' }
      ] },
      { id: 'question', label: 'Question', summary: 'How did dolomite form?', kind: '02 / Question', title: 'How did dolomite form in Orgueil?', text: data.question, items: data.subQuestions || [] },
      { id: 'methods', label: 'Methods', summary: data.methodsShort || 'SEM / EPMA / XRD / TEM', kind: '03 / Methods', title: 'Connect texture, chemistry and structure', text: 'Each method addresses a different part of the question. This analytical pathway is not a claim that every measurement has been completed.', items: methods },
      { id: 'evidence', label: 'Evidence', summary: 'Public reading', kind: '04 / Evidence', title: 'What the public reading can show', text: 'Public references provide research context, not this project\'s experimental results.', items: [
        { title: 'Public references', text: 'Published studies from the Paper Shelf. These are project background, not citations for or proof of a result in this project.' },
        { title: 'This project\'s records', text: 'Laboratory records, measurements and interpretations from this project are unpublished and are not part of this website.' },
        ...papers
      ] }
    ];
    groups.forEach((group, i) => {
      const tab = element('button', 'atlas-step');
      tab.type = 'button';
      tab.id = `atlas-step-${group.id}`;
      tab.dataset.group = group.id;
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', detail.id);
      tab.setAttribute('aria-selected', 'false');
      tab.tabIndex = -1;
      const number = element('span', 'atlas-step-number', `0${i + 1}`);
      number.setAttribute('aria-hidden', 'true');
      const label = element('span', 'atlas-step-label');
      label.append(element('strong', '', group.label), element('small', '', group.summary));
      tab.append(number, label);
      tab.addEventListener('click', () => selectGroup(group.id));
      tab.addEventListener('keydown', event => {
        if (!['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const index = event.key === 'Home' ? 0 : event.key === 'End' ? groups.length - 1 : (i + (event.key === 'ArrowDown' ? 1 : -1) + groups.length) % groups.length;
        selectGroup(groups[index].id);
        map.querySelectorAll('[role="tab"]')[index].focus();
      });
      map.append(tab);
    });
  }
  function openAtlas(button) {
    const dataNode = document.querySelector('[data-public-atlas-data]');
    if (!dataNode) return;
    const data = JSON.parse(dataNode.content.textContent);
    closeAtlas();
    opener = button;
    const papers = data.literature.map(paper => ({ title: paper.title, text: `${paper.authors}. ${paper.summary}`, href: paper.href, linkLabel: 'Paper Shelf record' }));
    renderPublicWorkflow(data, papers);
    root.classList.add('mineral-atlas-open');
    window.dispatchEvent(new CustomEvent('mads:power-state', { detail: window.__madsPowerState }));
    atlas.showModal();
    selectGroup('material');
    atlas.querySelector('.atlas-close').focus();
  }
  function enhance() {
    document.querySelectorAll('[data-polarisation]').forEach(button => button.setAttribute('aria-pressed', 'false'));
    document.querySelectorAll('[data-public-atlas]').forEach(button => { if (!button.querySelector('svg')) button.insertAdjacentHTML('afterbegin', networkIcon); });
  }
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-public-atlas]');
    if (button) openAtlas(button);
  });
  function stopEffects() { stopCleavage(); stopPolarisation(); }
  window.addEventListener('mads:soft-nav-start', ({ detail }) => {
    stopEffects();
    closeAtlas();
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
  window.addEventListener('pagehide', () => { stopEffects(); closeAtlas(); });
  window.addEventListener('blur', stopEffects);
  window.addEventListener('mads:fx-state', () => { if (!fxAllowed()) stopEffects(); });
  window.addEventListener('mads:power-state', () => { if (!fxAllowed()) stopEffects(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopEffects(); });
  desktop.addEventListener('change', stopEffects);
  reduced.addEventListener('change', stopEffects);
  enhance();
})();
