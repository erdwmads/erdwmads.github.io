// Source-level checks for the Home, header and phone-control decisions of October 2026 and the Folio 2046 shell:
// no Home navigation entry, grouped links, the Menu button (R5), a labelled long-term question shown once (by Home's
// opening, not the footer, since 2026-12-08), phone controls in the footer rather than floating (R3), and the Home
// SEO signals. check-site.mjs verifies the built pages; the
// browser tests verify layout, and scripts/style-contract/shell.mjs the stylesheet rules.
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { exists, readShell } from "./lib/site-paths.mjs";

const read = (path) => fs.readFileSync(new URL(path, import.meta.url), "utf8").replace(/\r\n/g, "\n");
const site = read("../src/data/site.ts");
// The shell with its header and footer parts in place (SiteShell, SiteHeader, SiteFooter).
const shell = readShell().replace(/\r\n/g, "\n");
const navBlock = site.slice(site.indexOf("export const navItems"), site.indexOf("] as const;", site.indexOf("export const navItems")));
const description = (page) => (read(`../src/pages/${page}.astro`).match(/description='([^']*)'/) || [])[1];

test("navigation has no Home entry and groups research pages before personal pages", () => {
  assert.doesNotMatch(navBlock, /label: "Home"/);
  const groups = [...navBlock.matchAll(/group: "(research|personal)"/g)].map((match) => match[1]);
  assert.deepEqual(groups, ["research", "research", "research", "research", "personal", "personal", "personal"]);
  assert.match(shell, /<span class="nav__divider" aria-hidden="true"><\/span>/);
  // The brand is the way home; its accessible name is the drawn name's, "I. Mads Lieu" (an image, 2026-12-03), then the
  // tagline and ", home". The full stop is the grain's span between the two drawings (components/brand-mark.css).
  assert.match(shell, /<a class="brand" href=\{rooted\(brand\.homeHref, root\)\}>\s*<strong role="img" aria-label=\{brand\.name\}><svg \{\.\.\.ink\} \{\.\.\.box\(sign\.initial\)\}>[^\n]*?<\/svg><span class="brand__grain">\.<\/span><svg \{\.\.\.ink\} \{\.\.\.box\(sign\.name\)\}>[^\n]*?<\/svg><\/strong>\s*<span set:html=\{brand\.tagline\} \/>\s*<span class="visually-hidden">, home<\/span>\s*<\/a>/);
  assert.match(read("../src/components/SiteHeader.astro"), /import \{ brandSignature as sign \} from "\.\.\/data\/brand-signature";/);
});

test("the phone menu button shows the word Menu and names its action (R5)", () => {
  assert.match(shell, /<button\s+class="nav-toggle"[^>]*aria-label="Open menu"[^>]*>\s*<span class="nav-toggle__icon" aria-hidden="true"><\/span>\s*<span class="nav-toggle__label">Menu<\/span>/);
  const controller = read("../public/assets/js/site-header.js");
  assert.match(controller, /setAttribute\("aria-label", "Close menu"\)/);
  assert.match(controller, /setAttribute\("aria-label", "Open menu"\)/);
  assert.doesNotMatch(controller, /(Open|Close) navigation/);
});

