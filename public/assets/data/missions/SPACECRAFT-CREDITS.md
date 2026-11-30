# Spacecraft models and decoder credits

## OSIRIS-REx

The source spacecraft mesh is **NASA / Christopher R. Meaney**, distributed by NASA's 3D Resources collection:

- Source page: https://science.nasa.gov/3d-resources/origins-spectral-interpretation-resource-identification-and-security-regolith-explorer-osiris-rex/
- Original GLB: https://assets.science.nasa.gov/content/dam/science/cds/3d/resources/model/osiris-rex/OSIRIS-REx.glb
- Retrieved: 2026-09-10
- Local file: `osiris-rex-nasa.glb`, a display simplification of the original (below). The unmodified NASA file (1,281,308 bytes, SHA-256 `ef8e0429ee4dd8e918908923d5efdc6d3576b9216cc8e16533b50dd28c196bca`) remains in git history as blob `7db5bd5c9f2404c310c5f644588d9e1998907a47` and is the input of `scripts/spacecraft-model-simplify.mjs`.

Display simplification (2026-09-28, `node scripts/spacecraft-model-simplify.mjs`): exact duplicate triangles are removed (every solar cell was stored four times), then meshoptimizer edge collapses inside each material primitive with a maximum deviation of 0.75 source units (about 1.8 mm at the 6.2 m span) plus a curvature term from crease-split vertex normals, so curved shells keep their shading and edges sharper than 30° are preserved. The sampling-head primitives that the display always hides use 3 units. Collapses only remove vertices: every remaining vertex keeps NASA's quantized coordinate bit for bit, the overall extent is unchanged, and materials and primitive order are unchanged. Flat facet normals are NASA's where a facet is unchanged or coplanar within 4° and are recomputed otherwise. No triangle crosses the capsule, hidden-plate or solar-hinge partitions used by `spacecraft.js`; the hidden plate keeps all 392 triangles. Result: 184,407 → 56,479 triangles and 553,221 → 115,951 vertices; 1,281,308 → 430,776 bytes, re-encoded as Draco with sequential connectivity and NASA's 14-bit position and 10-bit normal quantization by `scripts/draco-sequential-encoder.mjs` (checked with the decoder below).

Display modifications in `src/scripts/sample-missions/spacecraft.js`: material roughness/metalness, authored solar-cell grids on the front surfaces, spatially restricted thermal-foil shading, coordinate rotation and scale, return-capsule grouping, and an authored illustrative animated TAGSAM arm and head. The original sampling-head material primitives are hidden to allow continuous deployment. Selected obstructing source triangles are suppressed around the articulated assembly; other stowed-arm detail remains embedded in NASA's shared spacecraft meshes. The animation depicts the concept of TAGSAM deployment; it does not reconstruct joint telemetry or engineering kinematics. No NASA endorsement is implied.

## Hayabusa2 and return-capsule illustrations

Geometry authored for this website from JAXA's public spacecraft diagrams and component descriptions. These are illustrative display models, not JAXA CAD data or exact engineering reconstructions. Individual features and their proportions have been simplified for interactive viewing.

- JAXA Hayabusa2 spacecraft overview: https://www.hayabusa2.jaxa.jp/mission/orbiter/
- JAXA Hayabusa2 fact sheet (annotated spacecraft diagrams): https://www.hayabusa2.jaxa.jp/en/enjoy/material/factsheet/FactSheet_en_v2.31s.pdf
- JAXA Hayabusa2 antennas FAQ: https://global.jaxa.jp/projects/sat/hayabusa2/faq.html
- JAXA sampler-horn photographs: https://www.hayabusa2.jaxa.jp/en/galleries/spacecraft/pages/samplerhorn.html

