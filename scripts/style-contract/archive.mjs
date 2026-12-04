// Style contract, overlays (WP6): the non-visual mechanics of the research atlas dialog (inventory §4, spec §4.11), as
// written in components/atlas.css. The protected archive's rows (the Mission Log viewer, the phone figures, the sealed
// panel, the Mission Index ledger, the entry body and the graduation page) left with the Research Log on 2026-12-04.
import { rule } from "./matchers.mjs";

export const owner = "WP6";

export const contract = [
  {
    name: "the atlas dialog lays out only while open",
    has: [rule(".evidence-atlas[open]", "display: grid")],
    lacks: [rule(".evidence-atlas", "display: grid")]
  },
  {
    name: "the atlas opens on the old deep shadow and dark scrim; its public steps keep no grid and the chosen step is lit steel (E031)",
    has: [
      rule(".evidence-atlas", "box-shadow: var(--obs-atlas-shadow)"),
      rule(".evidence-atlas::backdrop", "background: var(--obs-atlas-scrim)"),
      rule(".atlas-public .atlas-map", "background: none"),
      rule(".atlas-step[aria-selected=\"true\"]", "background: color-mix(in srgb, var(--obs-edge-cool) 7%, transparent)")
    ]
  },
  {
    name: "the atlas close button keeps its glass face over the map: a 44 px target with 2 px corners, no capsule (2026-11-26)",
    has: [rule(".atlas-close", "width: 44px", "height: 44px", "border-radius: var(--radius-record)")]
  }
];
