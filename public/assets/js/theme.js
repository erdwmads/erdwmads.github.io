(function () {
  const root = document.documentElement;
  const storageKey = "mads-theme";

  function readSavedTheme() {
    try {
      return localStorage.getItem(storageKey);
    } catch (error) {
      return null;
    }
  }

  function saveTheme(theme) {
    try {
      localStorage.setItem(storageKey, theme);
    } catch (error) {
      // Visual theme still changes if storage is unavailable.
    }
  }

  function applyTheme(theme) {
    const useSpace = theme === "space";

    root.toggleAttribute("data-theme-space", useSpace);
    root.setAttribute("data-theme", useSpace ? "space" : "light");
    root.classList.toggle("theme-preloaded-space", useSpace);
    root.style.backgroundColor = useSpace ? "#0f1625" : "#f7f3eb";

    if (document.body) {
      document.body.classList.toggle("space-mode", useSpace);
    }

    // The label names the action, as the visible text does; a pressed state would contradict it.
    document.querySelectorAll(".theme-toggle").forEach((button) => {
      const action = useSpace ? "Light Mode" : "Space Mode";
      button.textContent = action;
      button.setAttribute("aria-label", "Switch to " + action);
      button.removeAttribute("aria-pressed");
    });
  }

  function currentTheme() {
    return root.getAttribute("data-theme") === "space" ? "space" : "light";
  }

  function initialTheme() {
    const saved = readSavedTheme();
    if (saved === "space" || saved === "light") return saved;
    return "space";
  }

  function toggleTheme() {
    const next = currentTheme() === "space" ? "light" : "space";
    applyTheme(next);
    saveTheme(next);
  }

  applyTheme(initialTheme());

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      applyTheme(currentTheme());
    }, { once: true });
  } else {
    applyTheme(currentTheme());
  }

  document.addEventListener("click", function (event) {
    const button = event.target.closest(".theme-toggle");
    if (!button) return;
    event.preventDefault();
    toggleTheme();
  });

  // A replayed entrance leads into Space, as the first one does (src/scripts/arrival/entry.js, owner 2026-12-02).
  window.addEventListener("mads:set-theme", function (event) {
    const theme = event.detail;
    if (theme !== "space" && theme !== "light") return;
    applyTheme(theme);
    saveTheme(theme);
  });
})();
