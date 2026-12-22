(function () {
  if (window.__madsLegacyNavigationReady) return;
  window.__madsLegacyNavigationReady = true;

  // Pages opened in place. Their body ui-page-* classes and header state come from the fetched page.
  const softNavPages = new Set([
    "index.html",
    "research.html",
    "ryugu-bennu.html",
    "origins-study.html",
    "paper-shelf.html",
    "cv.html",
    "photography.html",
    "contact.html"
  ]);

  let softNavToken = 0;
  history.scrollRestoration="manual";
  // Save the scroll position once scrolling settles (not every frame: Safari throttles history.replaceState).
  let scrollTimer=0;
  const saveScroll=()=>{clearTimeout(scrollTimer);scrollTimer=0;if(!document.documentElement.classList.contains("mads-soft-nav-active"))history.replaceState({...history.state,madsScrollY:scrollY},"",location.href);};
  window.addEventListener("scroll",()=>{
    if(document.documentElement.classList.contains("mads-soft-nav-active"))return;
    clearTimeout(scrollTimer);scrollTimer=setTimeout(saveScroll,150);
  },{passive:true});
  window.addEventListener("pagehide",()=>{if(scrollTimer)saveScroll();});
  // Only an explicit reading destination gets a second alignment. On phones the
  // initially open notebook can collapse after the browser has followed the hash.
  function readingTarget(hash) {
    if (hash === '#comparison-title' || hash === '#paper-tools') return document.getElementById(hash.slice(1));
    const params = new URLSearchParams(hash.slice(1));
    if (/^[0-3]$/.test(params.get('stage')) && params.get('progress') &&
        Number(params.get('progress')) >= 0 && Number(params.get('progress')) <= 1)
      return document.querySelector('.origins-study .scene-frame');
    return null;
  }

  let finishLanding;
  function settleReading(target) {
    finishLanding?.();
    if (!target) return;
    const abort = new AbortController();
    const {signal} = abort;
    const place = () => {
      if (!signal.aborted && target.isConnected) target.scrollIntoView({block:'start',behavior:'instant'});
    };
    const stop = () => abort.abort();
    finishLanding = stop;
    for (const type of ['wheel','touchstart','pointerdown','keydown','pagehide','popstate','mads:soft-nav-before-swap'])
      window.addEventListener(type,stop,{once:true,passive:true,signal});
    const changes = new ResizeObserver(place);
    changes.observe(document.querySelector('main'));
    const timeout = setTimeout(stop,4500);
    signal.addEventListener('abort',()=>{changes.disconnect();clearTimeout(timeout);});
    window.addEventListener('load',place,{once:true,signal});
    document.fonts?.ready.then(place);
    requestAnimationFrame(place);
  }

  // A reload, or a Back or Forward that loads the page again, opens where the reader was (owner, 2026-11-30): with manual
  // restoration the browser would open at the top. Fonts and late pictures can move the page, so it is set again at
  // load, unless the reader has already moved.
  const reopenedY=history.state?.madsScrollY,reopened=performance.getEntriesByType?.("navigation")[0]?.type;
  if((reopened==="reload"||reopened==="back_forward")&&Number.isFinite(reopenedY)&&reopenedY>=0){
    let moved=false;for(const type of ["wheel","touchstart","keydown","pointerdown"])window.addEventListener(type,()=>{moved=true;},{once:true,passive:true});
    const reopen=()=>{if(!moved)window.scrollTo({top:reopenedY,behavior:"instant"});};
    reopen();window.addEventListener("load",reopen,{once:true});document.fonts?.ready.then(reopen);
  }
  // A fresh load of a shared mission link brings its chapter into view, again at load and once the player is ready,
  // as fonts and the stage settle, unless the reader has moved.
  else if(location.hash.startsWith("#mission-view=")){
    let moved=false;for(const type of ["wheel","touchstart","keydown","pointerdown"])window.addEventListener(type,()=>{moved=true;},{once:true,passive:true});
    const open=()=>{if(!moved)missionHeading()?.scrollIntoView({block:"start",behavior:"instant"});};
    const player=document.querySelector("[data-sample-missions]");
    if(player){const watch=new MutationObserver(()=>{if(player.dataset.ready){watch.disconnect();requestAnimationFrame(open);}});watch.observe(player,{attributes:true,attributeFilter:["data-ready"]});setTimeout(()=>watch.disconnect(),10000);}
    open();window.addEventListener("load",open,{once:true});document.fonts?.ready.then(open);
  }
  else settleReading(readingTarget(location.hash));
  let contentAnimation;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  function stopContentAnimation() {
    if (!contentAnimation) return;
    contentAnimation.commitStyles();
    contentAnimation.cancel();
    contentAnimation = undefined;
  }
  async function fadeContent(main, opacity, duration) {
    stopContentAnimation();
    if (reducedMotion.matches) { main.style.opacity = String(opacity); return; }
    const animation = main.animate([{ opacity: getComputedStyle(main).opacity }, { opacity }], {
      duration, easing: 'cubic-bezier(.2,0,.3,1)', fill: 'forwards'
    });
    contentAnimation = animation;
    await animation.finished.catch(() => {});
    if (contentAnimation === animation) {
      main.style.opacity = String(opacity);
      animation.cancel();
      contentAnimation = undefined;
    }
  }
  // Backdrop cross-fade (owner, 2026-11-28): every page has its own picture (body::before, components/backdrop.css) and
  // Home its opening plate. On a soft navigation the old picture moves onto one layer of its own (.backdrop-fade),
  // which dissolves while the new page's picture develops; the sheet and the text swap as before. Only opacity
  // changes, nothing moves, and nothing waits for it. Reduced motion, FX off, low power, more contrast and forced
  // colours swap at once.
  const FADE_MS = 760, FADE_EASE = 'cubic-bezier(.4,0,.2,1)';
  const root = document.documentElement;
  let fade = null;
  const instantBackdrop = () => reducedMotion.matches || root.classList.contains('ambient-fx-disabled') ||
    root.classList.contains('mads-power-low') || !(root.classList.contains('backdrop-ready') || root.dataset.homePrint) ||
    matchMedia('(prefers-contrast: more), (forced-colors: active)').matches || typeof Element.prototype.animate !== 'function';
  function endFade() {
    if (!fade) return;
    const ended = fade;
    fade = null;
    // One frame with the page's picture at rest and no transition, so it does not ease back in on its own.
    root.dataset.backdropFade = 'run';
    ended.animations.forEach(animation => animation.cancel());
    ended.layer.remove();
    requestAnimationFrame(() => { if (!fade) delete root.dataset.backdropFade; });
    dispatchSoftNavEvent('mads:backdrop-fade-end', {});
  }
  // The old picture: Home's opening plate while any of it shows, else the page's backdrop.
  function captureBackdrop(main) {
    endFade();
    if (instantBackdrop()) return;
    const layer = document.createElement('div');
    layer.className = 'backdrop-fade';
    layer.setAttribute('aria-hidden', 'true');
    const style = layer.style;
    const sky = main.querySelector('.home-opening__sky');
    const box = sky && sky.getBoundingClientRect();
    const skyStyle = sky && getComputedStyle(sky);
    let from;
    if (sky && skyStyle.display !== 'none' && box.bottom > 0 && box.top < innerHeight && parseFloat(skyStyle.opacity) > 0) {
      const print = getComputedStyle(sky, '::before');
      const layers = print.backgroundImage !== 'none' && parseFloat(print.opacity) >= .5 ? [print, skyStyle] : [skyStyle];
      layer.classList.add('backdrop-fade--plate');
      for (const property of ['backgroundImage', 'backgroundPosition', 'backgroundSize', 'backgroundRepeat']) style[property] = layers.map(item => item[property]).join(', ');
      style.backgroundColor = skyStyle.backgroundColor;
      style.maskImage = skyStyle.maskImage;
      if (skyStyle.position === 'fixed') {
        style.height = skyStyle.height;
        style.translate = skyStyle.translate;
        style.scale = skyStyle.scale;
        style.transformOrigin = skyStyle.transformOrigin;
      } else {
        style.inset = `${box.top}px auto auto ${box.left}px`;
        style.width = `${box.width}px`;
        style.height = `${box.height}px`;
      }
      from = parseFloat(skyStyle.opacity);
      main.before(layer);
    } else {
      const picture = getComputedStyle(document.body, '::before');
      if (picture.display === 'none' || picture.visibility !== 'visible' || picture.maskImage === 'none') return;
      style.maskImage = picture.maskImage;
      style.maskPosition = picture.maskPosition;
      from = parseFloat(picture.opacity);
      document.body.prepend(layer);
    }
    style.opacity = String(from);
    root.dataset.backdropFade = 'hold';
    fade = { layer, animations: [] };
  }
  // After the swap: the new page's picture (and Home's plate) develops from nothing while the old layer dissolves. All
  // three start paused at their first frame and run once the new picture has decoded (at most 400 ms later).
  async function developBackdrop(main) {
    const current = fade;
    if (!current) return;
    root.dataset.backdropFade = 'run';
    const timing = { duration: FADE_MS, easing: FADE_EASE };
    const sky = main.querySelector('.home-opening__sky');
    try {
      current.animations.push(document.body.animate([{ opacity: 0, offset: 0 }], { ...timing, pseudoElement: '::before' }));
      if (sky) current.animations.push(sky.animate([{ opacity: 0, offset: 0 }], timing));
    } catch {}
    const out = current.layer.animate([{ opacity: 0 }], { ...timing, fill: 'forwards' });
    current.animations.push(out);
    current.animations.forEach(animation => animation.pause());
    const url = (getComputedStyle(document.body, '::before').maskImage.match(/url\("?([^")]+)"?\)/) || [])[1];
    if (url) {
      const image = new Image();
      image.src = url;
      await Promise.race([image.decode().catch(() => {}), new Promise(resolve => setTimeout(resolve, 400))]);
    }
    if (fade !== current) return;
    current.animations.forEach(animation => animation.play());
    await out.finished.catch(() => {});
    if (fade === current) endFade();
  }

  const documentKey = url => {
    const parsed = new URL(url, window.location.href);
    // The shelf owns its query via replaceState and restores it on popstate.
    // A same-filter fragment must keep the current, already filtered DOM.
    return parsed.pathname.endsWith('/paper-shelf.html') ? parsed.pathname : parsed.pathname + parsed.search;
  };
  let renderedDocument = documentKey(window.location.href);

  function dispatchSoftNavEvent(name, detail) {
    window.dispatchEvent(new CustomEvent(name, { detail }));
  }

  function beginSoftNav(url, headerLink) {
    softNavToken += 1;
    stopContentAnimation();
    const token = softNavToken;
    const detail = { url, headerLink };
    document.documentElement.classList.add("mads-soft-nav-active");
    document.body.classList.add("mads-soft-nav-active");
    document.querySelector('main')?.setAttribute('aria-busy', 'true');
    dispatchSoftNavEvent("mads:soft-nav-start", detail);
    return token;
  }

  function endSoftNav(token, detail) {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (token !== softNavToken) return;
        document.documentElement.classList.remove("mads-soft-nav-active");
        document.body.classList.remove("mads-soft-nav-active");
        document.querySelector('main')?.removeAttribute('aria-busy');
        history.replaceState({...history.state,madsScrollY:scrollY}, '', location.href);
        dispatchSoftNavEvent("mads:soft-nav-end", detail);
      });
    });
  }

  // A shared mission link opens on its chapter (owner, 2026-11-30): the chapter heading under the header and the model
  // below it, on a phone too; the section's opening is skipped. Scroll padding keeps the header clear.
  function missionHeading() {
    return document.querySelector('[data-sample-missions] .mission-stage-heading') || document.getElementById('missions-title');
  }
  function restorePosition(url, savedY) {
    const hash = new URL(url, location.href).hash;
    if (savedY !== undefined) { window.scrollTo({top:savedY,behavior:'instant'}); return; }
    const reading = readingTarget(hash);
    if (reading) {
      reading.scrollIntoView({block:'start',behavior:'instant'});
      settleReading(reading);
      return reading;
    }
    let target;
    try { target = hash.startsWith('#mission-view=') ? missionHeading() : hash && !hash.startsWith('#observe=') ? document.getElementById(decodeURIComponent(hash.slice(1))) : null; } catch {}
    if (target) target.scrollIntoView({block:'start',behavior:'instant'});
    else if (!hash.startsWith('#observe=')) window.scrollTo({top:0,behavior:'instant'});
    return hash.startsWith('#mission-view=') ? null : target;
  }

  function cancelPendingNavigation() {
    softNavToken += 1;
    stopContentAnimation();
    endFade();
    const main = document.querySelector('main');
    if (main) { main.style.opacity = '1'; main.removeAttribute('aria-busy'); }
    document.documentElement.classList.remove('mads-soft-nav-active');
    document.body.classList.remove('mads-soft-nav-active');
    dispatchSoftNavEvent('mads:soft-nav-end', {url:location.href,pageName:pageNameFromUrl(location.href)});
  }

  function pageNameFromUrl(url) {
    const name = new URL(url, window.location.href).pathname.split("/").pop();
    return name || "index.html";
  }

  function setCurrentNav(nextDoc) {
    const nextLinks = Array.from(nextDoc.querySelectorAll(".nav a"));
    document.querySelectorAll(".nav a").forEach((link) => {
      const next = nextLinks.find((item) => item.getAttribute("href") === link.getAttribute("href"));
      const current = next && next.getAttribute("aria-current");
      if (current) {
        link.setAttribute("aria-current", current);
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  function setBodyPageClass(nextDoc) {
    const isPageClass = (className) => className.indexOf("ui-page-") === 0;
    const nextClasses = Array.from(nextDoc.body.classList).filter(isPageClass);
    Array.from(document.body.classList).filter(isPageClass).forEach((className) => {
      if (!nextClasses.includes(className)) document.body.classList.remove(className);
    });
    document.body.classList.add(...nextClasses);
  }

  // Lifecycle contract: the shell (header, entrance dialog, shared scripts, theme preload) stays in place and
  // runs once per document. Only scripts the fetched page marks data-page-script (src/data/site.ts) run again,
  // so the header controller and the entrance opener can never re-run over another page. A bundled module
  // (Astro cannot mark it) loads only if this document does not have it yet, and then listens for the
  // mads:soft-nav-* events itself. The list is taken before the swap, because swapping moves the fetched <main>
  // (and a marked script inside it, such as research.html's forwarder) out of nextDoc.
  function pageScripts(nextDoc) {
    return Array.from(nextDoc.querySelectorAll('body script[data-page-script], body script[type="module"][src]'));
  }
  function runPageScripts(scripts) {
    scripts.forEach((script) => {
      const src = script.getAttribute("src");
      const fresh = document.createElement("script");
      if (script.type === "module") {
        fresh.type = "module";
        if (src && Array.from(document.scripts).some(item => item.type === "module" && item.src === new URL(src, window.location.href).href)) return;
      }
      if (src) {
        fresh.src = src;
        if (script.defer) fresh.defer = true;
      } else {
        const code = script.textContent || "";
        if (!code.trim()) return;
        fresh.textContent = code;
      }
      document.body.appendChild(fresh);
      if (src) {
        fresh.addEventListener("load", () => fresh.remove(), { once: true });
      } else {
        fresh.remove();
      }
    });
  }

  // The shell module and stylesheets in a page's <head>, as absolute URLs. Every page shares them and their names
  // carry content hashes, so a fetched page that names one this document lacks comes from a deploy made after this
  // tab loaded: the lazy chunks this document's shell would import are gone from the server.
  function shellAssets(doc, base) {
    return Array.from(doc.head ? doc.head.querySelectorAll('script[type="module"][src], link[rel~="stylesheet"][href]') : [])
      .map(element => new URL(element.getAttribute(element.tagName === "LINK" ? "href" : "src"), base).href);
  }
  function fromNewerDeploy(nextDoc, url) {
    const loaded = new Set(shellAssets(document, document.baseURI));
    return shellAssets(nextDoc, url).some(href => !loaded.has(href));
  }

  async function navigate(url, pushState, restoreY, headerLink, footerHome) {
    const token = beginSoftNav(url, headerLink);
    let pageName = pageNameFromUrl(url);

    try {
      const response = await fetch(url, { credentials: "same-origin" });
      if (token !== softNavToken) return;
      if (!response.ok) {
        window.location.href = url;
        return;
      }

      const html = await response.text();
      if (token !== softNavToken) return;
      const nextDoc = new DOMParser().parseFromString(html, "text/html");
      const nextMain = nextDoc.querySelector("main");
      const currentMain = document.querySelector("main");
      if (!nextMain || !currentMain) {
        window.location.href = url;
        return;
      }
      // After a deploy, load the page in full instead of swapping <main> into a shell that is out of date. A Back or
      // Forward step has already moved to url, so that case reloads.
      if (fromNewerDeploy(nextDoc, url)) {
        if (pushState) window.location.href = url;
        else window.location.reload();
        return;
      }

      captureBackdrop(currentMain);
      await fadeContent(currentMain, 0, 140);
      if (token !== softNavToken) return;
      document.title = nextDoc.title || document.title;
      for(const selector of ['link[rel="canonical"]','meta[property^="og:"]','meta[name^="twitter:"]']) {
        nextDoc.querySelectorAll(selector).forEach(next=>{const key=next.getAttribute('property')||next.getAttribute('name');const current=key?document.head.querySelector('meta['+(next.hasAttribute('property')?'property':'name')+'="'+key+'"]'):document.head.querySelector(selector);if(current)current.replaceWith(next.cloneNode(true));});
      }
      // Robots and structured data as a direct load of the next page has them (owner, 2026-11-30).
      const nextRobots=nextDoc.head.querySelector('meta[name="robots"]'),currentRobots=document.head.querySelector('meta[name="robots"]');
      if(nextRobots&&currentRobots)currentRobots.setAttribute('content',nextRobots.getAttribute('content')||'');
      else if(nextRobots)document.head.append(nextRobots.cloneNode());
      else currentRobots?.remove();
      document.head.querySelectorAll('script[type="application/ld+json"]').forEach(node=>node.remove());
      nextDoc.head.querySelectorAll('script[type="application/ld+json"]').forEach(node=>document.head.append(node.cloneNode(true)));
      const nextDescription = nextDoc.querySelector('meta[name="description"]');
      const currentDescription = document.querySelector('meta[name="description"]');
      if (nextDescription && currentDescription) {
        currentDescription.setAttribute("content", nextDescription.getAttribute("content") || "");
      }

      dispatchSoftNavEvent("mads:soft-nav-before-swap", { url, pageName });
      const scripts = pageScripts(nextDoc);
      nextMain.style.opacity = "0";
      if (footerHome) nextMain.classList.add('return-from-imprint');
      currentMain.replaceWith(nextMain);
      // The footer credits the pictures of its own page (SiteFooter.astro): swap the line with main.
      const nextCredits = nextDoc.querySelector("[data-footer-credits]");
      const currentCredits = document.querySelector("[data-footer-credits]");
      if (nextCredits && currentCredits) currentCredits.replaceWith(nextCredits);
      renderedDocument = documentKey(url);
      pageName = pageNameFromUrl(url);
      setCurrentNav(nextDoc);
      setBodyPageClass(nextDoc);
      developBackdrop(nextMain);
      if (pushState) {
        history.pushState({ madsSoftNav: true }, "", url);
      }
      runPageScripts(scripts);
      dispatchSoftNavEvent("mads:soft-nav-content", { url, pageName });
      const target=restorePosition(url, restoreY);
      // A link to a section of another page hands the focus to that section's heading, so the next Tab follows it (owner,
      // 2026-11-30); every other arrival focuses the page's h1, as before.
      const heading=(restoreY===undefined&&target&&(target.matches('h1,h2,h3,h4')?target:target.querySelector('h2,h3,h4')||target))||nextMain.querySelector('h1')||nextMain;
      if(!heading.matches('a[href],button,input,select,textarea,[tabindex]'))heading.setAttribute('tabindex','-1');heading.focus({preventScroll:true});
      dispatchSoftNavEvent("mads:soft-nav-ready", { url, pageName, headerLink });
      await fadeContent(nextMain, 1, 260);
    } catch {
      if (token === softNavToken) window.location.href = url;
    } finally {
      endSoftNav(token, { url, pageName });
    }
  }

  document.addEventListener("click", (event) => {
    const link = event.target.closest && event.target.closest(".site-header a[href], main a[href], .site-footer a[href]");
    if (!link || link.hasAttribute("data-full-nav")) return;
    if (event.defaultPrevented || link.hasAttribute("download") || (link.target && link.target !== "_self")) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;

    const target = new URL(link.getAttribute("href"), window.location.href);
    if (target.origin !== window.location.origin) return;
    if (!target.pathname.endsWith(".html") && target.pathname !== "/" && target.pathname !== window.location.pathname) return;

    // A page that keeps its own state in the address (Paper Shelf's ?q=) is a new visit when the link names another
    // state, so the header's Paper Shelf opens the whole shelf (owner, 2026-11-30).
    const headerLink = link.closest('header') ? link : null;
    if(documentKey(target.href)===renderedDocument&&target.search===location.search){
      cancelPendingNavigation();
      if(!target.hash){
        event.preventDefault();
        if(location.hash) history.pushState({madsSoftNav:true,madsScrollY:0},'',target.href);
        window.scrollTo({top:0,behavior:reducedMotion.matches?'instant':'smooth'});
        const heading=document.querySelector('main h1');
        heading?.setAttribute('tabindex','-1');heading?.focus({preventScroll:true});
        if (headerLink) dispatchSoftNavEvent('mads:header-reselect', { headerLink });
      }
      return;
    }
    if(!softNavPages.has(pageNameFromUrl(target.href)))return;
    event.preventDefault();
    history.replaceState({...history.state,madsScrollY:scrollY},"",location.href);
    navigate(target.href, true, undefined, headerLink, link.hasAttribute('data-footer-home'));
  });

  window.addEventListener("popstate", (event) => {
    if (documentKey(window.location.href) === renderedDocument) {
      cancelPendingNavigation();
      const url=location.href, savedY=event.state?.madsScrollY;
      // The shelf rebuilds its filtered list on the same popstate. Let it finish
      // before applying the saved Y, or the shorter list clips the destination.
      if (location.pathname.endsWith('/paper-shelf.html') && Number.isFinite(savedY)) {
        requestAnimationFrame(()=>{if(location.href===url)restorePosition(url,savedY);});
      } else restorePosition(url,savedY);
      return;
    }
    navigate(window.location.href, false, event.state?.madsScrollY);
  });
})();
