import assert from 'node:assert/strict';
import test from 'node:test';
import {flightCue} from './flight-cues.js';

function cue(rangeKm, rangeRateKmS, kind = 'depart') {
  const proximity = {target: 'Bennu', rangeKm, rangeRateKmS, rangeHistory: [359]};
  return flightCue({proximity}, kind, 'osiris-rex');
}

test('departure can approach Bennu even while the chapter is the return journey', () => {
  assert.match(cue(346, -.08)[0], /^Approaching Bennu/);
  assert.match(cue(346, .08)[0], /^Receding from Bennu/);
  assert.match(cue(346, .08)[1], /13 km closer than at chapter start/i);
});

test('range at the start and sub-metre differences do not imply motion by zero metres', () => {
  for (const delta of [0, .0004, -.0004]) {
    assert.match(cue(359 + delta, 0, 'rendezvous')[1], /at starting range/i);
  }
  assert.match(cue(359, .000001)[0], /^Holding range near Bennu/);
  assert.match(cue(360, -.01)[1], /1 km farther than at chapter start/i);
});