Both Hayabusa2 planar high-gain antennas are approximately 0.90 m across. ONC-T and ONC-W1 look toward nadir and ONC-W2 looks about 30° off nadir. [JAXA antenna design](https://www.isas.jaxa.jp/j/forefront/2014/hirokawa/index.shtml) · [ONC instrument description](https://sbnarchive.psi.edu/pds4/hayabusa2/certified/hyb2_onc/document/hyb2_onc_dpsis.pdf)

For OSIRIS-REx the TAG scene uses the Y-wing configuration and the reconstructed sequence from contact through back-away. Wing angles and joint motion between event anchors are illustrative. [NASA TAG reconstruction](https://svs.gsfc.nasa.gov/20360/) · [TAGSAM hardware and operation](https://doi.org/10.1007/s11214-018-0521-6)

The model distinguishes Hayabusa2's two flat high-gain antennas, twin solar-array paddles, four ion thrusters and sampler horn, stowed for launch and deployed for operations. Capsule geometries are authored illustrations; the attached OSIRIS-REx capsule remains the NASA source mesh.

Capsule outer height/diameter proportions follow JAXA's 400 × 200 mm Hayabusa2 envelope and NASA's 810 × 500 mm OSIRIS-REx envelope. Hayabusa2's attached capsule is scaled to 0.4 m relative to the 6 m deployed array span. The NASA source capsule is preserved, including its source proportions (approximately 0.816 m diameter when the full source span is calibrated to 6.2 m). The standalone capsule is an authored substitute, not a detached copy of the NASA mesh. Hayabusa2's recovered instrument module replaces both shed heatshields during parachute descent; its small fittings and internal envelope are illustrative.

- JAXA capsule dimensions and construction, p. 19: https://www.hayabusa2.jaxa.jp/enjoy/material/press/Hayabusa2_Press_20210305_ver5_en2.pdf
- NASA spacecraft and capsule dimensions, p. 13: https://science.nasa.gov/wp-content/uploads/2023/09/osirisrexpresskit-2023.pdf
- JAXA heatshield separation and instrument-module recovery: https://www.hayabusa2.jaxa.jp/en/topics/20201204_ts3/

## Draco decoder

`draco/draco_wasm_wrapper.js` and `draco/draco_decoder.wasm` are the glTF decoder distributed with the installed Three.js package (0.185.1). Draco is copyright Google and contributors, distributed under the Apache License 2.0, included at `draco/LICENSE.txt`.

- Project: https://github.com/google/draco
- License: https://github.com/google/draco/blob/main/LICENSE

The decoder is hosted locally; rendering does not depend on a third-party CDN.

## Cinematic mission illustrations

The H-IIA 202 and Atlas V 411 models, staging, exhaust, recovery canopies and entry wake are authored visual explanations. The launch airframe height-to-core-diameter ratios follow JAXA's 53 m / 4 m H-IIA and ULA's 189 ft / 12.5 ft Atlas V. Stage section lengths, small fittings, exhaust shape, and separation drift remain simplified. When mission state is supplied, launch event order and engine-on intervals follow the sourced elapsed-time schedule; the legacy standalone demo still uses illustrative progress timing.

- JAXA H-IIA Flight 26 / Hayabusa2 launch: https://global.jaxa.jp/press/2014/12/20141203_h2af26.html
- NASA Atlas V 411 configuration: https://science.nasa.gov/blogs/osiris-rex/2016/09/08/atlas-v-osiris-rexs-ride-to-orbit/
- JAXA H-IIA dimensions: https://global.jaxa.jp/projects/rockets/h2a/index.html
- ULA OSIRIS-REx mission vehicle dimensions: https://www.ulalaunch.com/docs/default-source/default-document-library/av_osirisrex_mob.pdf

Recovery geometry distinguishes JAXA's polyester **cruciform** Hayabusa2 parachute from OSIRIS-REx's round **triconic** main parachute. NASA's 7.3 m value is the nominal canopy diameter, not a measurement of the projected inflated width. No primary numeric span was established for Hayabusa2's canopy in this audit. Inflated/collapsed cloth shape, gore layout, colors, suspension-line lengths and Hayabusa2 canopy span remain illustrative; they are not engineering reconstructions or a fabric simulation.

- JAXA recovered parachute construction and heatshields, pp. 7–8: https://www.isas.jaxa.jp/topics/files/HY2-CPSL-TENJI_2022.pdf
- NASA OSIRIS-REx entry/descent/landing description (7.3 m triconic main canopy): https://ntrs.nasa.gov/api/citations/20240014280/downloads/OREX_FM_SciTech2025_v2.pdf

The global asteroid shapes retain their existing JAXA / NASA mesh geometry. Added surface boulders, albedo variation, local sampling terrain and crater geometry are procedural illustrations, not measured surface maps. The model explicitly separates historical mission milestones from these authored presentation details.

## Launch separation playback

The launch clock slows around hardware releases so the attached stack, opening gap and departing component can be inspected in one view. The Delta II shows four spent solid motors, the first stage and two fairing halves. Its chapter ends at parking-orbit insertion. JPL's preflight event table anchors the sequence. Relative drift, rotation and fairing opening angles are illustrative. H-IIA and Atlas V keep their individual release order and spacecraft dimensions. [JPL Stardust launch kit, boost phase](https://www.jpl.nasa.gov/news/press_kits/stardust.pdf#page=18) · [H-IIA and Atlas V launch chronology](https://github.com/erdwmads/erdwmads.github.io/blob/main/docs/earth-physics-sources.md)

## Stardust spacecraft and Wild 2 nucleus

**Spacecraft.** NASA credits Brian E. Kumanchik and Christian A. Lopez for the original Stardust model. The display keeps all 14,456 triangles, source transforms, material assignments, and five original WebP textures. The geometry file is 117,472 bytes and the textures total 233,208 bytes. Repackaging omits the alternate PNG copies. A unit of display length spans the solar arrays from tip to tip, corresponding to 4.8 m. The model has a fixed instrument configuration. The display lighting and spacecraft attitude are illustrative. [NASA model and credits](https://science.nasa.gov/3d-resources/stardust/) · [NASA/JPL dimensions, p. 4](https://www.jpl.nasa.gov/news/press_kits/Stardust-NExT-PressKit.pdf) · [NASA media usage](https://www.nasa.gov/nasa-brand-center/images-and-media/)

**Nucleus.** T. L. Farnham, T. Duxbury and J.-Y. Li (2005), *Shape Models of Comet Wild 2*, NASA Planetary Data System, SDU-C-NAVCAM-5-WILD2-SHAPE-MODEL-V2.1. During the flyby, NAVCAM could image about half the surface in sunlight. The 212,100-byte display mesh uses all 8,761 vertices and 17,518 plates from the Cartesian full-surface product. It preserves the PDS body-fixed origin and axes. The X, Y and Z extents of this mesh are 5.355, 4.275 and 2.742 km. The display scales its X extent to one unit. [PDS dataset description](https://pds.nasa.gov/ds-view/pds/viewProfile.jsp?dsid=SDU-C-NAVCAM-5-WILD2-SHAPE-MODEL-V2.1) · [Original table](https://pdssbn.astro.umd.edu/holdings/sdu-c-navcam-5-wild2-shape-model-v2.1/data/wild2_cart_full.tab) · [PDS field definitions](https://pdssbn.astro.umd.edu/holdings/sdu-c-navcam-5-wild2-shape-model-v2.1/data/wild2_cart_full.lbl)

| PDS plate flag | Plates | Display |
| --- | ---: | --- |
| 0 | 12,364 | Warm grey. Stereo-derived terrain on the observed surface. |
| 1 | 4,338 | Slate blue. Best-fitting ellipsoid on the unobserved surface. |
| 2 | 816 | Darker slate. Connecting triangles between the two surfaces. PDS assigns these faces no physical interpretation. |

The colours identify the provenance of the plates. The illumination is chosen to show relief. The distinct visible-only PDS product contains 12,514 plates and uses its own triangulation. [PDS visible-only file label](https://pdssbn.astro.umd.edu/holdings/sdu-c-navcam-5-wild2-shape-model-v2.1/data/wild2_cart_vis.lbl)

**Collection and return.** The mechanism close-up illustrates the capsule lid, shoulder and wrist. Stowage folds the wrist before the boom. The section shows one illustrative dust track in the comet-facing aerogel. Joint angles, the grain path and its expanded stopping time are illustrative. [PDS collector geometry](https://pds.nasa.gov/ds-view/pds/viewProfile.jsp?dsid=SDU-C-SRC-6-GEOMETRY-V1.0) · [Return trajectory, parachutes and recovery sources](stardust/RETURN-SOURCES.md)

**Rebuild.** Run `python scripts/build-stardust-models.py` from the website root (Python 3.10+). The script retrieves the two public inputs, checks their SHA-256 digests, and writes `public/assets/data/missions/stardust/`. Offline, supply `--craft Stardust.glb --shape wild2_cart_full.tab`. Run `node --test scripts/stardust-models.test.mjs` to decode the bundled spacecraft geometry and verify all source texture, position and per-class index bytes.

| Input | Bytes | SHA-256 |
| --- | ---: | --- |
| NASA Stardust.glb | 3,800,544 | `1293ce064d66ae0ae288a4278ec2801b22a1a8e4858fe881382c6b1451ab9741` |
| PDS wild2_cart_full.tab | 1,392,840 | `e3950d0afae8b0c1ede31f64197ec68c215d9814bb41c101158912edbaa61e80` |
