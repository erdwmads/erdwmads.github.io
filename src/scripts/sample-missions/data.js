// Historical dates and source event anchors; Earth-flight paths and attitude are explanatory.
// The asteroid missions end at sample return. Stardust returns comet dust collected during the Wild 2 encounter.
export const missions = {
  "hayabusa2": {
    "id": "hayabusa2",
    "title": "Hayabusa2",
    "agency": "JAXA",
    "target": "Ryugu",
    "targetId": "ryugu",
    "years": "2014–2020",
    "stages": [
      {
        "id": "launch",
        "kind": "launch",
        "label": "Launch",
        "date": "3 Dec 2014",
        "title": "Leaving Earth",
        "description": "An H-IIA rocket carries Hayabusa2 from Tanegashima toward a small, carbon-rich asteroid.",
        "detail": "The upper stage coasts in an initial Earth parking orbit, then restarts for escape. Event timing follows JAXA's postflight quick review; the displayed flight path is illustrative.",
        "source": "https://global.jaxa.jp/press/2014/12/20141203_h2af26.html",
        "sourceLabel": "JAXA · Postflight launch sequence"
      },
      {
        "id": "solar-cruise",
        "kind": "cruise",
        "label": "Solar cruise",
        "date": "2014–2015",
        "title": "A year around the Sun",
        "description": "Hayabusa2 follows a heliocentric orbit for about a year before returning to Earth for a gravity assist.",
        "detail": "The brief Earth parking coast belongs to launch. This later year-long journey circles the Sun while Earth also moves; the next chapter follows the close Earth flyby.",
        "sourceLabel": "Solar cruise and Earth swing-by",
        "source": "https://global.jaxa.jp/projects/sas/hayabusa2/orbit.html"
      },
      {
        "id": "flyby",
        "kind": "flyby",
        "label": "Earth flyby",
        "date": "3 Dec 2015",
        "title": "A lift from Earth",
        "description": "After about one year orbiting the Sun, Hayabusa2 returns to Earth for a gravity assist toward Ryugu.",
        "detail": "Earth-centered navigation vectors show approach, one close passage, and departure. Distances and model sizes share one physical scale. The position marker follows the route; spacecraft attitude is illustrative.",
        "source": "https://www.hayabusa2.jaxa.jp/topics/20151214_02_e/",
        "sourceLabel": "JAXA · Earth swing-by"
      },
      {
        "id": "outbound",
        "kind": "outbound",
        "label": "Asteroid transfer",
        "date": "2015–2018",
        "title": "Onward to Ryugu",
        "description": "After the Earth gravity assist, Hayabusa2 continues toward Ryugu on a changed heliocentric trajectory.",
        "detail": "The path interpolates heliocentric navigation vectors toward rendezvous. Body sizes and spacecraft attitude are illustrative.",
        "source": "https://www.hayabusa2.jaxa.jp/topics/20151214_02_e/",
        "sourceLabel": "JAXA · Earth swing-by"
      },
      {
        "id": "rendezvous",
        "kind": "rendezvous",
        "label": "Rendezvous",
        "date": "27 Jun 2018",
        "title": "Meeting Ryugu",
        "description": "Hayabusa2 arrives at Ryugu and begins close observations of its boulders, shape, and surface.",
        "detail": "The final approach reaches a home position about 20 km from the centre of Ryugu. The 6 m spacecraft is tiny beside the roughly 900 m asteroid. Camera close-ups preserve these dimensions.",
        "source": "https://www.isas.jaxa.jp/en/missions/spacecraft/current/hayabusa2.html",
        "sourceLabel": "JAXA · Mission overview"
      },
      {
        "id": "touchdown-1",
        "kind": "sample",
        "label": "First touchdown",
        "date": "22 Feb 2019 JST",
        "title": "A first touch",
        "description": "The sampler horn touches Ryugu. A small tantalum projectile strikes the surface, sending fragments up the horn before the spacecraft ascends.",
        "detail": "The first touchdown occurred on 21 February in UTC.",
        "source": "https://www.hayabusa2.jaxa.jp/en/topics/20190214e_Experiment/",
        "sourceLabel": "JAXA · Sampling mechanism",
        "additionalSource": "https://www.hayabusa2.jaxa.jp/en/galleries/movie/pages/td1-l08e1_cam-h_movie_190222_speedx5.html",
        "additionalSourceLabel": "JAXA · First touchdown, onboard CAM-H footage"
      },
      {
        "id": "impact",
        "kind": "impact",
        "label": "Artificial crater",
        "date": "5 Apr 2019",
        "title": "Reaching beneath the surface",
        "description": "A separate Small Carry-on Impactor fires a copper projectile into Ryugu while Hayabusa2 shelters away from the impact site.",
        "detail": "The SCI shapes a roughly 13 cm hollow copper projectile travelling near 2 km/s. Its final flight and excavation are slowed here to make them visible; the model does not brake before impact. DCAM3 recorded the ejecta. The crater measured 14.5 m across at the original surface and 17.6 m across its raised rim.",
        "source": "https://www.hayabusa2.jaxa.jp/en/topics/20200320_science/",
        "sourceLabel": "JAXA · SCI experiment"
      },
      {
        "id": "touchdown-2",
        "kind": "sample",
        "label": "Second touchdown",
        "date": "11 Jul 2019 JST",
        "title": "A second collection",
        "description": "Hayabusa2 touches down near the artificial crater, collecting material from an area reached by the impact ejecta.",
        "detail": "The second contact point was about 22 m from the crater centre. Impact ejecta reached this area. The original depth of individual returned grains is uncertain.",
        "source": "https://www.hayabusa2.jaxa.jp/en/topics/20190711e_PPTD_ImageBulletin/",
        "sourceLabel": "JAXA · Second touchdown",
        "additionalSource": "https://aas.org/sites/default/files/2020-10/Masahiko_Arakawa_DPS52.pdf",
        "additionalSourceLabel": "Arakawa · Distance from the impact site (PDF)"
      },
      {
        "id": "departure",
        "kind": "depart",
        "label": "Departure",
        "date": "13 Nov 2019",
        "title": "Turning toward home",
        "description": "With both collections aboard, Hayabusa2 leaves Ryugu for the return journey to Earth.",
        "detail": "Departure begins from the vicinity of the 20 km home position. This continuous HPNAV prediction starts at 01:00 UTC, after a source-solution boundary. The moving marker follows the source trajectory; target-pointing attitude is illustrative.",
        "source": "https://www.isas.jaxa.jp/en/missions/spacecraft/current/hayabusa2.html",
        "sourceLabel": "JAXA · Mission overview"
      },
      {
        "id": "capsule-release",
        "kind": "return",
        "label": "Capsule separation",
        "date": "5 Dec 2020 JST",
        "title": "Two paths at Earth",
        "description": "Hayabusa2 releases its sample capsule toward Earth, then changes course to continue into space.",
        "detail": "The capsule is released about 220,000 km above Earth. About an hour later, Hayabusa2 begins its divert maneuver. This chapter follows the continuing approach; the next follows the capsule through atmospheric entry and landing.",
        "source": "https://www.hayabusa2.jaxa.jp/en/news/schedule/",
        "sourceLabel": "JAXA · Completed return schedule"
      },
      {
        "id": "recovery",
        "kind": "landing",
        "label": "Entry & landing",
        "date": "6 Dec 2020 · Australia",
        "title": "Ryugu reaches Earth",
        "afterLanding": {
          "text": "A helicopter crew later located the capsule and its parachute. The ground team then collected the capsule.",
          "source": "https://www.hayabusa2.jaxa.jp/en/enjoy/material/press/Hayabusa2_Press_20201206_ver3_en2.pdf",
          "label": "JAXA recovery timeline"
        },
        "description": "The capsule enters the atmosphere and lands by parachute in the Woomera Prohibited Area, South Australia.",
        "detail": "The 40 cm capsule enters near 120 km altitude at about 12 km/s. Both heat shields separate before parachute descent near 10 km. Landing was 6 December locally and in JST, but 5 December in UTC; the locator marks the recovery region.",
        "source": "https://global.jaxa.jp/press/2020/12/20201206-1_e.html",
        "sourceLabel": "JAXA · Capsule recovery"
      }
    ],
    "sources": [
      {
        "label": "H-IIA F26 postflight launch sequence",
        "href": "https://global.jaxa.jp/press/2014/12/20141203_h2af26.html"
      },
      {
        "label": "Solar cruise and Earth swing-by",
        "href": "https://global.jaxa.jp/projects/sas/hayabusa2/orbit.html"
      },
      {
        "label": "JAXA mission chronology",
        "href": "https://www.isas.jaxa.jp/en/missions/spacecraft/current/hayabusa2.html"
      },
      {
        "label": "Earth flyby",
        "href": "https://www.hayabusa2.jaxa.jp/topics/20151214_02_e/"
      },
      {
        "label": "Sampler horn and projectile",
        "href": "https://www.hayabusa2.jaxa.jp/en/topics/20190214e_Experiment/"
      },
      {
        "label": "SCI impact experiment",
        "href": "https://www.hayabusa2.jaxa.jp/en/topics/20200320_science/"
      },
      {
        "label": "Second touchdown",
        "href": "https://www.hayabusa2.jaxa.jp/en/topics/20190711e_PPTD_ImageBulletin/"
      },
      {
        "label": "Capsule separation",
        "href": "https://www.hayabusa2.jaxa.jp/en/topics/20201209_project/"
      },
      {
        "label": "Completed capsule release, divert and landing schedule",
        "href": "https://www.hayabusa2.jaxa.jp/en/news/schedule/"
      },
      {
        "label": "Atmospheric entry, heat shields and parachute recovery",
        "href": "https://www.hayabusa2.jaxa.jp/en/topics/20201204_ts3/"
      },
      {
        "label": "Recovered capsule and cruciform parachute construction (PDF)",
        "href": "https://www.isas.jaxa.jp/topics/files/HY2-CPSL-TENJI_2022.pdf"
      },
      {
        "label": "Woomera recovery",
        "href": "https://global.jaxa.jp/press/2020/12/20201206-1_e.html"
      }
    ]
  },
  "osiris-rex": {
    "id": "osiris-rex",
    "title": "OSIRIS-REx",
    "agency": "NASA",
    "target": "Bennu",
    "targetId": "bennu",
    "years": "2016–2023",
    "stages": [
      {
        "id": "launch",
        "kind": "launch",
        "label": "Launch",
        "date": "8 Sep 2016",
        "title": "Setting out for Bennu",
        "description": "An Atlas V launches OSIRIS-REx from Cape Canaveral on a mission to bring asteroid material back to Earth.",
        "detail": "Centaur coasts in an initial Earth parking orbit, then restarts for escape. This animation uses NASA's nominal launch timeline; the displayed flight path and solar-array deployment are illustrative.",
        "source": "https://www.nasa.gov/wp-content/uploads/2016/06/osiris-rex_press_kit_0.pdf#page=5",
        "sourceLabel": "NASA · Nominal launch timeline (PDF)"
      },
      {
        "id": "solar-cruise",
        "kind": "cruise",
        "label": "Solar cruise",
        "date": "2016–2017",
        "title": "A year around the Sun",
        "description": "OSIRIS-REx follows a heliocentric orbit for about a year before returning to Earth for a gravity assist.",
        "detail": "The brief Earth parking coast belongs to launch. This later year-long journey circles the Sun while Earth also moves; the next chapter follows the close Earth flyby.",
        "sourceLabel": "Solar cruise and Earth gravity assist",
        "source": "https://svs.gsfc.nasa.gov/vis/a010000/a011800/a011825/OSIRIS-REx_Mission_Design_Transcript.html"
      },
      {
        "id": "flyby",
        "kind": "flyby",
        "label": "Earth flyby",
        "date": "22 Sep 2017",
        "title": "Aligning the journey",
        "description": "After about one year orbiting the Sun, OSIRIS-REx returns to Earth for a gravity assist that tilts its path toward Bennu's orbital plane.",
        "detail": "Earth-centered navigation vectors show approach, one close passage, and departure. Distances and model sizes share one physical scale. The position marker follows the route; spacecraft attitude is illustrative.",
        "source": "https://science.nasa.gov/mission/osiris-rex/in-depth/",
        "sourceLabel": "NASA · Mission overview"
      },
      {
        "id": "outbound",
        "kind": "outbound",
        "label": "Asteroid transfer",
        "date": "2017–2018",
        "title": "Onward to Bennu",
        "description": "After the Earth gravity assist, OSIRIS-REx continues toward Bennu on a changed heliocentric trajectory.",
        "detail": "The path interpolates heliocentric navigation vectors toward rendezvous. Body sizes and spacecraft attitude are illustrative.",
        "source": "https://science.nasa.gov/mission/osiris-rex/in-depth/",
        "sourceLabel": "NASA · Mission overview"
      },
      {
        "id": "rendezvous",
        "kind": "rendezvous",
        "label": "Rendezvous",
        "date": "3 Dec 2018",
        "title": "Mapping a rocky world",
        "description": "OSIRIS-REx arrives at Bennu and surveys its rugged surface to find a suitable sampling site.",
        "detail": "Arrival begins preliminary survey operations about 19 km from Bennu. The roughly 500 m asteroid is about 80 times wider than the 6.2 m spacecraft. Arrival is not the later orbit insertion.",
        "source": "https://science.nasa.gov/mission/osiris-rex/in-depth/",
        "sourceLabel": "NASA · Mission overview"
      },
      {
        "id": "tag",
        "kind": "sample",
        "label": "Touch and go",
        "date": "20 Oct 2020",
        "title": "Six seconds at Bennu",
        "description": "The TAGSAM head contacts Bennu. A burst of nitrogen drives loose material into the collector, then thrusters begin the back-away maneuver.",
        "detail": "The sampling head sinks into the loose surface before the spacecraft retreats.",
        "source": "https://svs.gsfc.nasa.gov/20360/",
        "sourceLabel": "NASA · TAG sequence"
      },
      {
        "id": "stowage",
        "kind": "stow",
        "label": "Sample stowage",
        "date": "28 Oct 2020",
        "title": "Securing the collection",
        "description": "The robotic arm places the collector head inside the return capsule. The head detaches from the arm, and the capsule closes.",
        "detail": "Stowage protects the collected material for the journey home.",
        "source": "https://www.nasa.gov/news-release/nasas-osiris-rex-successfully-stows-sample-of-asteroid-bennu/",
        "sourceLabel": "NASA · Sample stowage"
      },
      {
        "id": "departure",
        "kind": "depart",
        "label": "Departure",
        "date": "10 May 2021",
        "title": "Setting course for Earth",
        "description": "OSIRIS-REx begins its return journey with Bennu's rocks and dust secured aboard.",
        "detail": "At the departure maneuver, OSIRIS-REx was already about 359.5 km from Bennu. This mission prediction shows the changing range over six hours, with the spacecraft and asteroid at their physical relative sizes.",
        "source": "https://science.nasa.gov/mission/osiris-rex/in-depth/",
        "sourceLabel": "NASA · Mission overview"
      },
      {
        "id": "capsule-release",
        "kind": "return",
        "label": "Capsule separation",
        "date": "24 Sep 2023",
        "title": "Releasing the return capsule",
        "description": "OSIRIS-REx releases the capsule toward Earth. About twenty minutes later, the spacecraft fires its engines to divert past the planet.",
        "detail": "The capsule is released about 102,000 km above Earth, roughly four hours before entry. It continues toward the atmosphere while the spacecraft diverts past Earth. The next chapter follows only the capsule through entry, parachute descent and landing.",
        "source": "https://science.nasa.gov/blogs/osiris-rex/2023/09/24/osiris-rex-spacecraft-departs-for-new-mission/",
        "sourceLabel": "NASA · Earth departure"
      },
      {
        "id": "recovery",
        "kind": "landing",
        "label": "Entry & landing",
        "date": "24 Sep 2023 · Utah",
        "title": "Bennu reaches Earth",
        "description": "The capsule crosses the atmosphere and lands under its main parachute at the Utah Test and Training Range. Teams recover the sample for laboratory study.",
        "detail": "From entry interface (T+0), the drogue mortar fired at +330.358 s. The drogue immediately detached, the main parachute deployed at +332.228 s, and touchdown followed at +615.1 s (about 14:52 UTC).",
        "source": "https://science.nasa.gov/mission/osiris-rex/osiris-rex-faq/",
        "sourceLabel": "NASA · Sample return",
        "additionalSource": "https://ntrs.nasa.gov/api/citations/20240014280/downloads/OREX_FM_SciTech2025_v2.pdf",
        "additionalSourceLabel": "NASA · Observed entry timeline, Table 4 (PDF)"
      }
    ],
    "sources": [
      {
        "label": "Solar cruise and Earth gravity assist",
        "href": "https://svs.gsfc.nasa.gov/vis/a010000/a011800/a011825/OSIRIS-REx_Mission_Design_Transcript.html"
      },
      {
        "label": "NASA mission chronology",
        "href": "https://science.nasa.gov/mission/osiris-rex/in-depth/"
      },
      {
        "label": "Atlas V nominal launch timeline and spacecraft dimensions (PDF)",
        "href": "https://www.nasa.gov/wp-content/uploads/2016/06/osiris-rex_press_kit_0.pdf#page=5"
      },
      {
        "label": "TAGSAM contact and retreat",
        "href": "https://svs.gsfc.nasa.gov/20360/"
      },
      {
        "label": "Collector head stowage",
        "href": "https://www.nasa.gov/news-release/nasas-osiris-rex-successfully-stows-sample-of-asteroid-bennu/"
      },
      {
        "label": "Spacecraft departure",
        "href": "https://science.nasa.gov/blogs/osiris-rex/2023/09/24/osiris-rex-spacecraft-departs-for-new-mission/"
      },
      {
        "label": "Utah sample return",
        "href": "https://science.nasa.gov/mission/osiris-rex/osiris-rex-faq/"
      },
      {
        "label": "Postflight parachute deployment investigation",
        "href": "https://science.nasa.gov/blogs/osiris-rex/2023/12/05/nasa-finds-likely-cause-of-osiris-rex-parachute-deployment-sequence/"
      },
      {
        "label": "Entry, descent and landing; triconic main parachute (PDF)",
        "href": "https://ntrs.nasa.gov/api/citations/20240014280/downloads/OREX_FM_SciTech2025_v2.pdf"
      }
    ]
  },
  "stardust": {
    "id": "stardust",
    "title": "Stardust",
    "agency": "NASA",
    "target": "Wild 2",
    "years": "1999–2006",
    "stages": [
      {
        "id": "launch",
        "kind": "launch",
        "label": "Launch",
        "date": "7 Feb 1999",
        "title": "Leaving Cape Canaveral",
        "purpose": "Follow the Delta II from liftoff into its parking orbit.",
        "description": "A Delta II lifts Stardust from Launch Complex 17A at Cape Canaveral. The spacecraft carries an aerogel collector for its flight through comet Wild 2.",
        "detail": "Liftoff was at 21:04:15 UTC. The illustrated ascent ends at the first shutdown of the second-stage engine. From a parking orbit about 185 km above Earth, the rocket later sent Stardust into its first orbit around the Sun.",
        "source": "https://science.nasa.gov/mission/stardust/",
        "sourceLabel": "NASA · Launch record",
        "additionalSource": "https://www.jpl.nasa.gov/news/press_kits/stardust.pdf#page=16",
        "additionalSourceLabel": "JPL · Planned Delta II ascent (PDF)"
      },
      {
        "id": "earth-gravity-assist",
        "kind": "flyby",
        "label": "Earth gravity assist",
        "date": "15 Jan 2001",
        "title": "Earth turns the flight path",
        "description": "Nearly two years after launch, Stardust passes 6,008 km above Earth. Earth’s gravity turns its path and sends it into a larger orbit around the Sun, within reach of Wild 2.",
        "detail": "JPL reported 6,008 km as the altitude at closest approach. Its advance estimate put Stardust’s speed near 10 km/s relative to Earth. The distance shown in the model is measured from Earth’s centre.",
        "source": "https://www.jpl.nasa.gov/news/press_kits/stardust-return.pdf#page=7",
        "sourceLabel": "JPL · Flyby altitude (PDF)",
        "additionalSource": "https://www.jpl.nasa.gov/news/stardust-prepares-to-pick-up-speed-from-earths-gravity-assist/",
        "additionalSourceLabel": "JPL · Pre-encounter speed estimate"
      },
      {
        "id": "collector-open",
        "kind": "collector",
        "label": "Deploy collector",
        "date": "24 Dec 2003",
        "title": "Opening the comet collector",
        "purpose": "Watch the clamshell open and the aerogel grid swing into the dust stream.",
        "description": "Before the encounter, Stardust opens its return capsule and extends an aluminium grid carrying silica aerogel. The comet-facing side is exposed as the spacecraft enters the coma.",
        "detail": "NASA records deployment on 24 December. This close-up isolates the mechanism. Its hinge angles, tile layout and movement durations are illustrative.",
        "source": "https://science.nasa.gov/mission/stardust/",
        "sourceLabel": "NASA · Collector deployment",
        "additionalSource": "https://pds.nasa.gov/ds-view/pds/viewContext.jsp?identifier=urn:nasa:pds:context:instrument:sdu.src&version=1.1",
        "additionalSourceLabel": "NASA PDS · Sample return capsule"
      },
      {
        "id": "wild-2-flyby",
        "kind": "comet-flyby",
        "label": "Wild 2 flyby",
        "date": "2 Jan 2004",
        "title": "Through the dust of Wild 2",
        "purpose": "Follow the spacecraft past the nucleus with its dust collector open.",
        "description": "Stardust crosses the coma, the cloud of gas and dust around comet 81P/Wild 2. Grains released from the nucleus strike the collector’s aerogel as the spacecraft flies past.",
        "detail": "At closest approach Stardust passed about 237 km from the nucleus at a relative speed of 6.1 km/s. The collector was already open on approach. Both the spacecraft and the comet continued around the Sun.",
        "source": "https://naif.jpl.nasa.gov/pub/naif/pds/data/sdu-c-spice-6-v1.0/sdsp_1000/catalog/mission.cat",
        "sourceLabel": "NASA PDS · Wild 2 encounter record",
        "additionalSource": "https://issfd.org/ISSFD_2004/papers/P1100.pdf",
        "additionalSourceLabel": "JPL navigation team · Flight reconstruction (PDF)"
      },
      {
        "id": "collector-seal",
        "kind": "collector",
        "label": "Seal the samples",
        "date": "After the 2 Jan 2004 encounter",
        "title": "Folding the dust into the vault",
        "purpose": "Follow the collector back inside the sample return capsule.",
        "description": "Several hours after closest approach, Stardust retracts the collector. The grid folds into the vault before the cover closes over the captured comet dust.",
        "detail": "The wrist folds the grid against the boom. The shoulder lowers both into the canister before the cover closes. NASA places retraction about six hours after the flyby. The PDS instrument record gives about five. Joint angles and movement durations are illustrative.",
        "source": "https://science.nasa.gov/mission/stardust/",
        "sourceLabel": "NASA · Retraction and sealing",
        "additionalSource": "https://pds.nasa.gov/ds-view/pds/viewProfile.jsp?dsid=SDU-C-SRC-6-GEOMETRY-V1.0",
        "additionalSourceLabel": "NASA PDS · Collector geometry and joint order"
      },
      {
        "id": "capsule-release",
        "kind": "return",
        "label": "Capsule separation",
        "date": "15 Jan 2006 UTC",
        "title": "One sample, two paths",
        "purpose": "Follow the capsule towards Earth as the spacecraft turns away.",
        "description": "Stardust releases its sealed capsule. The capsule continues towards the atmosphere while the carrier diverts, flies past Earth and remains in solar orbit.",
        "detail": "The carrier path comes from reconstructed navigation. The capsule coast follows the archived nominal trajectory. Their positions immediately after release are illustrated.",
        "source": "https://naif.jpl.nasa.gov/pub/naif/pds/data/sdu-c-spice-6-v1.0/sdsp_1000/catalog/mission.cat",
        "sourceLabel": "NASA PDS · Return events",
        "additionalSource": "/assets/data/missions/stardust/RETURN-SOURCES.md",
        "additionalSourceLabel": "Return trajectory sources"
      },
      {
        "id": "recovery",
        "kind": "landing",
        "label": "Utah recovery",
        "date": "15 Jan 2006 UTC",
        "title": "The capsule reaches Utah",
        "afterLanding": {
          "text": "Search crews located the capsule by its beacon 44 minutes after touchdown.",
          "source": "https://science.nasa.gov/mission/stardust/",
          "label": "NASA mission record"
        },
        "purpose": "Follow entry, the two parachutes and recovery on the ground.",
        "description": "The capsule enters the atmosphere, descends under its drogue and then its main parachute, and lands at the Utah Test and Training Range. The flight clock stops at touchdown.",
        "detail": "The postflight reconstruction places entry at 09:56:42.3 UTC, drogue deployment at 09:59:00.2 and main deployment at 10:04:31.5. NASA reports touchdown around 10:10 UTC. The ground view is illustrative.",
        "source": "https://ntrs.nasa.gov/api/citations/20080008567/downloads/20080008567.pdf",
        "sourceLabel": "NASA · Postflight entry reconstruction",
        "additionalSource": "https://science.nasa.gov/mission/stardust/",
        "additionalSourceLabel": "NASA · Utah recovery"
      }
    ],
    "sources": [
      {
        "label": "NASA mission chronology and launch record",
        "href": "https://science.nasa.gov/mission/stardust/"
      },
      {
        "label": "JPL Delta II ascent profile and parking orbit (PDF)",
        "href": "https://www.jpl.nasa.gov/news/press_kits/stardust.pdf#page=16"
      },
      {
        "label": "JPL mission history, flyby altitude and aerogel collector (PDF)",
        "href": "https://www.jpl.nasa.gov/news/press_kits/stardust-return.pdf#page=7"
      },
      {
        "label": "JPL pre-encounter Earth flyby speed estimate",
        "href": "https://www.jpl.nasa.gov/news/stardust-prepares-to-pick-up-speed-from-earths-gravity-assist/"
      },
      {
        "label": "Wild 2 encounter distance, speed and optical navigation (PDF)",
        "href": "https://issfd.org/ISSFD_2004/papers/P1100.pdf"
      },
      {
        "label": "NASA PDS mission and encounter record",
        "href": "https://naif.jpl.nasa.gov/pub/naif/pds/data/sdu-c-spice-6-v1.0/sdsp_1000/catalog/mission.cat"
      },
      {
        "label": "NASA PDS Wild 2 nucleus shape models",
        "href": "https://pdssbn.astro.umd.edu/holdings/sdu-c-navcam-5-wild2-shape-model-v2.1/data/"
      },
      {
        "label": "NASA PDS archived Stardust flight geometry",
        "href": "https://naif.jpl.nasa.gov/pub/naif/pds/data/sdu-c-spice-6-v1.0/sdsp_1000/"
      }
    ]
  }
};
