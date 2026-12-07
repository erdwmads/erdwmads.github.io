// Paper Shelf source data.
//
// Keep `papers` a JSON literal ending in `as const;`: scripts/check-site.mjs and
// scripts/paper-shelf.test.mjs parse it as JSON; scripts/export-ppt-data.mjs imports it.
//
// - id: stable card anchor (paper-shelf.html#king-2015). Never reuse or rename one.
// - legacyAnchor: the #paper-N anchor the paper had before stable ids; old links and
//   the research atlas still use it. New papers do not get one.
// - primaryFilter: the one category the paper is grouped under; it must be in filters.
// - filters: every category whose filter button should show the paper.
// - authors: every author when there are two or fewer, otherwise the first author
//   (Zega 2025 also lists McCoy, second in Crossref, so the shelf search finds him);
//   authorCount is the full count. Bibliographic fields follow the publisher's
//   Crossref record for the DOI (checked 2026-10-24); never guess a field. scripts/paper-shelf.test.mjs requires
//   a DOI and a volume plus pages or article number for every paper, so a paper that lacks one needs a deliberate test change.
//   Exception: Crossref drops the ß in Endreß (1996); keep the published spelling.
//   Also as published (2026-11-30): Crossref cuts Malone (1996)'s title before "50–200°C", and writes
//   Németh (2021)'s Miller index with a spacing macron; the titles here follow the printed papers.
//   And (2026-12-07): Crossref names only Arvidson for Arvidson & Mackenzie (1999), which the publisher's page
//   lists with both authors; Crossref runs "from Dilute" and "after 32" together in Land (1998)'s title; and
//   Sugawara (2024)'s mass numbers are set as superscripts (⁵³Mn–⁵³Cr), as printed.
// - summary: what the paper reports. relevance: why it matters for my project, as
//   literature context, never as my own result.
export const papers = [
  {
    "id": "king-2015",
    "legacyAnchor": "paper-1",
    "primaryFilter": "methods",
    "filters": [
      "ci-orgueil",
      "methods"
    ],
    "title": "Modal mineralogy of CI and CI-like chondrites by X-ray diffraction",
    "authors": [
      { "family": "King", "initials": "A. J." }
    ],
    "authorCount": 4,
    "year": 2015,
    "journal": "Geochimica et Cosmochimica Acta",
    "volume": "165",
    "pages": "148–160",
    "doi": "10.1016/j.gca.2015.05.038",
    "summary": "Bulk XRD baseline for CI chondrites, including the abundance of phyllosilicates, magnetite, sulfides, and carbonates.",
    "relevance": "Bulk CI mineral abundances that frame the matrix around carbonate candidates in Orgueil.",
    "tags": [
      "CI chondrite",
      "XRD",
      "Modal mineralogy"
    ]
  },
  {
    "id": "gregg-2015",
    "legacyAnchor": "paper-2",
    "primaryFilter": "dolomite",
    "filters": [
      "dolomite"
    ],
    "title": "Mineralogy, nucleation and growth of dolomite in the laboratory and sedimentary environment: A review",
    "authors": [
      { "family": "Gregg", "initials": "J. M." }
    ],
    "authorCount": 4,
    "year": 2015,
    "journal": "Sedimentology",
    "volume": "62",
    "pages": "1749–1769",
    "doi": "10.1111/sed.12202",
    "summary": "Review paper for dolomite mineralogy, ordering, nucleation, growth, and the difficulty of low-temperature dolomite synthesis.",
    "relevance": "Why low-temperature dolomite is hard to grow, and why cation ordering, not the Ca/Mg ratio alone, identifies it.",
    "tags": [
      "Dolomite",
      "Nucleation",
      "Review"
    ]
  },
  {
    "id": "fujiya-2023",
    "legacyAnchor": "paper-3",
    "primaryFilter": "ryugu-bennu",
    "filters": [
      "dolomite",
      "ryugu-bennu",
      "methods"
    ],
    "title": "Carbonate record of temporal change in oxygen fugacity and gaseous species in asteroid Ryugu",
    "authors": [
      { "family": "Fujiya", "initials": "W." }
    ],
    "authorCount": 89,
    "year": 2023,
    "journal": "Nature Geoscience",
    "volume": "16",
    "pages": "675–682",
    "doi": "10.1038/s41561-023-01226-y",
    "summary": "Carbon isotope and oxygen isotope constraints on calcite and dolomite formation during Ryugu aqueous alteration.",
    "relevance": "A returned-sample comparison: Ryugu carbonate isotopes that record changing redox and gas conditions during alteration.",
    "tags": [
      "Ryugu",
      "Carbonates",
      "Isotopes"
    ]
  },
  {
    "id": "johnson-prinz-1993",
    "legacyAnchor": "paper-4",
    "primaryFilter": "dolomite",
    "filters": [
      "dolomite",
      "ci-orgueil",
      "methods"
    ],
    "title": "Carbonate compositions in CM and CI chondrites and implications for aqueous alteration",
    "authors": [
      { "family": "Johnson", "initials": "C. A." },
      { "family": "Prinz", "initials": "M." }
    ],
    "authorCount": 2,
    "year": 1993,
    "journal": "Geochimica et Cosmochimica Acta",
    "volume": "57",
    "pages": "2843–2852",
    "doi": "10.1016/0016-7037(93)90393-B",
    "summary": "Comparative carbonate chemistry in CM and CI chondrites and implications for low-temperature aqueous alteration.",
    "relevance": "Published carbonate compositions in CI and CM chondrites, a reference for comparing Ca–Mg carbonate chemistry.",
    "tags": [
      "CM/CI",
      "Carbonate chemistry",
      "Aqueous alteration"
    ]
  },
  {
    "id": "endress-bischoff-1996",
    "legacyAnchor": "paper-5",
    "primaryFilter": "ci-orgueil",
    "filters": [
      "dolomite",
      "ci-orgueil"
    ],
    "title": "Carbonates in CI chondrites: Clues to parent body evolution",
    "authors": [
      { "family": "Endreß", "initials": "M." },
      { "family": "Bischoff", "initials": "A." }
    ],
    "authorCount": 2,
    "year": 1996,
    "journal": "Geochimica et Cosmochimica Acta",
    "volume": "60",
    "pages": "489–507",
    "doi": "10.1016/0016-7037(95)00399-1",
    "summary": "Petrographic, mineralogical, and chemical constraints on CI carbonates, brecciation, and parent-body evolution.",
    "relevance": "Carbonate petrography in CI chondrites, linked to brecciation and parent-body history.",
    "tags": [
      "CI chondrite",
      "Parent body",
      "Carbonates"
    ]
  },
  {
    "id": "nakamura-2023",
    "legacyAnchor": "paper-6",
    "primaryFilter": "ryugu-bennu",
    "filters": [
      "ryugu-bennu"
    ],
    "title": "Formation and evolution of carbonaceous asteroid Ryugu: Direct evidence from returned samples",
    "authors": [
      { "family": "Nakamura", "initials": "T." }
    ],
    "authorCount": 221,
    "year": 2023,
    "journal": "Science",
    "volume": "379",
    "articleNumber": "eabn8671",
    "doi": "10.1126/science.abn8671",
    "summary": "Returned-sample constraints on Ryugu formation, aqueous alteration, impact disruption, and reaccumulation history.",
    "relevance": "The proposed Ryugu formation history that the Origins sequence illustrates.",
    "tags": [
      "Ryugu",
      "Returned sample",
      "Aqueous alteration"
    ]
  },
  {
    "id": "zega-2025",
    "legacyAnchor": "paper-7",
    "primaryFilter": "ryugu-bennu",
    "filters": [
      "ryugu-bennu",
      "methods"
    ],
    "title": "Mineralogical evidence for hydrothermal alteration of Bennu samples",
    "authors": [
      { "family": "Zega", "initials": "T. J." },
      { "family": "McCoy", "initials": "T. J." }
    ],
    "authorCount": 73,
    "year": 2025,
    "journal": "Nature Geoscience",
    "volume": "18",
    "pages": "832–839",
    "doi": "10.1038/s41561-025-01741-0",
    "summary": "Detailed mineralogical evidence for low-temperature aqueous alteration in Bennu samples.",
    "relevance": "Returned-sample mineralogy from Bennu, a comparison set for alteration conditions.",
    "tags": [
      "Bennu",
      "Hydrothermal alteration",
      "TEM/XRD"
    ]
  },
  {
    "id": "fujiya-2013",
    "legacyAnchor": "paper-8",
    "primaryFilter": "chronology",
    "filters": [
      "dolomite",
      "ci-orgueil",
      "chronology"
    ],
    "title": "Mn–Cr ages of dolomites in CI chondrites and the Tagish Lake ungrouped carbonaceous chondrite",
    "authors": [
      { "family": "Fujiya", "initials": "W." }
    ],
    "authorCount": 4,
    "year": 2013,
    "journal": "Earth and Planetary Science Letters",
    "volume": "362",
    "pages": "130–142",
    "doi": "10.1016/j.epsl.2012.11.057",
    "summary": "Chronological constraints on dolomite formation and aqueous alteration in hydrous asteroids.",
    "relevance": "Published Mn–Cr ages of CI dolomites: a timing constraint on aqueous alteration of the CI parent body.",
    "tags": [
      "Mn–Cr",
      "Dolomite ages",
      "Chronology"
    ]
  },
  {
    "id": "singerling-2025",
    "legacyAnchor": "paper-9",
    "primaryFilter": "ryugu-bennu",
    "filters": [
      "dolomite",
      "ryugu-bennu"
    ],
    "title": "Na,Ca carbonates in OSIRIS-REx samples: Evidence for low-temperature, Na-bearing brines on Bennu’s parent body",
    "authors": [
      { "family": "Singerling", "initials": "S. A." }
    ],
    "authorCount": 8,
    "year": 2025,
    "journal": "Geochimica et Cosmochimica Acta",
    "volume": "404",
    "pages": "86–92",
    "doi": "10.1016/j.gca.2025.06.028",
    "summary": "Nanoscale observations of Na,Ca carbonates in Bennu and implications for low-temperature briny fluids.",
    "relevance": "A Bennu comparison: Na-bearing carbonates read as a record of low-temperature brines.",
    "tags": [
      "Bennu",
      "Na,Ca carbonate",
      "Brines"
    ]
  },
  {
    "id": "pilorget-2025",
    "legacyAnchor": "paper-10",
    "primaryFilter": "ryugu-bennu",
    "filters": [
      "ryugu-bennu",
      "methods"
    ],
    "title": "Bennu and Ryugu constituents from samples IR analyses and potential source of terrestrial planets’ ingredients",
    "authors": [
      { "family": "Pilorget", "initials": "C." }
    ],
    "authorCount": 27,
    "year": 2025,
    "journal": "Nature Communications",
    "volume": "16",
    "articleNumber": "9532",
    "doi": "10.1038/s41467-025-65438-z",
    "summary": "Near-IR comparison of Bennu and Ryugu samples and their shared phyllosilicate-rich, carbonate-bearing characteristics.",
    "relevance": "Infrared comparison of Bennu and Ryugu samples and the constituents they share.",
    "tags": [
      "Bennu/Ryugu",
      "IR",
      "Sample return"
    ]
  },
  {
    "id": "lee-nicholson-2009",
    "legacyAnchor": "paper-11",
    "primaryFilter": "ci-orgueil",
    "filters": [
      "dolomite",
      "ci-orgueil",
      "methods"
    ],
    "title": "Ca-carbonate in the Orgueil (CI) carbonaceous chondrite: Mineralogy, microstructure and implications for parent body history",
    "authors": [
      { "family": "Lee", "initials": "M. R." },
      { "family": "Nicholson", "initials": "K." }
    ],
    "authorCount": 2,
    "year": 2009,
    "journal": "Earth and Planetary Science Letters",
    "volume": "280",
    "pages": "268–275",
    "doi": "10.1016/j.epsl.2009.01.038",
    "summary": "Microstructure and mineralogical context of Ca-carbonate in Orgueil and implications for parent-body regolith history.",
    "relevance": "Ca-carbonate (calcite) microstructure in Orgueil itself: direct published context for the meteorite I study.",
    "tags": [
      "Orgueil",
      "Calcite",
      "Microstructure"
    ]
  },
  {
    "id": "shen-2013",
    "primaryFilter": "dolomite",
    "filters": [
      "dolomite",
      "methods"
    ],
    "title": "STEM investigation of exsolution lamellae and \"c\" reflections in Ca-rich dolomite from the Platteville Formation, western Wisconsin",
    "authors": [
      { "family": "Shen", "initials": "Z." }
    ],
    "authorCount": 4,
    "year": 2013,
    "journal": "American Mineralogist",
    "volume": "98",
    "pages": "760–766",
    "doi": "10.2138/am.2013.4184",
    "summary": "STEM imaging of Ca-rich sedimentary dolomite reveals Mg-calcite exsolution lamellae and shows that c reflections can arise from multiple diffraction with twinned Mg-calcite nano-lamellae.",
    "relevance": "Extra electron-diffraction spots in Ca-rich dolomite can be artefacts rather than ordering, a caution for reading diffraction evidence from Ca–Mg carbonate candidates.",
    "tags": [
      "Ca-rich dolomite",
      "STEM",
      "Electron diffraction"
    ]
  },
  {
    "id": "shen-2014",
    "primaryFilter": "dolomite",
    "filters": [
      "dolomite",
      "methods"
    ],
    "title": "Z-contrast imaging and ab initio study on \"d\" superstructure in sedimentary dolomite",
    "authors": [
      { "family": "Shen", "initials": "Z." }
    ],
    "authorCount": 5,
    "year": 2014,
    "journal": "American Mineralogist",
    "volume": "99",
    "pages": "1413–1419",
    "doi": "10.2138/am.2014.4647",
    "summary": "Z-contrast STEM and density functional theory show that d reflections in Ca-rich sedimentary dolomite come from (001)-parallel nano-precipitates with a Ca-Ca-Mg cation ordering sequence.",
    "relevance": "A nanoscale Ca-rich superstructure between calcite and dolomite, a reminder that the Ca/Mg ratio alone cannot identify ordered dolomite.",
    "tags": [
      "Ca-rich dolomite",
      "Superstructure",
      "STEM/DFT"
    ]
  },
  {
    "id": "nemeth-2021",
    "primaryFilter": "methods",
    "filters": [
      "dolomite",
      "methods"
    ],
    "title": "Diffraction Features from (101̄4) Calcite Twins Mimicking Crystallographic Ordering",
    "authors": [
      { "family": "Németh", "initials": "P." }
    ],
    "authorCount": 1,
    "year": 2021,
    "journal": "Minerals",
    "volume": "11",
    "articleNumber": "720",
    "doi": "10.3390/min11070720",
    "summary": "TEM of glendonite, a calcite pseudomorph after ikaite, shows that calcite twins produce extra reflections mimicking the c-type reflections linked to Mg–Ca ordering.",
    "relevance": "Twinning can mimic ordering reflections even in pure calcite, a caution when diffraction is used to test cation ordering in Ca–Mg carbonate candidates.",
    "tags": [
      "Calcite",
      "Twinning",
      "Electron diffraction"
    ]
  },
  {
    "id": "malone-1996",
    "primaryFilter": "dolomite",
    "filters": [
      "dolomite"
    ],
    "title": "Recrystallization of dolomite: An experimental study from 50–200°C",
    "authors": [
      { "family": "Malone", "initials": "M. J." }
    ],
    "authorCount": 3,
    "year": 1996,
    "journal": "Geochimica et Cosmochimica Acta",
    "volume": "60",
    "pages": "2189–2207",
    "doi": "10.1016/0016-7037(96)00062-2",
    "summary": "Experiments from 50 to 200 °C recrystallised a disordered, Ca-rich Ca–Mg carbonate to dolomite; rates rose steeply with temperature, but cation ordering lagged and stoichiometric dolomite never formed.",
    "relevance": "Experimental evidence that Mg content and cation ordering evolve at different rates during recrystallisation, relevant to how ordering in Ca–Mg carbonates is assessed.",
    "tags": [
      "Dolomite",
      "Recrystallisation",
      "Cation ordering"
    ]
  },
  {
    "id": "raudsepp-2022",
    "primaryFilter": "dolomite",
    "filters": [
      "dolomite"
    ],
    "title": "Non-classical crystallization of very high magnesium calcite and magnesite in the Coorong Lakes, Australia",
    "authors": [
      { "family": "Raudsepp", "initials": "M. J." }
    ],
    "authorCount": 7,
    "year": 2022,
    "journal": "Sedimentology",
    "volume": "69",
    "pages": "2246–2266",
    "doi": "10.1111/sed.12991",
    "summary": "Crystal sizes, morphologies and TEM microstructures of very high magnesium calcite and magnesite in the Coorong Lakes point to nanocrystal aggregation from an amorphous precursor, a non-classical pathway.",
    "relevance": "Disordered Ca–Mg carbonate with near-dolomite composition forming at low temperature: why a 1:1 Ca/Mg ratio alone does not identify dolomite.",
    "tags": [
      "Protodolomite",
      "Amorphous precursor",
      "Coorong"
    ]
  },
  {
    "id": "liu-2019",
    "primaryFilter": "dolomite",
    "filters": [
      "dolomite"
    ],
    "title": "Experimental evidence for abiotic formation of low-temperature proto-dolomite facilitated by clay minerals",
    "authors": [
      { "family": "Liu", "initials": "D." }
    ],
    "authorCount": 7,
    "year": 2019,
    "journal": "Geochimica et Cosmochimica Acta",
    "volume": "247",
    "pages": "83–95",
    "doi": "10.1016/j.gca.2018.12.036",
    "summary": "Ambient-temperature carbonation experiments show that negatively charged illite and montmorillonite promote abiotic proto-dolomite precipitation, whereas near-neutral kaolinite has negligible effect.",
    "relevance": "An experimental link between clay mineral surfaces and low-temperature proto-dolomite, context for Ca–Mg carbonates set in a phyllosilicate-rich matrix like Orgueil's.",
    "tags": [
      "Proto-dolomite",
      "Clay minerals",
      "Experiments"
    ]
  },
  {
    "id": "zheng-2021",
    "primaryFilter": "dolomite",
    "filters": [
      "dolomite"
    ],
    "title": "Transformation of protodolomite to dolomite proceeds under dry-heating conditions",
    "authors": [
      { "family": "Zheng", "initials": "W." }
    ],
    "authorCount": 9,
    "year": 2021,
    "journal": "Earth and Planetary Science Letters",
    "volume": "576",
    "articleNumber": "117249",
    "doi": "10.1016/j.epsl.2021.117249",
    "summary": "Two months of dry annealing at 100–300 °C converted biotic and abiotic protodolomite into dolomite without external fluid, likely driven by dehydration of structural water within the precursor.",
    "relevance": "A closed-system route from protodolomite to dolomite, useful context when considering carbonate evolution in a parent body with limited fluid exchange.",
    "tags": [
      "Protodolomite",
      "Dry heating",
      "Experiments"
    ]
  },
  {
    "id": "kim-2023",
    "primaryFilter": "dolomite",
    "filters": [
      "dolomite"
    ],
    "title": "Dissolution enables dolomite crystal growth near ambient conditions",
    "authors": [
      { "family": "Kim", "initials": "J." }
    ],
    "authorCount": 6,
    "year": 2023,
    "journal": "Science",
    "volume": "382",
    "pages": "915–920",
    "doi": "10.1126/science.adi3690",
    "summary": "Atomistic simulations and in situ liquid-cell TEM show that dolomite growth stalls on cation-disordered surfaces and that cycles of mild undersaturation dissolve disorder, accelerating ordered growth.",
    "relevance": "A proposed mechanism for ordered dolomite growth near ambient temperature through fluctuating saturation, context for low-temperature aqueous settings where dolomite forms.",
    "tags": [
      "Dolomite problem",
      "Cation ordering",
      "Liquid-cell TEM"
    ]
  },
  {
    "id": "gounelle-zolensky-2014",
    "primaryFilter": "ci-orgueil",
    "filters": [
      "ci-orgueil"
    ],
    "title": "The Orgueil meteorite: 150 years of history",
    "authors": [
      { "family": "Gounelle", "initials": "M." },
      { "family": "Zolensky", "initials": "M. E." }
    ],
    "authorCount": 2,
    "year": 2014,
    "journal": "Meteoritics & Planetary Science",
    "volume": "49",
    "pages": "1769–1794",
    "doi": "10.1111/maps.12351",
    "summary": "Reviews 150 years of research on Orgueil, from its 1864 fall and early analyses to its secondary minerals, organic matter, cosmochemical role and proposed cometary origin.",
    "relevance": "The standard history of Orgueil, including its first carbonate reports and the case that its secondary minerals formed by parent-body alteration.",
    "tags": [
      "Orgueil",
      "History",
      "Review"
    ]
  },
  {
    "id": "fredriksson-kerridge-1988",
    "primaryFilter": "ci-orgueil",
    "filters": [
      "dolomite",
      "ci-orgueil"
    ],
    "title": "Carbonates and Sulfates in CI Chondrites: Formation by Aqueous Activity on the Parent Body",
    "authors": [
      { "family": "Fredriksson", "initials": "K." },
      { "family": "Kerridge", "initials": "J. F." }
    ],
    "authorCount": 2,
    "year": 1988,
    "journal": "Meteoritics",
    "volume": "23",
    "pages": "35–44",
    "doi": "10.1111/j.1945-5100.1988.tb00894.x",
    "summary": "Electron-microprobe compositions and morphologies of dolomite, breunnerite, Ca-carbonates and sulfates in four CI chondrites, interpreted as products of early aqueous activity on the parent body.",
    "relevance": "An early survey of dolomite and breunnerite compositions in Orgueil and other CI chondrites, a baseline for comparing Ca–Mg carbonate chemistry.",
    "tags": [
      "CI chondrite",
      "Carbonates",
      "Sulfates"
    ]
  },
  {
    "id": "morlok-2006",
    "primaryFilter": "ci-orgueil",
    "filters": [
      "ci-orgueil"
    ],
    "title": "Brecciation and chemical heterogeneities of CI chondrites",
    "authors": [
      { "family": "Morlok", "initials": "A." }
    ],
    "authorCount": 6,
    "year": 2006,
    "journal": "Geochimica et Cosmochimica Acta",
    "volume": "70",
    "pages": "5371–5394",
    "doi": "10.1016/j.gca.2006.08.007",
    "summary": "Analyses of 113 fragments from Orgueil, Ivuna, Alais and Tonk define eight lithologies whose wide chemical range reflects differing proportions of phyllosilicates, magnetite and other minerals.",
    "relevance": "Shows that Orgueil is a breccia of chemically distinct lithologies, context for reading any carbonate candidate within its own clast and matrix.",
    "tags": [
      "CI chondrite",
      "Brecciation",
      "Lithologies"
    ]
  },
  {
    "id": "barrat-2012",
    "primaryFilter": "ci-orgueil",
    "filters": [
      "ci-orgueil"
    ],
    "title": "Geochemistry of CI chondrites: Major and trace elements, and Cu and Zn Isotopes",
    "authors": [
      { "family": "Barrat", "initials": "J. A." }
    ],
    "authorCount": 6,
    "year": 2012,
    "journal": "Geochimica et Cosmochimica Acta",
    "volume": "83",
    "pages": "79–92",
    "doi": "10.1016/j.gca.2011.12.011",
    "summary": "Major and trace elements in six large Orgueil chips from five stones, plus Ivuna and Alais, show minor heterogeneity and homogeneous Cu and Zn isotope ratios.",
    "relevance": "A bulk-composition reference for Orgueil that shows how much its chemistry varies from stone to stone, including the mobile alkali elements.",
    "tags": [
      "Orgueil",
      "Bulk chemistry",
      "Isotopes"
    ]
  },
  {
    "id": "tomeoka-buseck-1988",
    "primaryFilter": "ci-orgueil",
    "filters": [
      "ci-orgueil",
      "methods"
    ],
    "title": "Matrix mineralogy of the Orgueil CI carbonaceous chondrite",
    "authors": [
      { "family": "Tomeoka", "initials": "K." },
      { "family": "Buseck", "initials": "P. R." }
    ],
    "authorCount": 2,
    "year": 1988,
    "journal": "Geochimica et Cosmochimica Acta",
    "volume": "52",
    "pages": "1627–1640",
    "doi": "10.1016/0016-7037(88)90231-1",
    "summary": "Petrographic and TEM study showing that the Orgueil matrix is mainly Fe-bearing, Mg-rich serpentine and saponite with abundant ferrihydrite, formed during aqueous alteration.",
    "relevance": "The classic description of the phyllosilicate and ferrihydrite matrix in Orgueil, the setting in which its carbonate grains occur.",
    "tags": [
      "Orgueil",
      "Matrix",
      "TEM"
    ]
  },
  {
    "id": "lodders-2025",
    "primaryFilter": "ci-orgueil",
    "filters": [
      "ci-orgueil"
    ],
    "title": "Solar System Elemental Abundances from the Solar Photosphere and CI-Chondrites",
    "authors": [
      { "family": "Lodders", "initials": "K." }
    ],
    "authorCount": 3,
    "year": 2025,
    "journal": "Space Science Reviews",
    "volume": "221",
    "articleNumber": "23",
    "doi": "10.1007/s11214-025-01146-w",
    "summary": "Reviews and updates solar photospheric abundances and CI chondrite compositions to derive representative solar system abundances of the elements and their isotopes.",
    "relevance": "The current CI abundance reference, noting that aqueously mobile elements such as alkaline earths were mobilised or sequestered into carbonates, phosphates and sulfates.",
    "tags": [
      "CI chondrite",
      "Solar abundances",
      "Review"
    ]
  },
  {
    "id": "viennet-2025",
    "primaryFilter": "ci-orgueil",
    "filters": [
      "ci-orgueil",
      "methods"
    ],
    "title": "Preaccretionary origin of clay minerals in CI chondritic objects? Insights from the Orgueil clay mineralogy and iron oxidation state",
    "authors": [
      { "family": "Viennet", "initials": "J.-C." }
    ],
    "authorCount": 13,
    "year": 2025,
    "journal": "Earth and Planetary Science Letters",
    "volume": "671",
    "articleNumber": "119678",
    "doi": "10.1016/j.epsl.2025.119678",
    "summary": "XRD profile modelling and Mössbauer spectroscopy of Orgueil clays reveal smectite, serpentine and mica-bearing mixed layers that the authors argue formed before accretion rather than by low-temperature aqueous alteration.",
    "relevance": "A recent challenge to a purely parent-body origin for the Orgueil clays, relevant to the alteration setting assumed for carbonates in the matrix.",
    "tags": [
      "Orgueil",
      "Phyllosilicates",
      "XRD",
      "Mössbauer"
    ]
  },
  {
    "id": "ito-2022",
    "primaryFilter": "ryugu-bennu",
    "filters": [
      "ci-orgueil",
      "ryugu-bennu"
    ],
    "title": "A pristine record of outer Solar System materials from asteroid Ryugu’s returned sample",
    "authors": [
      { "family": "Ito", "initials": "M." }
    ],
    "authorCount": 102,
    "year": 2022,
    "journal": "Nature Astronomy",
    "volume": "6",
    "pages": "1163–1171",
    "doi": "10.1038/s41550-022-01745-5",
    "summary": "Pristine Ryugu particles closely match CI chondrites, record aqueous alteration at up to about 30 °C, and carry hydrogen and nitrogen isotopes consistent with an outer Solar System origin.",
    "relevance": "A comparison material: Ryugu lacks the ferrihydrite and sulfate found in Orgueil, which the authors attribute to terrestrial weathering of CI chondrites.",
    "tags": [
      "Ryugu",
      "Returned sample",
      "CI chondrite"
    ]
  },
  {
    "id": "leroux-2024",
    "primaryFilter": "ryugu-bennu",
    "filters": [
      "ci-orgueil",
      "ryugu-bennu",
      "methods"
    ],
    "title": "Phyllosilicates with embedded Fe-based nanophases in Ryugu and Orgueil",
    "authors": [
      { "family": "Leroux", "initials": "H." }
    ],
    "authorCount": 85,
    "year": 2024,
    "journal": "Meteoritics & Planetary Science",
    "volume": "59",
    "pages": "1947–1965",
    "doi": "10.1111/maps.14101",
    "summary": "STEM comparison of Ryugu and Orgueil phyllosilicates: similar serpentine–saponite textures, but Fe,Ni nanosulfides in Ryugu versus abundant ferrihydrite and more oxidised phyllosilicate iron in Orgueil.",
    "relevance": "Nanoscale context for the serpentine, saponite and ferrihydrite matrix surrounding carbonate candidates in Orgueil, set beside Ryugu as a comparison material.",
    "tags": [
      "Orgueil",
      "Ryugu",
      "Phyllosilicates",
      "STEM"
    ]
  },
  {
    "id": "imae-2024",
    "primaryFilter": "ryugu-bennu",
    "filters": [
      "dolomite",
      "ci-orgueil",
      "ryugu-bennu",
      "methods"
    ],
    "title": "Mineralogical approach on laboratory weathering of uncontaminated Ryugu particles: Comparison with Orgueil and perspective for storage and analysis",
    "authors": [
      { "family": "Imae", "initials": "N." }
    ],
    "authorCount": 27,
    "year": 2024,
    "journal": "Meteoritics & Planetary Science",
    "volume": "59",
    "pages": "1705–1722",
    "doi": "10.1111/maps.14178",
    "summary": "Air-exposed Ryugu particles grew hydrous Ca-sulfate grains absent from vacuum- or nitrogen-stored ones, and Orgueil holds gypsum and ferrihydrite attributed to terrestrial weathering of pyrrhotite and dolomite.",
    "relevance": "Describes pits around dolomite grains in Orgueil, possibly from terrestrial corrosion: a caution when reading carbonate textures and abundances in this meteorite.",
    "tags": [
      "Ryugu",
      "Orgueil",
      "Terrestrial weathering",
      "Dolomite"
    ]
  },
  {
    "id": "kogure-2003",
    "primaryFilter": "methods",
    "filters": [
      "methods"
    ],
    "title": "A Program to Assist Kikuchi Pattern Analyses",
    "authors": [
      { "family": "Kogure", "initials": "T." }
    ],
    "authorCount": 1,
    "year": 2003,
    "journal": "Nihon Kessho Gakkaishi",
    "volume": "45",
    "pages": "391–395",
    "doi": "10.5940/jcrsj.45.391",
    "summary": "Describes a Windows program for drawing and indexing Kikuchi patterns in EBSD analysis, with band contrast from kinematical calculation and determination of camera parameters.",
    "relevance": "How Kikuchi patterns are drawn and indexed: background for EBSD as a structural check on Ca–Mg carbonate candidates beyond chemistry alone.",
    "tags": [
      "EBSD",
      "Kikuchi patterns",
      "Software",
      "In Japanese"
    ]
  },
  {
    "id": "mikouchi-2022",
    "primaryFilter": "methods",
    "filters": [
      "methods"
    ],
    "title": "Elucidating evolution processes of Solar System bodies: Approaches by mineralogical study of various kinds of extraterrestrial materials",
    "authors": [
      { "family": "Mikouchi", "initials": "T." }
    ],
    "authorCount": 1,
    "year": 2022,
    "journal": "Japanese Magazine of Mineralogical and Petrological Sciences",
    "volume": "51",
    "articleNumber": "220214",
    "doi": "10.2465/gkk.220214",
    "summary": "Award review of three decades of mineralogical study of extraterrestrial materials, from angrites and Martian meteorites to Wild 2, Itokawa and Ryugu samples, including EBSD identification of new minerals.",
    "relevance": "Overview of a mineralogical approach to extraterrestrial materials, from EBSD to synchrotron analysis: methodological background for studying carbonate candidates in Orgueil.",
    "tags": [
      "Review",
      "Extraterrestrial materials",
      "EBSD",
      "In Japanese"
    ]
  },
  {
    "id": "king-2020",
    "primaryFilter": "ci-orgueil",
    "filters": [
      "ci-orgueil",
      "methods"
    ],
    "title": "Terrestrial modification of the Ivuna meteorite and a reassessment of the chemical composition of the CI type specimen",
    "authors": [
      { "family": "King", "initials": "A. J." }
    ],
    "authorCount": 5,
    "year": 2020,
    "journal": "Geochimica et Cosmochimica Acta",
    "volume": "268",
    "pages": "73–89",
    "doi": "10.1016/j.gca.2019.09.041",
    "summary": "Two Ivuna stones, kept in nitrogen and in air, are phyllosilicate-rich breccias whose sections showed terrestrial sulfate veins or surface grains; with literature data, they give a new average Ivuna composition agreeing with solar photospheric abundances.",
    "relevance": "A record of terrestrial sulfate formation in the CI type specimen, useful context when separating Earth-made sulfates from parent-body alteration products in Orgueil.",
    "tags": [
      "Ivuna",
      "CI chondrite",
      "Terrestrial weathering",
      "Bulk chemistry"
    ]
  },
  {
    "id": "yokoyama-2023",
    "primaryFilter": "ryugu-bennu",
    "filters": [
      "ryugu-bennu",
      "ci-orgueil",
      "chronology"
    ],
    "title": "Samples returned from the asteroid Ryugu are similar to Ivuna-type carbonaceous meteorites",
    "authors": [
      { "family": "Yokoyama", "initials": "T." }
    ],
    "authorCount": 149,
    "year": 2023,
    "journal": "Science",
    "volume": "379",
    "articleNumber": "eabn7850",
    "doi": "10.1126/science.abn7850",
    "summary": "Ryugu samples consist mainly of CI-like material formed in aqueous fluid on a parent planetesimal; primary minerals were altered by fluids at about 37 °C roughly 5.2 million years after the first Solar System solids.",
    "relevance": "The benchmark comparison of returned Ryugu samples with CI chondrites, the group that includes Orgueil; its alteration temperature and timing describe Ryugu as a comparison material, not Orgueil itself.",
    "tags": [
      "Ryugu",
      "CI chondrite",
      "Aqueous alteration",
      "Alteration age"
    ]
  },
  {
    "id": "miyahara-2026",
    "primaryFilter": "ryugu-bennu",
    "filters": [
      "ryugu-bennu",
      "methods"
    ],
    "title": "Pyrrhotite-driven early-stage terrestrial alteration in Ryugu grains",
    "authors": [
      { "family": "Miyahara", "initials": "M." }
    ],
    "authorCount": 9,
    "year": 2026,
    "journal": "Nature Communications",
    "volume": "17",
    "articleNumber": "6952",
    "doi": "10.1038/s41467-026-73875-7",
    "summary": "Controlled air-exposure experiments show Ryugu grains altering within weeks to months: pyrrhotite develops Fe–O-rich amorphous rims, at an estimated ~0.1 nm per day in low humidity, while nearby phyllosilicates amorphise and organic matter is modified.",
    "relevance": "Shows how quickly sulfide-led terrestrial alteration begins in CI-like returned grains, context for telling Earth-made features from parent-body ones in Orgueil, which has been on Earth since 1864.",
    "tags": [
      "Ryugu",
      "Terrestrial weathering",
      "Pyrrhotite",
      "Curation"
    ]
  },
  {
    "id": "nakashima-2024",
    "primaryFilter": "methods",
    "filters": [
      "methods",
      "ryugu-bennu"
    ],
    "title": "Development of preparation methods of polished sections of returned samples from asteroid Ryugu by the Hayabusa2 spacecraft",
    "authors": [
      { "family": "Nakashima", "initials": "D." }
    ],
    "authorCount": 8,
    "year": 2024,
    "journal": "Meteoritics & Planetary Science",
    "volume": "59",
    "pages": "1829–1844",
    "doi": "10.1111/maps.14036",
    "summary": "Tests on CI and CM chondrite analogues and Ryugu samples set a four-step polished-section procedure (epoxy coating, embedding, wire-saw cutting, dry hand polishing) relying on low-viscosity epoxy, dry handling and X-ray CT targeting.",
    "relevance": "Its reported side effects, epoxy-related zoning in SEM images and fractures in anhydrous minerals possibly caused by dry polishing, are preparation artefacts to keep in mind when reading electron images of porous CI chondrites such as Orgueil.",
    "tags": [
      "Sample preparation",
      "Polished sections",
      "Ryugu"
    ]
  },
  {
    "id": "wilson-2024",
    "primaryFilter": "methods",
    "filters": [
      "methods"
    ],
    "title": "A sample preparation guide for clay-rich carbonaceous chondrites",
    "authors": [
      { "family": "Wilson", "initials": "B. J. K." }
    ],
    "authorCount": 5,
    "year": 2024,
    "journal": "Meteoritics & Planetary Science",
    "volume": "59",
    "pages": "560–567",
    "doi": "10.1111/maps.14140",
    "summary": "Smectite-rich, C2-ungrouped Tarda slakes in polar polishing liquids; nonpolar hexane and mineral oil did not swell a montmorillonite analogue and were built into a mounting, cutting and polishing procedure suited to microprobe analysis.",
    "relevance": "Orgueil's matrix also holds smectite (saponite) intergrown with serpentine, so this nonpolar-liquid routine is useful context for preparing clay-rich CI chondrites, though the paper tested only Tarda and a clay analogue.",
    "tags": [
      "Sample preparation",
      "Smectite",
      "Tarda"
    ]
  },
  {
    "id": "sugawara-2024",
    "primaryFilter": "chronology",
    "filters": [
      "chronology",
      "dolomite",
      "ci-orgueil",
      "ryugu-bennu",
      "methods"
    ],
    "title": "Update on the ⁵³Mn–⁵³Cr ages of dolomite in the Ivuna CI chondrite and asteroid Ryugu sample",
    "authors": [
      { "family": "Sugawara", "initials": "S." }
    ],
    "authorCount": 6,
    "year": 2024,
    "journal": "Geochimica et Cosmochimica Acta",
    "volume": "382",
    "pages": "40–50",
    "doi": "10.1016/j.gca.2024.08.013",
    "summary": "Synthetic Mn-, Cr- and Fe-bearing dolomite standards gave SIMS Mn/Cr sensitivity factors of 0.8–0.9, revising the ⁵³Mn–⁵³Cr age of Ivuna dolomite to 4564.0 Ma and of Ryugu sample A0058 dolomite to 4562.8 Ma.",
    "relevance": "Shows that dolomite ⁵³Mn–⁵³Cr ages hinge on a matrix-matched SIMS standard and gives updated dolomite formation ages for the CI chondrite Ivuna and for Ryugu, context for the timing of carbonate growth in CI material such as Orgueil.",
    "tags": [
      "Mn–Cr",
      "Dolomite standards",
      "Ivuna",
      "Ryugu"
    ]
  },
  {
    "id": "kita-2024",
    "primaryFilter": "ryugu-bennu",
    "filters": [
      "ryugu-bennu",
      "dolomite",
      "methods"
    ],
    "title": "Disequilibrium oxygen isotope distribution among aqueously altered minerals in Ryugu asteroid returned samples",
    "authors": [
      { "family": "Kita", "initials": "N. T." }
    ],
    "authorCount": 89,
    "year": 2024,
    "journal": "Meteoritics & Planetary Science",
    "volume": "59",
    "pages": "2097–2116",
    "doi": "10.1111/maps.14163",
    "summary": "SIMS oxygen three-isotope analyses of magnetite, dolomite and breunnerite in two Ryugu sections point to isotopically heterogeneous fluids, with dolomite and breunnerite forming later at higher water/rock ratios near fluid–solid isotopic equilibrium.",
    "relevance": "A Ryugu comparison for the fluid conditions of dolomite growth, with a caution that, lacking a Mn-bearing dolomite SIMS standard, the paper's magnetite–dolomite temperatures (51 or 78 °C) remain uncertain.",
    "tags": [
      "Ryugu",
      "Oxygen isotopes",
      "Dolomite",
      "SIMS"
    ]
  },
  {
    "id": "libourel-2026",
    "primaryFilter": "ryugu-bennu",
    "filters": [
      "ryugu-bennu",
      "dolomite",
      "methods"
    ],
    "title": "Low temperature brine formation by serpentinization on asteroid (162,173) Ryugu",
    "authors": [
      { "family": "Libourel", "initials": "G." }
    ],
    "authorCount": 10,
    "year": 2026,
    "journal": "Earth and Planetary Science Letters",
    "volume": "679",
    "articleNumber": "119885",
    "doi": "10.1016/j.epsl.2026.119885",
    "summary": "Cathodoluminescence of Ryugu dolomite reveals concentric epitaxial overgrowths with varying Mn²⁺-activated luminescence, which the authors read as fluids evolving into saturated brines produced locally by serpentinization, with dolomite an early evaporite-sequence phase.",
    "relevance": "A Ryugu-based model of brine-driven dolomite growth that the authors suggest may extend to other CI chondrite parent bodies, one hypothesis to weigh for carbonate formation in Orgueil.",
    "tags": [
      "Ryugu",
      "Cathodoluminescence",
      "Brines",
      "Serpentinization"
    ]
  },
  {
    "id": "zolotov-2012",
    "primaryFilter": "ci-orgueil",
    "filters": [
      "ci-orgueil"
    ],
    "title": "Aqueous fluid composition in CI chondritic materials: Chemical equilibrium assessments in closed systems",
    "authors": [
      { "family": "Zolotov", "initials": "M. Y." }
    ],
    "authorCount": 1,
    "year": 2012,
    "journal": "Icarus",
    "volume": "220",
    "pages": "713–729",
    "doi": "10.1016/j.icarus.2012.05.036",
    "summary": "Closed-system equilibrium models of water–rock–gas interaction with CI-type solids (water/rock 0.1–1000, below 350 °C) yield mostly alkaline, typically NaCl-type fluids carrying carbonate species, with little Mg, Ca, Fe or Mn and negligible sulfate.",
    "relevance": "A modelled, not measured, thermodynamic baseline for fluids in equilibrium with CI-type solids, background on the fluid chemistry in which carbonates such as those in Orgueil may have precipitated.",
    "tags": [
      "Fluid chemistry",
      "Thermodynamic models",
      "CI chondrites"
    ]
  },
  {
    "id": "arvidson-mackenzie-1999",
    "primaryFilter": "dolomite",
    "filters": [
      "dolomite"
    ],
    "title": "The dolomite problem; control of precipitation kinetics by temperature and saturation state",
    "authors": [
      { "family": "Arvidson", "initials": "R. S." },
      { "family": "Mackenzie", "initials": "F. T." }
    ],
    "authorCount": 2,
    "year": 1999,
    "journal": "American Journal of Science",
    "volume": "299",
    "pages": "257–288",
    "doi": "10.2475/ajs.299.4.257",
    "summary": "Seeded flow-reactor experiments at about 100–200 °C fitted dolomite precipitation rates to a saturation-state rate law, confirming a strong temperature dependence (activation energy 31.9 kcal mol⁻¹); products were typically Ca-rich protodolomite overgrowths.",
    "relevance": "A kinetic framing of the dolomite problem in terms of temperature and saturation state: general background on how these factors govern dolomite precipitation, relevant when considering carbonate formation during aqueous alteration.",
    "tags": [
      "Dolomite problem",
      "Kinetics",
      "Protodolomite"
    ]
  },
  {
    "id": "kaczmarek-sibley-2011",
    "primaryFilter": "dolomite",
    "filters": [
      "dolomite"
    ],
    "title": "On the evolution of dolomite stoichiometry and cation order during high-temperature synthesis experiments: An alternative model for the geochemical evolution of natural dolomites",
    "authors": [
      { "family": "Kaczmarek", "initials": "S. E." },
      { "family": "Sibley", "initials": "D. F." }
    ],
    "authorCount": 2,
    "year": 2011,
    "journal": "Sedimentary Geology",
    "volume": "240",
    "pages": "30–40",
    "doi": "10.1016/j.sedgeo.2011.07.003",
    "summary": "In high-temperature experiments where dolomite replaced calcite, disordered dolomite formed first, its composition dependent on initial solution Mg/Ca and nearly constant until over 95% replacement, while cation order kept rising throughout.",
    "relevance": "Shows that composition and cation order can evolve independently in dolomite: a caution against inferring formation history from stoichiometry alone when interpreting Ca–Mg carbonates.",
    "tags": [
      "Cation ordering",
      "Stoichiometry",
      "Experiments"
    ]
  },
  {
    "id": "kaczmarek-sibley-2014",
    "primaryFilter": "dolomite",
    "filters": [
      "dolomite"
    ],
    "title": "Direct physical evidence of dolomite recrystallization",
    "authors": [
      { "family": "Kaczmarek", "initials": "S. E." },
      { "family": "Sibley", "initials": "D. F." }
    ],
    "authorCount": 2,
    "year": 2014,
    "journal": "Sedimentology",
    "volume": "61",
    "pages": "1862–1882",
    "doi": "10.1111/sed.12119",
    "summary": "Sixty-five synthesis experiments at 218 °C demonstrate recrystallization changing dolomite stoichiometry, cation ordering and nanometre-scale surface texture (growth mounds giving way to flat layers), supporting a four-phase model of replacement and recrystallization.",
    "relevance": "Proposes that, if the experiments apply to natural low-temperature dolomite, nanometre-scale surface texture records whether recrystallization occurred: background for judging whether dolomite properties are primary or later overprints.",
    "tags": [
      "Recrystallization",
      "Cation ordering",
      "Surface texture"
    ]
  },
  {
    "id": "kell-duivestein-2019",
    "primaryFilter": "dolomite",
    "filters": [
      "dolomite"
    ],
    "title": "Controls of temperature, alkalinity and calcium carbonate reactant on the evolution of dolomite and magnesite stoichiometry and dolomite cation ordering degree - An experimental approach",
    "authors": [
      { "family": "Kell-Duivestein", "initials": "I. J." }
    ],
    "authorCount": 4,
    "year": 2019,
    "journal": "Chemical Geology",
    "volume": "529",
    "articleNumber": "119292",
    "doi": "10.1016/j.chemgeo.2019.119292",
    "summary": "Batch experiments at 150–220 °C indicate that stoichiometric, ordered dolomite forms by ripening through metastable precursors at temperature-controlled rates; extrapolation gives about 1.4 and 6.8 Myr to approach ideal dolomite at 50 and 25 °C.",
    "relevance": "Rates for dolomite stoichiometric ripening and cation ordering measured at 150–220 °C and extrapolated to 25–50 °C: general context for the degree of cation ordering in carbonates formed at low temperature.",
    "tags": [
      "Cation ordering",
      "Kinetics",
      "Magnesite"
    ]
  },
  {
    "id": "land-1998",
    "primaryFilter": "dolomite",
    "filters": [
      "dolomite"
    ],
    "title": "Failure to Precipitate Dolomite at 25 °C from Dilute Solution Despite 1000-Fold Oversaturation after 32 Years",
    "authors": [
      { "family": "Land", "initials": "L. S." }
    ],
    "authorCount": 1,
    "year": 1998,
    "journal": "Aquatic Geochemistry",
    "volume": "4",
    "pages": "361–368",
    "doi": "10.1023/A:1009688315854",
    "summary": "A dilute solution (ionic strength 0.025) held at 25 °C and more than 1000-fold oversaturated with respect to dolomite had still not precipitated dolomite after 32 years.",
    "relevance": "A 32-year experiment in which strong oversaturation of a dilute solution at 25 °C did not yield dolomite: a reminder that kinetic barriers matter when considering low-temperature dolomite formation.",
    "tags": [
      "Dolomite problem",
      "Low temperature",
      "Kinetic barrier"
    ]
  },
  {
    "id": "molnar-2021",
    "primaryFilter": "dolomite",
    "filters": [
      "dolomite"
    ],
    "title": "Clay minerals affect calcium (magnesium) carbonate precipitation and aging",
    "authors": [
      { "family": "Molnár", "initials": "Z." }
    ],
    "authorCount": 4,
    "year": 2021,
    "journal": "Earth and Planetary Science Letters",
    "volume": "567",
    "articleNumber": "116971",
    "doi": "10.1016/j.epsl.2021.116971",
    "summary": "In Mg-free titrations, smectite triggered nucleation at lower supersaturation and gave calcite rather than vaterite; after months of ageing in Mg-bearing solutions, protodolomite and low-Mg calcite formed alongside smectite, whereas clay-free runs kept aragonite.",
    "relevance": "Experimental evidence that a swelling clay can steer which calcium carbonate nucleates and how Mg-bearing products age, context for carbonates set in the smectite- and serpentine-bearing matrix of CI chondrites such as Orgueil.",
    "tags": [
      "Smectite",
      "Protodolomite",
      "Experiments"
    ]
  },
  {
    "id": "muller-2019",
    "primaryFilter": "methods",
    "filters": [
      "dolomite",
      "methods"
    ],
    "title": "Calibration of the oxygen and clumped isotope thermometers for (proto-)dolomite based on synthetic and natural carbonates",
    "authors": [
      { "family": "Müller", "initials": "I. A." }
    ],
    "authorCount": 8,
    "year": 2019,
    "journal": "Chemical Geology",
    "volume": "525",
    "pages": "1–17",
    "doi": "10.1016/j.chemgeo.2019.07.014",
    "summary": "Synthetic and natural (proto-)dolomites give a dolomite-specific clumped-isotope (Δ47) calibration for 25–1100 °C alongside an oxygen isotope calibration; for dolomites formed at 0–100 °C, a calcite Δ47 calibration returns temperatures 3–16 °C colder.",
    "relevance": "Isotope thermometry is a common route to carbonate formation temperatures in carbonaceous chondrites; this calibration shows why dolomite needs its own relationships rather than those derived for calcite.",
    "tags": [
      "Clumped isotopes",
      "Thermometry",
      "Protodolomite"
    ]
  },
  {
    "id": "pina-2020",
    "primaryFilter": "dolomite",
    "filters": [
      "dolomite"
    ],
    "title": "Dolomite cation order in the geological record",
    "authors": [
      { "family": "Pina", "initials": "C. M." }
    ],
    "authorCount": 3,
    "year": 2020,
    "journal": "Chemical Geology",
    "volume": "547",
    "articleNumber": "119667",
    "doi": "10.1016/j.chemgeo.2020.119667",
    "summary": "A systematic XRD survey of Iberian dolomites from Neoproterozoic to late Holocene finds the lowest cation order mainly in those formed within about the last 30 Myr, suggesting ordering may proceed mainly by slow dissolution–recrystallisation ageing.",
    "relevance": "A terrestrial benchmark linking dolomite cation order to age and crystal ripening, useful when weighing what a diffraction-based order degree means for Ca–Mg carbonates formed early in Solar System history.",
    "tags": [
      "Cation ordering",
      "Geological record",
      "XRD"
    ]
  },
  {
    "id": "zhang-2012",
    "primaryFilter": "dolomite",
    "filters": [
      "dolomite"
    ],
    "title": "Dissolved sulfide-catalyzed precipitation of disordered dolomite: Implications for the formation mechanism of sedimentary dolomite",
    "authors": [
      { "family": "Zhang", "initials": "F." }
    ],
    "authorCount": 6,
    "year": 2012,
    "journal": "Geochimica et Cosmochimica Acta",
    "volume": "97",
    "pages": "148–165",
    "doi": "10.1016/j.gca.2012.09.008",
    "summary": "In precipitation experiments, dissolved sulfide at only several millimolar increased Mg²⁺ incorporation into calcitic structures and promoted high-magnesian calcite and disordered dolomite; the authors suggest sulfide adsorbed on carbonate surfaces eases Mg²⁺ dehydration.",
    "relevance": "Proposes dissolved sulfide as a catalyst that helps overcome the kinetic barrier to dolomite formation, general context for Ca–Mg carbonate growth in sulfide-bearing settings such as the matrix of CI chondrites.",
    "tags": [
      "Disordered dolomite",
      "Sulfide catalysis",
      "Experiments"
    ]
  },
  {
    "id": "zvir-2021",
    "primaryFilter": "methods",
    "filters": [
      "dolomite",
      "methods"
    ],
    "title": "The Effect of Stoichiometry, Mg-Ca Distribution, and Iron, Manganese, and Zinc Impurities on the Dolomite Order Degree: A Theoretical Study",
    "authors": [
      { "family": "Zvir", "initials": "Y." }
    ],
    "authorCount": 3,
    "year": 2021,
    "journal": "Minerals",
    "volume": "11",
    "articleNumber": "702",
    "doi": "10.3390/min11070702",
    "summary": "Crystal-structure models built in VESTA show that departures from ideal stoichiometry (Mg:Ca 0.5–1.5) and Fe, Mn or Zn substitution (up to 30%) markedly lower the I01.5/I11.0 X-ray intensity ratio used to quantify dolomite cation order.",
    "relevance": "Shows that impurities and non-ideal stoichiometry depress the diffraction ratio used for cation order, a caution when order degrees of Fe- and Mn-bearing carbonates, such as those reported in CI chondrites, are compared.",
    "tags": [
      "Cation ordering",
      "XRD",
      "Impurities"
    ]
  }
] as const;

