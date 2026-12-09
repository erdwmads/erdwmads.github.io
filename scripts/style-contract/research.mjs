// Style contract, research reading (WP3): the in-page scroll margin, the Analytical Pathway's chevron and print rules,
// the comparison table on phones (on Returned samples since 2026-12-08), the Home emblem and controls (inventory §4), as
// written in 03-base.css, components/{pathway,comparison}.css and pages/{research,home}.css. The contents bar, the
// Project scope, the Home keywords and the Home timeline left on 2026-12-08, and their rows with them.
import { rule, text } from "./matchers.mjs";

export const owner = "WP3";

const phone = "(max-width: 760px)";

export const contract = [
  {
    name: "headings reached from an in-page link clear the floating header: the root's scroll padding is the header and every target keeps a 1rem scroll margin (the contents bar's offset left with the bar on 2026-12-08)",
    has: [rule("html", "scroll-padding-top: var(--header-clearance)", { media: null }), rule(":where(main *)", "scroll-margin-top: 1rem")],
    lacks: [rule(":where(main *)", "scroll-margin-top: var(--research-guide-offset, 1rem)")]
  },
  {
    name: "the pathway detail opens with the old chevron in place of the plus: it turns down with a 2 px nudge in 180 ms and moves nothing else (E040)",
    has: [
      rule(".pathway-detail > summary::after", "content: \"\"", "width: 7px", "height: 7px", "border-right: 1.5px solid", "border-bottom: 1.5px solid", "transform: rotate(-45deg)", "transition: transform 180ms ease"),
      rule(".pathway-detail[open] > summary::after", "transform: translateY(-2px) rotate(45deg)")
    ]
  },
  {
    name: "a Research section heading's box reaches up over its kicker row to the section rule, so a link to a section (offset measured on the heading) lands the rule, number and kicker below the floating header",
    has: [rule(".ui-page-research .folio-section > h2", "margin-top: -3.25rem", "padding-top: 3.25rem")]
  },
  {
    name: "on phones the comparison table's empty corner cell stays in the table model (collapsed, never display: none), so each cell keeps its own column header",
    has: [rule(".comparison-table thead td", "padding-block: 0")],
    lacks: [rule(/comparison-table.*td:empty$/, "display: none"), rule(/comparison-table thead td$/, "display: none")]
  },
  {
    name: "on phones the comparison rows stack under the material heads and each cell names its material",
    has: [rule(".comparison-table thead", "display: block", { media: phone }), rule(".comparison-table .comparison-table__cell-label", "display: block", { media: phone })]
  },
  {
    name: "the polarisation emblem keeps a 44 px target and vertical page panning while it is dragged",
    has: [rule(".ui-page-home .affiliation-emblem", "width: 44px", "height: 44px", "touch-action: pan-y")]
  },
  {
    name: "the Home Research control's old arrow chip is a steel arrow glyph that nudges up and right on hover, the CV control's ID box small muted capitals; decorative to assistive technology, and not under forced colours (E053, 2026-11-26)",
    has: [
      rule(".ui-page-home .home-actions .button::after", "content: \"\\2192\" / \"\"", "color: var(--obs-edge-cool)", "transition: transform 200ms var(--ed-ease-out)", { media: "(forced-colors: none)" }),
      rule(".ui-page-home .home-actions .button.secondary::after", "content: \"ID\" / \"\"", "color: var(--obs-muted)", { media: "(forced-colors: none)" }),
      rule(".ui-page-home .home-actions .button:not(.secondary):hover::after", "transform: translate(3px, -3px)", { media: "(forced-colors: none)" })
    ],
    lacks: [rule(".ui-page-home .home-actions .button::after", "border"), rule(".ui-page-home .home-actions .button::after", "border-radius")]
  },
  {
    name: "print prints the pathway scope expanded",
    has: [
      rule(".pathway-detail > summary", "display: none", { media: "print" }),
      rule(".pathway-detail::details-content", "content-visibility: visible", { media: "print" })
    ]
  },
  {
    name: "the Home hero's shade pool is lighter than a masthead's (--obs-pool-shade-hero) and takes its geometry from the theme: hugging the words in Space, fading wide on the Light paper, always inside the sheet on the left (E020, E057; 2026-11-28)",
    has: [
      rule(".ui-page-home .home-title__main::after", "inset: var(--obs-hero-pool-inset)", "background: var(--obs-pool-shade-hero)", "mask-image: var(--obs-hero-pool-mask)", { media: null }),
      text("--obs-pool-shade-hero: rgba(14, 21, 35, .74)"),
      text("--obs-hero-pool-inset: -22px -44px -18px -48px")
    ]
  },
  {
    name: "the parts the owner's slimming took out (2026-12-08) leave no rules behind: the contents bar, the Project scope, the Home keywords and timeline, Current Focus's title disclosure and methods line, Continue exploring, the footer's question and the extra caveat lines on Returned samples and Origins",
    lacks: [
      rule(/research-guide/), rule(/research-scope/), rule(/research-record-/), rule(/home-keywords/), rule(/\.ui-page-home \.pill$/),
      rule(/home-timeline/), rule(/research-title-detail/), rule(/focus-methods/), rule(/continue-reading/), rule(/footer-question/),
      rule(/research-scale__boundary/), rule(/study-project-context/)
    ]
  }
];
