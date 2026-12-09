// Style contract, overlays (WP6). The protected archive's rows (the Mission Log viewer, the phone figures, the sealed
// panel, the Mission Index ledger, the entry body and the graduation page) left with the Research Log on 2026-12-04,
// and the research atlas dialog's (components/atlas.css) when the atlas left Research on 2026-12-08. Its tokens
// (--obs-atlas-shadow, --obs-atlas-scrim, --obs-atlas-grid) stay in 00-tokens.css as the record of E031.
import { rule } from "./matchers.mjs";

export const owner = "WP6";

export const contract = [
  {
    name: "the research atlas stays retired (2026-12-08): no rule styles its dialog, its steps or its open state",
    lacks: [rule(/\.evidence-atlas\b/), rule(/\.atlas-[a-z]/), rule(/mineral-atlas-open/)]
  }
];