export type PaperFilter = "dolomite" | "ci-orgueil" | "ryugu-bennu" | "methods" | "chronology";

export interface PaperAuthor {
  readonly family: string;
  readonly initials: string;
}

export interface PaperRecord {
  readonly id: string;
  readonly legacyAnchor?: string;
  readonly primaryFilter: PaperFilter;
  readonly filters: readonly PaperFilter[];
  readonly title: string;
  readonly authors: readonly PaperAuthor[];
  readonly authorCount: number;
  readonly year: number;
  readonly journal: string;
  readonly volume?: string;
  readonly pages?: string;
  readonly articleNumber?: string;
  readonly doi?: string;
  readonly url?: string;
  readonly summary: string;
  readonly relevance: string;
  readonly tags: readonly string[];
}

// Filter buttons and shelf groups share this order and these labels.
export const paperCategories: readonly { readonly id: PaperFilter; readonly label: string }[] = [
  { id: "dolomite", label: "Dolomite" },
  { id: "ci-orgueil", label: "CI / Orgueil" },
  { id: "ryugu-bennu", label: "Ryugu / Bennu" },
  { id: "methods", label: "Methods" },
  { id: "chronology", label: "Chronology" }
];

const records: readonly PaperRecord[] = papers;

/** "King et al.", "Johnson & Prinz" or a single surname. */
export function paperAuthorLabel(paper: PaperRecord): string {
  const [first, second] = paper.authors;
  if (paper.authorCount === 2 && second) return `${first.family} & ${second.family}`;
  return paper.authorCount > 1 ? `${first.family} et al.` : first.family;
}

