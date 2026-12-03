// The brand's drawn name (owner, 2026-12-03): "I. Mads Lieu" as a signature-style logotype, drawn for the site in one fast
// slanted hand: a sharp-peaked I and M, a long L with a loop below the line, a tick for the i's dot. It is a designed mark,
// not the owner's handwriting. Two drawings either side of the full stop, which stays the gold rhombic grain
// (.brand__grain): the initial, and the name. Coordinates are pen units: baseline y = 0, x-height 1 unit, y down as in
// SVG; both drawings rise to the same top so their baselines align on the text's. SiteHeader.astro renders each as an
// SVG whose box runs from its left to its right edge and from the top to the baseline (ink below the line, the L's
// loop, overflows), sized in em of the name so the 23 px and 20 px headers carry the same mark; public/assets/js/
// brand-mark.js writes the strokes in this order on the entrance. Each path is one pen movement.
export const brandSignature = {
  // Stroke width, pen units (1.5 px in the 23 px header).
  pen: 0.143,
  // Em of the name per pen unit (x-height 10.5 px at 23 px).
  em: 0.4565,
  // The ink's top above the baseline, pen units.
  top: 3.72,
  // The I: its cap comes in from the left and turns down at a sharp peak, like the M's; a foot tick.
  initial: {
    left: -1.309,
    right: -0.671,
    strokes: [
      "M0.27 -3.32 C0.3 -3.33 0.41 -3.38 0.47 -3.4 C0.52 -3.42 0.58 -3.43 0.61 -3.44 C0.48 -3.17 0.1 -2.39 -0.16 -1.85 C-0.42 -1.3 -0.8 -0.49 -0.95 -0.18 C-1.09 0.13 -1.02 -0.03 -1.03 0",
      "M-1.22 0.04 L-0.8 -0.08"
    ]
  },
  // "Mads" in one stroke, "Lieu" in one stroke, the i's dot.
  name: {
    left: -0.36,
    right: 5.521,
    strokes: [
      "M-0.26 0.05 C-0.1 -0.21 0.33 -0.92 0.67 -1.5 C1.01 -2.08 1.61 -3.08 1.8 -3.4 C1.68 -3.1 1.32 -2.17 1.09 -1.6 C0.87 -1.03 0.56 -0.27 0.45 0 C0.59 -0.23 0.98 -0.92 1.27 -1.4 C1.56 -1.87 2.02 -2.61 2.17 -2.85 C2.06 -2.59 1.73 -1.77 1.53 -1.3 C1.33 -0.82 1.07 -0.22 0.98 0 L1.9 -1 C1.86 -0.99 1.77 -1.01 1.68 -0.92 C1.59 -0.83 1.43 -0.6 1.35 -0.45 C1.27 -0.3 1.19 -0.07 1.19 -0.02 C1.2 0.04 1.29 -0.02 1.38 -0.12 C1.47 -0.22 1.62 -0.45 1.71 -0.6 C1.81 -0.75 1.91 -0.93 1.95 -1 C1.89 -0.89 1.72 -0.52 1.64 -0.35 C1.57 -0.18 1.53 -0.06 1.51 0 L2.44 -1 C2.41 -0.99 2.31 -1.01 2.22 -0.92 C2.13 -0.83 1.98 -0.6 1.9 -0.45 C1.81 -0.3 1.73 -0.07 1.73 -0.02 C1.74 0.04 1.83 -0.02 1.92 -0.12 C2.01 -0.22 2.08 -0.3 2.26 -0.6 C2.43 -0.9 2.75 -1.48 2.98 -1.9 C3.2 -2.32 3.51 -2.9 3.62 -3.1 C3.52 -2.93 3.21 -2.45 3.02 -2.1 C2.83 -1.75 2.62 -1.31 2.47 -1 C2.32 -0.69 2.19 -0.42 2.11 -0.25 C2.03 -0.08 2.03 -0.04 2.02 0 L2.83 -1.08 C2.82 -1 2.79 -0.75 2.75 -0.6 C2.7 -0.45 2.63 -0.3 2.56 -0.2 C2.5 -0.1 2.42 -0.03 2.37 0 C2.32 0.03 2.28 0.01 2.26 -0.02 C2.24 -0.05 2.27 -0.17 2.28 -0.2",
      "M4.26 -2.1 C4.35 -2.21 4.59 -2.5 4.77 -2.75 C4.94 -3 5.22 -3.47 5.31 -3.62 C5.23 -3.51 4.97 -3.22 4.79 -2.95 C4.61 -2.68 4.43 -2.36 4.22 -2 C4.01 -1.64 3.71 -1.11 3.53 -0.8 C3.36 -0.49 3.25 -0.29 3.16 -0.15 C3.08 -0.01 3.08 -0.04 3.02 0.05 C2.96 0.14 2.87 0.31 2.8 0.38 C2.74 0.46 2.66 0.48 2.63 0.5 C2.65 0.45 2.67 0.29 2.73 0.2 C2.79 0.11 2.9 0.01 2.99 -0.02 C3.08 -0.05 3.17 0.01 3.26 0 C3.35 0 3.42 0.01 3.51 -0.05 C3.59 -0.11 3.66 -0.19 3.76 -0.35 C3.86 -0.51 4.06 -0.89 4.12 -1 C4.05 -0.86 3.8 -0.32 3.73 -0.15 C3.67 0.02 3.7 0.03 3.74 0 C3.78 -0.03 3.85 -0.22 3.97 -0.35 C4.09 -0.48 4.36 -0.68 4.46 -0.8 C4.56 -0.92 4.58 -1.04 4.56 -1.05 C4.54 -1.06 4.42 -0.99 4.34 -0.88 C4.25 -0.77 4.11 -0.53 4.04 -0.38 C3.97 -0.23 3.92 -0.05 3.92 0 C3.93 0.06 4 0.01 4.07 -0.05 C4.13 -0.11 4.22 -0.19 4.32 -0.35 C4.43 -0.51 4.62 -0.89 4.68 -1 C4.62 -0.87 4.37 -0.37 4.31 -0.2 C4.25 -0.03 4.26 0.03 4.3 0 C4.35 -0.02 4.48 -0.18 4.59 -0.35 C4.7 -0.52 4.91 -0.89 4.97 -1 C4.91 -0.87 4.67 -0.37 4.61 -0.2 C4.54 -0.03 4.54 -0.02 4.58 0 C4.62 0.02 4.73 -0.04 4.83 -0.1 C4.94 -0.16 5.11 -0.28 5.2 -0.36 C5.29 -0.45 5.35 -0.52 5.38 -0.58 C5.41 -0.64 5.41 -0.71 5.4 -0.71 C5.39 -0.71 5.31 -0.62 5.3 -0.58 C5.28 -0.55 5.3 -0.5 5.3 -0.49",
      "M4.06 -1.36 L4.31 -1.56"
    ]
  }
} as const;
