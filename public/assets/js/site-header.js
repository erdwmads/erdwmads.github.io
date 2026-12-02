(function () {
  const COLLAPSIBLE_NAVIGATION_MEDIA = "(max-width: 760px)";
  document.documentElement.removeAttribute("data-nav-ready");
  window.__madsSiteHeaderAbort?.abort();
  const controller = new AbortController();
  const signal = controller.signal;
  window.__madsSiteHeaderAbort = controller;

  // The brand's entrance (brand-mark.js) plays once a session, with FX on and motion allowed. Decided here, before the
  // first paint, so the grain waits off its place instead of showing and then leaving it.
  try {
    if (sessionStorage.getItem("mads-brand-landed-v1") !== "done" && localStorage.getItem("madsAmbientFxEnabled") !== "0" &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches) document.documentElement.classList.add("brand-landing");
  } catch {}

  const toggle = document.querySelector("[data-nav-toggle]");
  const navigation = document.querySelector("[data-mobile-nav]");
  if (!toggle || !navigation) return;
  const root = document.documentElement;
  const collapsibleNavigationMedia = window.matchMedia(COLLAPSIBLE_NAVIGATION_MEDIA);
  const reducedMotionMedia = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Closing from the Menu button, Escape or a link, the sheet's items leave in turn (nav-sheet-out in
  // components/header.css) while html.mobile-nav-closing keeps the sheet shown and inert; it folds once they have gone,
  // also when the link's soft navigation has already shown the next page. An item still coming in leaves from where it
  // is (--sheet-from), so none shows whole before it goes. Every other close (a wider window, pageshow, a soft
  // navigation with no leave running, reduced motion) folds it at once.
  let closing = 0;
  let held = [];
  function fold() {
    closing += 1;
    root.classList.remove("mobile-nav-closing");
    navigation.inert = false;
    held.forEach((item) => item.style.removeProperty("--sheet-from"));
    held = [];
  }
  function hold() {
    for (const part of navigation.getAnimations?.({ subtree: true }) ?? []) {
      const item = part.animationName === "nav-sheet-in" && part.effect?.target;
      if (!item?.style) continue;
      item.style.setProperty("--sheet-from", getComputedStyle(item).opacity);
      held.push(item);
    }
  }
  function leave() {
    const parts = (navigation.getAnimations?.({ subtree: true }) ?? []).filter((part) => part.animationName === "nav-sheet-out");
    if (!parts.length) { fold(); return; }
    const turn = closing;
    const done = () => { if (turn === closing) fold(); };
    Promise.all(parts.map((part) => part.finished)).then(done, done);
    setTimeout(done, 1000);
  }

  function close(animate = false) {
    const leaving = animate && root.classList.contains("mobile-nav-open") && collapsibleNavigationMedia.matches && !reducedMotionMedia.matches;
    if (collapsibleNavigationMedia.matches && navigation.contains(document.activeElement)) {
      toggle.focus({ preventScroll: true });
    }
    fold();
    // Read the arriving items while they still run: once the open class has gone, their animations are cancelled.
    if (leaving) hold();
    root.classList.remove("mobile-nav-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
    if (leaving) {
      root.classList.add("mobile-nav-closing");
      navigation.inert = true;
      leave();
    }
  }

  toggle.addEventListener("click", () => {
    if (root.classList.contains("mobile-nav-open")) { close(true); return; }
    fold();
    root.classList.add("mobile-nav-open");
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "Close menu");
  }, { signal });

  navigation.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest("a");
    if (!link || link.hasAttribute("download") || (link.target && link.target !== "_self")) return;
    close(true);
  }, { signal });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      close(true);
      toggle.focus();
    }
  }, { signal });

  function syncNavigationMode() {
    if (!collapsibleNavigationMedia.matches) close();
  }

  window.addEventListener("resize", syncNavigationMode, { signal });
  collapsibleNavigationMedia.addEventListener("change", syncNavigationMode, { signal });
  window.addEventListener("pageshow", () => close(), { signal });
  window.addEventListener("mads:soft-nav-ready", () => { if (!root.classList.contains("mobile-nav-closing")) close(); }, { signal });
  signal.addEventListener("abort", fold);
  close();
  document.documentElement.setAttribute("data-nav-ready", "");
})();