/** "King et al. (2015)" */
export function paperAuthorYear(paper: PaperRecord): string {
  return `${paperAuthorLabel(paper)} (${paper.year})`;
}

export function paperHref(paper: PaperRecord): string {
  if (paper.doi) return `https://doi.org/${paper.doi}`;
  return paper.url ?? "";
}

/** "165, 148–160": volume, then pages or article number. */
export function paperIssue(paper: PaperRecord): string {
  return [paper.volume, paper.pages ?? paper.articleNumber].filter(Boolean).join(", ");
}

/** "Geochimica et Cosmochimica Acta 165, 148–160" */
export function paperSource(paper: PaperRecord): string {
  const issue = paperIssue(paper);
  return issue ? `${paper.journal} ${issue}` : paper.journal;
}

function referenceAuthors(paper: PaperRecord): string {
  const names = paper.authors.map((author) => `${author.family}, ${author.initials}`);
  if (paper.authorCount === 2 && names.length === 2) return `${names[0]} & ${names[1]}`;
  return paper.authorCount > 1 ? `${names[0]} et al.` : names[0];
}

/** "King, A. J. et al. (2015). Title. Journal Volume, Pages. https://doi.org/…" */
export function paperReference(paper: PaperRecord): string {
  const title = /[.?!]$/.test(paper.title) ? paper.title : `${paper.title}.`;
  const href = paperHref(paper);
  return [`${referenceAuthors(paper)} (${paper.year}).`, title, `${paperSource(paper)}.`, href].filter(Boolean).join(" ");
}

/** Shelf groups in category order; each group's papers by year, then first author. */
export function paperGroups() {
  return paperCategories
    .map((category) => ({
      ...category,
      papers: records
        .filter((paper) => paper.primaryFilter === category.id)
        .slice()
        .sort((a, b) => a.year - b.year || a.authors[0].family.localeCompare(b.authors[0].family, "en"))
    }))
    .filter((group) => group.papers.length > 0);
}
