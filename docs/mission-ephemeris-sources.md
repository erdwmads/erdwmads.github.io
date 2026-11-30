# Mission ephemeris source record

## Stardust

`public/assets/data/missions/stardust/tracks.json` contains two windows from the archived Stardust spacecraft navigation kernels. Both use spacecraft ID −29, J2000 equatorial axes, geometric states in km and km/s, and UTC labels. The generator converts UTC to ephemeris time with `naif0012.tls`. Each window uses one spacecraft solution throughout. [NASA PDS Stardust SPICE archive](https://pds.nasa.gov/ds-view/pds/viewDataset.jsp?dsid=SDU-C-SPICE-6-V1.0) · [NAIF kernel descriptions and priority](https://naif.jpl.nasa.gov/pub/naif/pds/data/sdu-c-spice-6-v1.0/sdsp_1000/data/spk/spkinfo.txt).

| Body and UTC interval | Source and cadence | Reconstructed closest approach |
| --- | --- | --- |
| Earth (399), 15 January 2001, 08:14:28–14:14:28 | Stardust Navigation OD s01025 in `sdu_l_2001.bsp`, 60 seconds | 11:14:28.350 UTC, 12,376.747 km from Earth's center, 10.3157 km/s |
| 81P/Wild 2 (1000107), 2 January 2004, 19:15:32–19:27:32 | Optical Navigation flyby reconstruction in `sdu_w2_opnav.bsp`, 2 seconds | 19:21:31.993 UTC, 236.490 km from the nucleus center, 6.1173 km/s |

The Earth encounter remains within orbit solution s01025, identified by the embedded kernel comments. The Earth state relative to the Sun comes from the same kernel's DE405 planetary solution. At each epoch, adding Earth's heliocentric velocity to Stardust's geocentric velocity reproduces the direct heliocentric SPICE state. The spacecraft's heliocentric speed changes from 35.8166 to 37.0717 km/s between the window boundaries. The PDS mission catalog reports a closest altitude of 6,008 km. The animated range measures distance to the center of Earth. [Earth SPK label](https://naif.jpl.nasa.gov/pub/naif/pds/data/sdu-c-spice-6-v1.0/sdsp_1000/data/spk/sdu_l_2001.lbl) · [PDS mission catalog](https://naif.jpl.nasa.gov/pub/naif/pds/data/sdu-c-spice-6-v1.0/sdsp_1000/catalog/mission.cat).

The Wild 2 OPNAV team fitted spacecraft images through the encounter to solve the spacecraft position relative to the nucleus. The kernel authors limit this solution to local encounter geometry. Camera pointing requires the paired attitude kernel. Only the relative position and velocity enter the animated trajectory. The PDS mission catalog reports 19:21:28 UTC, 237 ± 1 km and 6.1 km/s. The optical-navigation range minimum occurs about four seconds later and lies within that distance uncertainty. The twelve-minute chapter stays inside the two-hour OPNAV coverage. [OPNAV kernel label](https://naif.jpl.nasa.gov/pub/naif/pds/data/sdu-c-spice-6-v1.0/sdsp_1000/data/spk/sdu_w2_opnav.lbl) · [PDS mission catalog](https://naif.jpl.nasa.gov/pub/naif/pds/data/sdu-c-spice-6-v1.0/sdsp_1000/catalog/mission.cat).

For an encounter-plane overview, take the unit closest-approach velocity as horizontal, the unit cross product of the closest-approach position and velocity as the plane normal, and complete the orthonormal basis with a cross product. Apply the same fixed rotation to all source vectors in the shot, including the light and any displayed Earth-velocity direction. The center-to-spacecraft vector is `position`; the spacecraft-to-center sightline is its negative. `sunDirectionAtClosestApproach` points from the target toward the Sun. The camera view is an explanatory perspective.

Regenerate with Python 3.11 or later and SpiceyPy using `python scripts/fetch-stardust-tracks.py`. The download cache defaults to the operating system's temporary folder under `stardust-science-kernels`. Set `STARDUST_SPICE_CACHE` to reuse existing kernels. The script verifies three SHA-256 checksums, checks continuous spacecraft coverage, brackets the radial turning points and checks the cubic Hermite interpolation at every interval midpoint against SPICE. The largest midpoint differences are 0.146 m at Earth and 0.004 m at Wild 2. Run `node --test src/scripts/sample-missions/stardust-tracks.test.mjs` to verify the browser interpolation, flyby states and launch chronology.

## Hayabusa2 and OSIRIS-REx

The base tracks in `public/assets/data/missions/ephemeris.json` were generated on 2026-09-10. Positions are geometric and relative to the stated target centre in kilometres. Velocities are in km/s and timestamps are UTC. The base sampling interval is 300 seconds. The two windows below have additional epochs. Each track records its source, frame, units and provenance.

| Mission and phase | UTC interval | Source/provenance | Center range |
| --- | --- | --- | --- |
| Hayabusa2 approach | 2018-06-26 00:00 to 2018-06-28 00:00 | JAXA final after-the-fact approach orbit determination | 20.04–23.55 km |
| Hayabusa2 departure | 2019-11-13 00:00 to 2019-11-14 00:00 | JAXA HPNAV mission prediction | 19.99–28.61 km |
| OSIRIS-REx arrival | 2018-12-02 00:00 to 2018-12-04 00:00 | Horizons mission navigation solution | 14.20–26.05 km |
| OSIRIS-REx departure | 2021-05-10 18:00 to 2021-05-11 00:00 | Horizons mission prediction | 320.85–3614.68 km |
| Hayabusa2 Earth flyby | 2015-12-03 04:08 to 16:08 | Horizons mission navigation solution | sampled minimum 9520.83 km |
| OSIRIS-REx Earth flyby | 2017-09-22 10:52 to 22:52 | Horizons mission navigation solution | sampled minimum 23592.00 km |

## Hayabusa2

The [official JAXA/NAIF archive description](https://naif.jpl.nasa.gov/pub/naif/pds/pds4/hyb2/hyb2_spice/document/spiceds_v001.html) distinguishes the final approach solution from HPNAV predictions. It also documents gaps and interpolation problems in other products; those shape-derived products are not used here.

Arrival uses `hyb2_approach_od_v20180811114238.bsp` with `2162173_ryugu_approach_od_v01.bsp`. Departure uses `hyb2_hpk_20180627_20191119_v01.bsp` with `2162173_ryugu_hpk_proximity_v01.bsp`. The four files are approximately 7 MB total and their MD5 checksums are checked against their PDS4 labels on generation. The [kernel directory](https://naif.jpl.nasa.gov/pub/naif/pds/pds4/hyb2/hyb2_spice/spice_kernels/spk/) provides files and labels.

SPICE `spkezr('-37', ET, 'J2000', 'NONE', '2162173')` produces relative inertial states. `naif0012.tls` performs the UTC-to-ET conversion. The departure kernel's dynamic home-position frame is converted with the official `hyb2_hp_v01.tf` and compact `hyb2_de430.bsp` planetary ephemeris. The approach and departure kernel pairs are loaded separately to preserve their corresponding Ryugu solutions.

The departure prediction has a material solution join: range is 19.988803 km at 00:55 UTC, then 22.238517 km at 01:00 UTC. This is not continuous flown motion. The 01:00 sample has `breakBefore: true`, and `playbackStartIndex: 12` selects the continuous 01:00–24:00 interval by default. Do not interpolate or draw a continuous trail across that boundary. Retain the earlier samples solely as provenance of the complete requested interval. The default departure therefore starts at 22.24 km, with the mission-prediction label.

## OSIRIS-REx and Earth flybys

[JPL Horizons API documentation](https://ssd-api.jpl.nasa.gov/doc/horizons.html) describes the vector query. Requests use `REF_PLANE=FRAME`, `REF_SYSTEM=ICRF`, `TIME_TYPE=UT`, `VEC_CORR=NONE`, `OUT_UNITS=KM-S` and `VEC_TABLE=2`. Each full reproducible URL is saved in the JSON. Contemporary dates returned as UT are UTC, as explained in the returned Horizons footer.

The OSIRIS-REx Horizons object record directs mission-relative computations to Bennu center `@2101955`, the final reconstructed mission asteroid solution. Ordinary asteroid lookup `101955;` is not substituted. Arrival spacecraft sources are `orx_180801_190302_181218_od077-N-M1A-L-M0D_v1` and `orx_181203_190302_190104_od085-N-M0D-P_v1`. The departure interval is supplied by `64_pred_20210424_20231001_od317_v0.1`; its name and provenance require the prediction label. The mission-navigation arrival label does not assert that every spacecraft segment is a final reconstruction.

Earth-relative requests use center `@399`, spacecraft `-37` or `-64`, and the same ICRF/UTC/geometric-vector settings. The sample minima agree with the centre distances stated in the Horizons mission records. The time of a sampled minimum depends on the sample spacing.

### Refined encounter sampling

The generator queries 1,801 geometric Horizons states at one-second intervals in each window. Starting with the archived five-minute epochs, it bisects intervals until cubic Hermite interpolation matches the intervening whole-second states within 0.5 m in position and 0.05 m/s in velocity. All retained knots carry Horizons positions and velocities. An independent query returned 1,800 vectors per window at half-second offsets. The differences below compare the decoded browser tracks with those separate epochs.

| Target-relative window (UTC) | Additional knots | Maximum position difference against whole-second grid, before → after | Maximum difference against independent half-second offsets, position / velocity |
| --- | ---: | ---: | ---: |
| Hayabusa2 / Earth, 2015-12-03 09:53–10:23 | 23 | 1,299.20 m → 0.217 m | 0.217 m / 0.063 m/s |
| OSIRIS-REx / Bennu, 2021-05-10 19:50–20:20 | 18 | 563.09 m → 0.160 m | 0.160 m / 0.114 m/s |

These checks measure agreement with the supplied navigation or prediction curve at the stated epochs. OSIRIS-REx departure retains the `64_pred_20210424_20231001_od317_v0.1` prediction. For each new Hayabusa2 flyby knot, the solar journey uses Earth's heliocentric state plus the spacecraft's Earth-relative state. The direct spacecraft/Sun query and the translated result use different planetary solutions. Their maximum position difference across the full flyby remains 0.168 km. The JSON retains the exact query URLs for these comparisons.

## Reproduction and validation

Run with Node.js supporting built-in fetch and Python with `spiceypy`. Set `PYTHON` if the Python executable is not on PATH. Optionally set `PYTHONPATH` for a temporary package installation and `MISSION_EPHEMERIS_CACHE` for the kernel/raw-response cache. The script downloads official data sequentially, checks four PDS kernel checksums, fails on SPICE coverage errors, validates Horizons frame and finite six-component state vectors, and checks uniform 300-second spacing. Raw Horizons responses are retained in the cache for metadata review.

For a fresh generation, run `node scripts/fetch-mission-ephemeris.mjs`, `node scripts/fetch-mission-journey.mjs`, then `node scripts/refine-mission-encounters.mjs`. The last command also runs directly on the checked-in JSON files and rewrites both packed browser assets. Set `MISSION_REFINEMENT_CACHE` to reuse its raw Horizons responses. To repeat the independent comparison, shift each recorded query's start forward and stop backward by 0.5 s and set `STEP_SIZE=1799`.

The website must preserve source geometry and physical scale. Interpolation between samples is a display approximation and must respect `breakBefore`. A thrust maneuver can change velocity inside one 5-minute interval. The ephemerides provide no spacecraft attitude, thruster on/off history or detailed body surface registration; those are not measured by these tracks. Source-defined inertial vectors must not be treated as body-fixed longitude/latitude.
