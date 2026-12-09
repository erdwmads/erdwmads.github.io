// Style snapshot, shell area (owner WP2): the pages it is recorded on and the selectors whose computed styles
// scripts/style-snapshot.browser.test.mjs records: the header bands, the navigation and its resting marker, the
// theme toggle and the footer colophon (spec §6.3; the Onward rows and the footer question left with the owner's
// slimming, 2026-12-08). Recorded in docs/style-snapshot/shell.json with --area shell --write after the diff has
// been reviewed.
export const owner = "WP2";
export const pages = ["index.html", "research.html", "paper-shelf.html", "photography.html", "ryugu-bennu.html"];
export const selectors = [
  ".site-header", ".header-inner", ".brand", ".brand > strong", ".nav__links a", ".nav a[aria-current=\"page\"]", ".nav__divider",
  ".theme-toggle", ".nav-toggle",
  ".site-footer", ".footer-inner", ".footer-meta", ".footer-colophon", ".orcid-link"
];
