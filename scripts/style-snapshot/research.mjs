// Style snapshot, research area (owner WP3): the pages it is recorded on and the selectors whose computed styles
// scripts/style-snapshot.browser.test.mjs records: the Home title page, Current Focus and the Explore rows, the
// research question, the Analytical Pathway and the key to the marks (spec §6.3; the Research Log's accession record
// and the compact pathway left with it on 2026-12-04; the contents bar, the scope note, the Home keywords and timeline
// left with the owner's slimming on 2026-12-08, when the comparison table moved to Returned samples, which the features
// area records). The baseline is docs/style-snapshot/research.json.
export const owner = "WP3";
export const pages = ["index.html", "research.html"];
export const selectors = [
  ".home-title", ".home-question", ".home-portrait .figure__media", ".affiliation-emblem",
  ".focus-summary", ".focus-list", ".home-explore-list > li",
  ".research-question > h2", ".research-subquestions > li",
  ".analytical-pathway", ".pathway-item", ".pathway-chip", ".marks-key dl > div"
];