test("the long-term question is labelled as long-term and shown once, by Home's opening, not the footer", () => {
  assert.match(site, /"Long-term question: What was responsible for making diverse planets in the Solar System\?"/);
  assert.match(read("../src/pages/index.astro"), /const longTermQuestion = footerItems\[1\]\.slice\(/);
  assert.doesNotMatch(shell, /footer-question/);
  assert.match(read("../src/components/SiteFooter.astro"), /const \[identity\] = footerItems;/);
});

test("Home metadata: title, short descriptions, root canonical and structured data", () => {
  assert.match(site, /export const homeTitle = "Astromineralogy Research Archive \| I\. Mads Lieu";/);
  assert.match(read("../src/pages/index.astro"), /title=\{homeTitle\}/);
  for (const page of ["index", "cv", "contact"]) {
    const text = description(page);
    assert.ok(text && [...text].length <= 155, `${page}: description is ${text && [...text].length} characters`);
  }
  assert.match(shell, /canonicalPath\.replace\(\/\(\^\|\\\/\)index\\\.html\$\/, "\$1"\)/);
  assert.match(site, /"@type": "ProfilePage"/);
  assert.match(site, /"@type": "WebSite"/);
  assert.match(shell, /JSON\.stringify\(homeStructuredData\)/);
  const sitemap = read("../src/pages/sitemap.xml.ts");
  assert.doesNotMatch(sitemap, /<lastmod>|<changefreq>/);
});

test("Home renders Current Focus as a component, and no page ends on Continue exploring", () => {
  const index = read("../src/pages/index.astro");
  // With its caption number (the Home opening numbers its three kickers 01 to 03 since the timeline left, 2026-12-08).
  assert.match(index, /<CurrentFocus number="02" \/>/);
  assert.doesNotMatch(index, /current-focus-section/);
  assert.doesNotMatch(index, /home-timeline|<Ledger\b/);
  // The header navigation leads on: the onward links left every page on 2026-12-08.
  assert.ok(!exists("src/components/ContinueReading.astro"), "ContinueReading.astro is back");
  assert.doesNotMatch(shell, /ContinueReading|continue-reading/);
  assert.match(index, /class="ledger home-explore-list"/);
  assert.match(read("../src/data/home.ts"), /href: "ryugu-bennu\.html"/);
});

// Moved from mobile-layout.test.mjs.
test("home profile uses only the Mineralogy Laboratory logo", () => {
  const homeMarkup = read("../src/pages/index.astro");
  assert.match(homeMarkup, /class="affiliation-emblem"/);
  assert.match(homeMarkup, /assets\/img\/affiliation\/mineralogy-laboratory-logo\.png/);
  assert.doesNotMatch(homeMarkup, /waseda-mineralogy-emblem/);
  assert.doesNotMatch(homeMarkup, /affiliation-lockup__logo/);
  assert.ok(exists("public/assets/img/affiliation/mineralogy-laboratory-logo.png"), "missing Mineralogy Laboratory logo asset");
});

// Replay entrance moves to the footer on phones, where the fixed button and the effects dock are hidden
// (style-contract/shell.mjs, arrival-focus, reading-ui); the one effects panel moves into the sheet after the theme
// toggle, as on the old site (R3 amended, owner decision E136), and never into a copy.
test("phones keep floating controls off the reading column", () => {
  assert.match(shell, /<button class="footer-replay" type="button" data-arrival-replay hidden>Replay entrance<\/button>/);
  assert.match(read("../src/scripts/arrival/entry.js"), /document\.querySelectorAll\('\[data-arrival-replay\]'\)/);
  const observatory = read("../public/assets/js/observatory-interactions.js");
  assert.match(observatory, /<fieldset id="obs-fx-panel" class="obs-fx-panel" hidden>/);
  assert.match(observatory, /const sheet = document\.querySelector\('\[data-mobile-nav\]'\);/);
  assert.match(observatory, /themeToggle \? themeToggle\.after\(panel\) : sheet\.appendChild\(panel\)/);
  assert.match(observatory, /root\.hasAttribute\('data-nav-ready'\)/, "a page without the header controller keeps the dock");
  assert.doesNotMatch(observatory, /cloneNode/, "never a second panel");
});

test("home-path.js watches the media queries that choose the comet print's file in home-opening.css", () => {
  const opening = read("../src/styles/folio/pages/home-opening.css"), path = read("../public/assets/js/home-path.js");
  for (const query of ["(max-width: 760px)", "(min-height: 1000px), (min-resolution: 1.5dppx) and (min-height: 700px)", "(prefers-contrast: more)", "(forced-colors: active)"]) {
    assert.ok(opening.includes(`@media ${query}`) && path.includes(`"${query}"`), `${query}: the same in home-opening.css and home-path.js`);
  }
});
