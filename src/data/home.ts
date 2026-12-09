// Home page source data (src/pages/index.astro). The research question and Current Focus come from
// src/data/project.mjs; this file holds the rest of the page's text.
//
// - affiliations: the lead under the name, the one place Home writes them (2026-12-08; the interest keywords left
//   the same day, the interests line says it).
// - explore: the onward routes, numbered in the hanging margin. A detail is text, with { struck } for a word set
//   crossed out (Photography keeps its struck-through camera).

export const affiliations = [
  "Department of Earth Sciences, School of Education, Waseda University",
  "External Research Student, The University Museum, The University of Tokyo"
] as const;

export const interests =
  "My main research interests are Astromineralogy and Planetology, with a focus on primitive Solar System materials, meteorites, and mineralogical records preserved in asteroid-returned samples.";

export type DetailPart = string | { struck: string };

export const explore: readonly { number: string; title: string; href: string; detail: readonly DetailPart[] }[] = [
  {
    number: "01",
    title: "Returned samples",
    href: "ryugu-bennu.html",
    detail: ["Surface grains from Ryugu and Bennu, and dust captured as Stardust flew past comet Wild 2."]
  },
  {
    number: "02",
    title: "Origins",
    href: "origins-study.html",
    detail: ["An interactive, illustrative model of dust, ice, water and rock in an evolving asteroid parent body."]
  },
  {
    number: "03",
    title: "Paper Shelf",
    href: "paper-shelf.html",
    detail: ["A curated reading shelf on dolomite, carbonates, CI chondrites, Ryugu, Bennu and analytical methods."]
  },
  {
    number: "04",
    title: "Photography",
    href: "photography.html",
    detail: ["Film-inspired photographs and visual notes made with ", { struck: "Hasselblad X2D" }, " Pentax 6×7."]
  }
];
