import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {sampleEncounter, sampleStardustLaunch} from './stardust-tracks.js';

const tracks = JSON.parse(readFileSync(new URL('../../../public/assets/data/missions/stardust/tracks.json', import.meta.url)));
const distance = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
const dot = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0);

test('each encounter uses a continuous interval of one reconstructed J2000 solution', () => {
  for (const track of [tracks.earthFlyby, tracks.cometFlyby]) {
    assert.equal(track.dataKind, 'reconstructed');
    assert.equal(track.frame, 'J2000');
    assert.equal(track.aberrationCorrection, 'NONE');
    assert.match(track.source, /^https:\/\/naif\.jpl\.nasa\.gov\//);
    for (let i = 1; i < track.samples.length; i++) {
      assert.equal(Date.parse(track.samples[i].time) - Date.parse(track.samples[i - 1].time), 1000 * track.stepSeconds);
    }
    const first = sampleEncounter(track, 0), last = sampleEncounter(track, 1);
    assert(dot(first.position, first.velocity) < 0);
    assert(dot(last.position, last.velocity) > 0);
    assert.deepEqual(first.position, track.samples[0].position);
    assert.deepEqual(last.position, track.samples.at(-1).position);
    const p = .2731, spanSeconds = (Date.parse(last.time) - Date.parse(first.time)) / 1000;
    const dt = .1, a = sampleEncounter(track, p - dt / spanSeconds), b = sampleEncounter(track, p + dt / spanSeconds);
    const v = b.position.map((x, i) => (x - a.position[i]) / (2 * dt));
    assert(distance(v, sampleEncounter(track, p).velocity) < .00001);
  }
});

test('Earth range, velocity and the finite-window solar-frame speed gain match the archived encounter', () => {
  const t = tracks.earthFlyby, ca = sampleEncounter(t, .5);
  assert.equal(t.center, '399');
  assert.equal(ca.time, '2001-01-15T11:14:28.000Z');
  assert(Math.abs(ca.rangeKm - 12376.7478) < .002);
  assert(Math.abs(ca.speedKmS - 10.3157) < .0001);
  const first = sampleEncounter(t, 0), last = sampleEncounter(t, 1);
  assert(Math.abs(first.speedKmS - last.speedKmS) < .002);
  assert(Math.abs(first.speedSunKmS - 35.816613) < .00001);
  assert(Math.abs(last.speedSunKmS - 37.071658) < .00001);
  for (const state of [first, ca, last]) {
    assert(distance(state.heliocentricVelocity, state.velocity.map((x, i) => x + state.earthVelocity[i])) < 1e-10);
    assert(Math.abs(Math.hypot(...state.earthVelocity) - 30.28) < .1);
    assert(Math.hypot(...state.earthPosition) > 1.4e8);
  }
});

test('Wild 2 optical-navigation geometry resolves the close pass within the PDS distance uncertainty', () => {
  const t = tracks.cometFlyby, ca = sampleEncounter(t, .5);
  assert.equal(t.center, '1000107');
  assert.equal(ca.time, '2004-01-02T19:21:32.000Z');
  assert(Math.abs(ca.rangeKm - 236.48968) < .0002);
  assert(Math.abs(ca.speedKmS - 6.11729) < .00001);
  assert(Math.abs(ca.rangeKm - t.reportedClosestApproach.rangeKm) <= 1);
  assert.equal(t.reportedClosestApproach.time, '2004-01-02T19:21:28Z');
  assert.equal(ca.speedSunKmS, undefined);
});

test('illustrative launch uses the mission pad epoch and the planned staging chronology', () => {
  const launch = sampleStardustLaunch(0), orbit = sampleStardustLaunch(1);
  assert.equal(launch.time, '1999-02-07T21:04:15.000Z');
  assert.equal(launch.altitudeKm, 0);
  assert.equal(orbit.elapsedSeconds, 597.3);
  assert.equal(orbit.altitudeKm, 189);
  for (const [seconds, id, altitude] of [[66, 'booster-jettison', 21.9], [264, 'main-engine-cutoff', 114.5], [272, 'stage-separation', null], [284, 'fairing-jettison', 126.9]]) {
    const state = sampleStardustLaunch(seconds / orbit.elapsedSeconds);
    assert.equal(state.eventId, id);
    if (altitude !== null) assert(Math.abs(state.altitudeKm - altitude) < 1e-7);
  }
  assert.equal(sampleStardustLaunch(-1).elapsedSeconds, 0);
  assert.equal(sampleStardustLaunch(2).eventId, 'parking-orbit');
});
