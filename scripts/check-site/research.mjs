// check-site/research.mjs (owner WP3): Home and Research, checked in the built pages. (The public Research Log was
// retired on 2026-12-04; check-site/archive.mjs keeps its old address a redirect.)
// scripts/check-site.mjs runs every module in order; the CSS mechanics of this area are in style-contract/research.mjs.
import fs from "node:fs";
import path from "node:path";

// The visible text of some markup: aria-hidden parts (arrows, cell labels) and tags removed, entities decoded.
const visibleText = (html) => html
  .replace(/<(\w+)[^>]*aria-hidden="true"[^>]*>[\s\S]*?<\/\1>/g, "")
  .replace(/<[^>]+>/g, "")
  .replace(/&amp;/g, "&")
  .replace(/\s+/g, " ")
  .trim();
const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export default async function checkResearch({ distDir, publicDir, fail, readDistPage }) {
  const homePage = readDistPage("index.html");
  const researchPage = readDistPage("research.html");
  const comparisonPage = readDistPage("ryugu-bennu.html");
  // Research presents the Orgueil question and pathway; the comparison materials live on their own page.
  for (const marker of ["data-sample-missions", "data-planetary-explorer", "data-image-inspector"]) {
    if (researchPage.includes(marker)) fail(`research.html: ${marker} belongs on ryugu-bennu.html`);
    if (!comparisonPage.includes(marker)) fail(`ryugu-bennu.html: missing ${marker}`);
  }
  if (!researchPage.includes('href="ryugu-bennu.html"') || !/location\.replace\("ryugu-bennu\.html"/.test(researchPage)) {
    fail("research.html: must link to ryugu-bennu.html and forward shared views from before the move");
  }
  // The comparison of Orgueil and the returned samples moved to ryugu-bennu.html on 2026-12-08; old links to its
  // section (research.html#comparison-title) forward there with the other moved sections.
  if (!/\|comparison-title\)\$/.test(researchPage) || !comparisonPage.includes('id="comparison-title"')) {
    fail("research.html: must forward #comparison-title to the comparison on ryugu-bennu.html");
  }
  // The owner's slimming (2026-12-08): the research atlas and its hidden data, the contents bar and the Project scope
  // text left Research, and the comparison left it for Returned samples.
  for (const [marker, part] of [["data-public-atlas", "the research atlas"], ["evidence-atlas", "the research atlas"], ["data-research-guide", "the contents bar"], ["research-scope", "the Project scope text"], ["comparison-table", "the comparison table (now on ryugu-bennu.html)"]]) {
    if (researchPage.includes(marker)) fail(`research.html: ${part} left the page on 2026-12-08 (found ${marker})`);
  }
  if (comparisonPage.includes("data-research-guide")) fail("ryugu-bennu.html: the contents bar left the page on 2026-12-08");
  if (researchPage.includes("local-only archive")) {
    fail("research.html: stale local-only Mission Log wording");
  }

  // The research proposal is no longer published.
  if (/Research_Proposal|research proposal/i.test(researchPage) || fs.existsSync(path.join(publicDir, "assets", "files", "Bachelors_Thesis_Research_Proposal.pdf"))) {
    fail("research proposal: no longer published; remove the download links and the PDF");
  }
  // Project facts render from src/data/project.mjs; scripts/project-facts.test.mjs checks the data itself.
  const projectFacts = await import("../../src/data/project.mjs");
  {
    const html = researchPage;
    // The visible heading states the question (the hidden atlas copy left with the atlas on 2026-12-08).
    const escapedQuestion = projectFacts.question.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (!new RegExp(`<h2 id="research-focus-title">\\s*${escapedQuestion}\\s*</h2>`).test(html)) fail("research.html: h2#research-focus-title must state the canonical research question from project.mjs");
    const chips = [...html.matchAll(/<span class="pathway-chip"[^>]*>([\s\S]*?)<\/span>\s*<\/div>/g)].map((match) => match[1].replace(/<[^>]+>/g, "").replace(/^Status: /, ""));
    if (!html.includes('data-analytical-pathway="full"') || chips.length !== projectFacts.pathway.length) fail("research.html: the Analytical Pathway must render every step with a status chip");
    if (chips.some((chip) => !projectFacts.pathwayStatuses.includes(chip))) fail(`research.html: unknown or completed Analytical Pathway status (${chips.join(", ")})`);
  }

  // The calibrated wording of the mineral record: the Research masthead names the carbonates as reported, not
  // identified, dolomite (the Project scope's "Reported as dolomite" term left on 2026-12-08).
  if (!/<p class="masthead__lead">Ca–Mg carbonates reported as dolomite in the Orgueil CI1 chondrite\b/.test(researchPage)) {
    fail("research.html: the masthead must read Ca–Mg carbonates reported as dolomite in the Orgueil CI1 chondrite");
  }
  for (const [file, html] of [["index.html", homePage], ["research.html", researchPage]]) {
    if (/primitive chondritic constituent/i.test(html)) fail(`${file}: use the plain-English formation wording`);
  }
  if (!researchPage.includes("EBSD-guided FIB preparation") || !researchPage.includes("not a checklist of completed results")) {
    fail("research.html: Analytical Pathway must show the planned EBSD-guided FIB step and the not-completed caveat");
  }

  // Home ((g) revert to version 1, 2026-11-26): the title page sets version 1's lead straight after the masthead, the
  // department and the affiliation of src/data/home.ts on two lines, so the full name and its pronunciation are read
  // before it, as they are seen; the canonical question opens the Current Focus facts as version 1's "Current
  // question" row; the two ways onward are text controls named Research and CV (their glyphs are drawn by CSS and
  // hidden from assistive technology); the hero glyphs are retired.
  const { affiliations } = await import("../../src/data/home.ts");
  if (!new RegExp(`</header>\\s*<p class="home-lead">\\s*${affiliations.map(escape).join("\\s*<br>\\s*")}\\s*</p>`).test(homePage)) {
    fail("index.html: the title page must set version 1's lead (the two affiliation lines of src/data/home.ts) right after the masthead");
  }
  if (!new RegExp(`<dt class="kicker">Current question</dt><dd>\\s*${escape(projectFacts.question)}\\s*</dd>`).test(homePage)) {
    fail("index.html: Current Focus must open with version 1's Current question row, the canonical question from project.mjs");
  }
  const homeActions = homePage.match(/<div class="home-actions[^"]*">([\s\S]*?)<\/div>/)?.[1] ?? "";
  const actionNames = [...homeActions.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].map((match) => `${match[1]} ${visibleText(match[2])}`);
  if (actionNames.join("|") !== "research.html Research|cv.html CV" || !/<a class="button" href="research\.html">/.test(homeActions) || !/<a class="button secondary" href="cv\.html">/.test(homeActions)) {
    fail(`index.html: the Home actions must be a Research control and a secondary CV control (found ${actionNames.join(", ") || "none"})`);
  }
  // The old pill wrapper and the hero card stay retired; the keyword line (E052), the second copy of the affiliations,
  // the academic timeline and Current Focus's methods line, broader context and title disclosure left Home in the
  // owner's slimming (2026-12-08): the CV keeps the education and the formal title, Research the method statuses.
  if (/class="(pills|hero|hero-card)"/.test(homePage)) fail("index.html: the old pill wrapper and the hero card are retired (spec §4.1)");
  for (const [marker, part] of [["home-keywords", "the keyword line"], ["home-timeline", "the academic timeline"], ["research-title-detail", "the full research title disclosure"], ["focus-methods", "the methods line"], ["Broader context", "the broader context row"]]) {
    if (homePage.includes(marker)) fail(`index.html: ${part} left Home on 2026-12-08 (found ${marker})`);
  }
  if (homePage.split(affiliations[0]).length - 1 !== 1) fail("index.html: the affiliations appear once, in the lead under the name");

  // Returned samples: the comparison table (moved from Research on 2026-12-08) carries each material's catalogue
  // designation (fact-checked in project.mjs), its column and row headers, and in its "What it cannot show" cells the
  // page's one statement that Ryugu and Bennu do not establish Orgueil's parent body (the closing note under the table,
  // which said it again, left the same day).
  const table = comparisonPage.match(/<table class="[^"]*\bcomparison-table\b[^"]*">([\s\S]*?)<\/table>/)?.[1] ?? "";
  for (const material of Object.values(projectFacts.comparisonMaterials)) {
    if (!material.designation || !table.includes(`<span class="comparison-table__designation">${material.designation}</span>`)) fail(`ryugu-bennu.html: the comparison table must show the designation of ${material.title}`);
  }
  if (!/<caption>/.test(table) || (table.match(/<th scope="col">/g) || []).length !== 2 || (table.match(/<th scope="row">/g) || []).length !== 2) {
    fail("ryugu-bennu.html: the comparison table needs a caption, two material column headers and two row headers");
  }
  if (!/<tbody>[\s\S]*parent body is unknown[\s\S]*do not establish that Orgueil came from Ryugu, Bennu[\s\S]*<\/tbody>/.test(table)) {
    fail("ryugu-bennu.html: the comparison table's cells must say that Orgueil's parent body is unknown and that Ryugu and Bennu do not establish it");
  }
  if (/<tfoot>/.test(table)) fail("ryugu-bennu.html: the comparison table says the parent-body point once, in its cells, without a closing note");
  // The one key to the calibration marks is on Research and on no other page.
  for (const file of fs.readdirSync(distDir).filter((name) => name.endsWith(".html"))) {
    const hasKey = fs.readFileSync(path.join(distDir, file), "utf8").includes("How to read the marks");
    if (hasKey !== (file === "research.html")) fail(`${file}: the key "How to read the marks" belongs on research.html only`);
  }
}
