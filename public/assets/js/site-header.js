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
  const collapsibleNavigationMedia = window.matchMedia(COLLAPSIBLE_NAVIGATION_MEDIA);

  function close() {
    if (collapsibleNavigationMedia.matches && navigation.contains(document.activeElement)) {
      toggle.focus({ preventScroll: true });
    }
    document.documentElement.classList.remove("mobile-nav-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
  }

  toggle.addEventListener("click", () => {
    const open = !document.documentElement.classList.contains("mobile-nav-open");
    document.documentElement.classList.toggle("mobile-nav-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }, { signal });

  navigation.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest("a");
    if (!link || link.hasAttribute("download") || (link.target && link.target !== "_self")) return;
    close();
  }, { signal });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      close();
      toggle.focus();
    }
  }, { signal });

  function syncNavigationMode() {
    if (!collapsibleNavigationMedia.matches) close();
  }

  window.addEventListener("resize", syncNavigationMode, { signal });
  collapsibleNavigationMedia.addEventListener("change", syncNavigationMode, { signal });
  window.addEventListener("pageshow", close, { signal });
  window.addEventListener("mads:soft-nav-ready", close, { signal });
  close();
  document.documentElement.setAttribute("data-nav-ready", "");
})();
