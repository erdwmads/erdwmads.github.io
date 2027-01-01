// Project facts (src/data/project.mjs): one source for the question, title, methods and Analytical Pathway.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import * as project from "../src/data/project.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (relative) => fs.readFileSync(path.join(root, relative), "utf8");

test("the project label and canonical question follow CLAUDE.md", () => {
  assert.equal(project.questionShort, "Dolomite in Orgueil CI1");
  assert.equal(project.question, "What controlled dolomite formation in the Orgueil CI1 chondrite?");
  // CLAUDE.md holds the owner's local agent instructions and is not committed, so CI has no copy to compare.
  if (fs.existsSync(path.join(root, "CLAUDE.md"))) {
    assert.ok(read("CLAUDE.md").includes(project.question), "CLAUDE.md and project.mjs must state the same question");
  }
  assert.equal(project.displayTitle, "Dolomite in the Orgueil CI1 Chondrite");
  assert.match(project.formalTitle, /^Cation Order and Merohedral Twinning in Dolomite from the Orgueil CI1 Chondrite: An Astromineralogical Study of Their Origin/);
  assert.equal(project.targetPhase, "Ca–Mg carbonates reported as dolomite");
  assert.equal(project.subQuestions.length, 3);
});

test("the Analytical Pathway keeps its seven published steps, each with calibrated scope", () => {
  assert.deepEqual(project.pathway.map((step) => step.title), [
    "Sample selection",
    "SEM / BSE",
    "EPMA analyses",
    "EBSD and FIB preparation",
    "Single-grain XRD",
    "TEM / electron diffraction",
    "Formation conditions"
  ]);
  for (const step of project.pathway) {
    assert.match(step.id, /^[a-z0-9-]+$/);
    for (const field of ["purpose", "canAnswer", "cannotEstablish"]) {
      assert.ok(typeof step[field] === "string" && step[field].length > 20, `${step.title}: ${field}`);
    }
  }
  assert.equal(new Set(project.pathway.map((step) => step.id)).size, project.pathway.length);
  assert.match(project.pathway[1].cannotEstablish, /Brightness alone cannot identify dolomite/);
  assert.match(project.pathway[2].cannotEstablish, /does not establish atomic ordering/);
});

test("statuses are the owner's and date-stamped, and a completed step reports no result", () => {
  assert.equal(project.statusAsOf, "January 2027");
  assert.deepEqual([...project.pathwayStatuses], ["Completed", "In progress", "Next", "Planned", "Interpretation"]);
  for (const step of project.pathway) {
    assert.ok(project.pathwayStatuses.includes(step.status), `${step.title}: unknown status ${step.status}`);
    // The results are unpublished: a step says what was measured, never what it showed, and no work that was done
    // still reads as planned.
    const text = `${step.purpose} ${step.canAnswer} ${step.cannotEstablish}`;
    assert.doesNotMatch(text, /\b(?:confirmed that|found|showed|proved|is ordered|twin\w*|G\d\d)\b/i, `${step.title} must not report a result`);
    assert.doesNotMatch(text, /\bwill be\b|\bplanned\b/i, `${step.title} still reads as planned`);
  }
  const byTitle = Object.fromEntries(project.pathway.map((step) => [step.title, step.status]));
  assert.equal(byTitle["Formation conditions"], "Interpretation");
  // Pinned so a status change is a deliberate edit; every status is owner-confirmed.
  assert.deepEqual(byTitle, {
    "Sample selection": "Completed",
    "SEM / BSE": "Completed",
    "EPMA analyses": "Completed",
    "EBSD and FIB preparation": "Completed",
    "Single-grain XRD": "Completed",
    "TEM / electron diffraction": "Completed",
    "Formation conditions": "Interpretation"
  });
  assert.ok(Object.isFrozen(project.pathway) && project.pathway.every(Object.isFrozen));
});

test("the methods summary is derived from the step statuses", () => {
  assert.equal(project.methodsSummary, "SEM–EDS, EPMA, EBSD and FIB preparation, single-grain XRD, TEM completed");
});

test("Ryugu and Bennu stay comparison materials", () => {
  const { orgueil, returned } = project.comparisonMaterials;
  assert.equal(orgueil.title, "Orgueil CI1 chondrite");
  assert.match(orgueil.cannotShow, /parent body is unknown/);
  assert.match(returned.label, /Comparison/);
  assert.match(returned.cannotShow, /do not establish that Orgueil came from Ryugu, Bennu/);
});

test("the comparison designations are catalogue lines with their sources cited", () => {
  const { orgueil, returned } = project.comparisonMaterials;
  // Meteoritical Bulletin Database: official name, observed fall in 1864, France, CI1 (the record gives the year only).
  assert.equal(orgueil.designation, "CI1 · observed fall, 1864 · France");
  // JPL Small-Body Database: the Minor Planet Center numbers 162173 and 101955.
  assert.equal(returned.designation, "(162173) Ryugu · (101955) Bennu");
  const source = read("src/data/project.mjs");
  for (const citation of ["lpi.usra.edu/meteor/metbull.php?code=18026", "ssd-api.jpl.nasa.gov/sbdb.api?sstr=162173", "ssd-api.jpl.nasa.gov/sbdb.api?sstr=101955"]) {
    assert.ok(source.includes(citation), `project.mjs must cite ${citation} beside the designations`);
  }
});

test("pages read the project facts instead of carrying copies", () => {
  for (const fragment of ["research-main.html", "research-methods.html", "research-log-main.html", "research-graduation-hero.html", "research-graduation-project-info.html", "research-graduation-after-log.html"]) {
    assert.equal(fs.existsSync(path.join(root, "src", "legacy", fragment)), false, `src/legacy/${fragment} was replaced by project.mjs`);
  }
  // The research atlas and its data template (EvidenceAtlasData.astro) left Research on 2026-12-08.
  assert.equal(fs.existsSync(path.join(root, "src/components/EvidenceAtlasData.astro")), false, "the research atlas left on 2026-12-08");
  assert.equal("atlasProjectData" in project, false, "the research atlas left on 2026-12-08");
  const consumers = {
    "src/pages/research.astro": ["AnalyticalPathway", "question", "subQuestions"],
    "src/components/CurrentFocus.astro": ["question", "focusSummary", "targetMaterial", "statusAsOf"],
    "src/pages/ryugu-bennu.astro": ["comparisonMaterials"],
    "scripts/export-ppt-data.mjs": ["formalTitle"]
  };
  // Drifted wordings of the question that must not come back in these sources.
  const drift = [/What conditions controlled dolomite formation/, /What controlled dolomite formation in Orgueil\?/, /dolomite formation in Orgueil CI1\?/, /What mineralogical conditions/];
  for (const [file, names] of Object.entries(consumers)) {
    const source = read(file);
    assert.match(source, /project\.mjs/, `${file} must import src/data/project.mjs`);
    for (const name of names) assert.ok(source.includes(name), `${file}: expected ${name} from project.mjs`);
    assert.ok(!source.includes(project.question), `${file}: hand-typed copy of the research question`);
    assert.ok(!source.includes(project.formalTitle), `${file}: hand-typed copy of the formal title`);
    for (const pattern of drift) assert.doesNotMatch(source, pattern, `${file}: drifted question wording`);
  }
});
