import {sampleTrack} from './proximity.js';
import {launchPlaybackTime} from './earth-physics.js';

const earthTracks = new WeakMap();

// Both encounter tracks have uniform UTC spacing. sampleTrack uses cubic Hermite
// interpolation with the source velocities and returns the physical time derivative.
export function sampleEncounter(track, progress) {
  const state = sampleTrack(track, progress);
  state.rangeKm = Math.hypot(...state.position);
  state.speedKmS = Math.hypot(...state.velocity);
  if (track.center === '399') {
    if (!earthTracks.has(track)) {
      const samples = track.samples.map(({time, earthPosition, earthVelocity}) => ({
        time, position: earthPosition, velocity: earthVelocity
      }));
      earthTracks.set(track, {samples});
    }
    const earth = sampleTrack(earthTracks.get(track), progress);
    state.earthPosition = earth.position;
    state.earthVelocity = earth.velocity;
    state.heliocentricVelocity = state.velocity.map((v, i) => v + earth.velocity[i]);
    state.speedSunKmS = Math.hypot(...state.heliocentricVelocity);
  }
  return state;
}

// Elapsed seconds and planned altitudes in the NASA/JPL 1999 Stardust launch
// press kit, pp. 16–18. Stage-one separation has a reported time only.
const launchEvents = [
  [0, 'liftoff', 'Liftoff', 0],
  [63.1, 'booster-burnout', 'Solid boosters burn out', 20.2],
  [66, 'booster-jettison', 'Solid boosters separate', 21.9],
  [264, 'main-engine-cutoff', 'Main engine cutoff', 114.5],
  [272, 'stage-separation', 'First stage separates', null],
  [277.5, 'second-stage-ignition', 'Second stage ignites', 123],
  [284, 'fairing-jettison', 'Payload fairing separates', 126.9],
  [597.3, 'parking-orbit', 'Parking orbit insertion', 189]
];
const eventTime=id=>launchEvents.find(([,event])=>event===id)[0];
const deltaEvents={boosterSeparation:eventTime('booster-jettison'),stageSeparation:eventTime('stage-separation'),
  fairingSeparation:eventTime('fairing-jettison')};
export function sampleStardustAscent(progress){
  const end=launchEvents.at(-1)[0];
  return sampleStardustLaunch(launchPlaybackTime(Math.min(1,Math.max(0,progress)),deltaEvents,end)/end);
}
const altitudeKnots = launchEvents.filter(event => event[3] !== null);
const slopes = altitudeKnots.slice(1).map(([t, , , h], i) =>
  (h - altitudeKnots[i][3]) / (t - altitudeKnots[i][0]));
const launchEpoch = Date.parse('1999-02-07T21:04:15Z');

// The monotone interpolation has zero vertical rate at the pad and at orbit
// insertion. Slopes between documented altitudes are for the illustration.
function slopeAt(i) {
  if (i === 0 || i === slopes.length) return 0;
  return 2 / (1 / slopes[i - 1] + 1 / slopes[i]);
}

export function sampleStardustLaunch(progress) {
  const p = Number.isFinite(progress) ? Math.max(0, Math.min(1, progress)) : 0;
  const elapsedSeconds = p * launchEvents.at(-1)[0];
  const [, eventId, event] = launchEvents.findLast(([seconds]) => seconds <= elapsedSeconds + 1e-9);
  const index = Math.min(altitudeKnots.length - 2, altitudeKnots.findLastIndex(([seconds]) => seconds <= elapsedSeconds));
  const [t0, , , h0] = altitudeKnots[index], [t1, , , h1] = altitudeKnots[index + 1];
  const dt = t1 - t0, u = (elapsedSeconds - t0) / dt;
  const altitudeKm = (1 + 2 * u) * (1 - u) ** 2 * h0 + u * (1 - u) ** 2 * dt * slopeAt(index)
    + u ** 2 * (3 - 2 * u) * h1 + u ** 2 * (u - 1) * dt * slopeAt(index + 1);
  return {time: new Date(launchEpoch + Math.round(1000 * elapsedSeconds)).toISOString(), elapsedSeconds, altitudeKm, event, eventId};
}
