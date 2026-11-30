import test from 'node:test';
import assert from 'node:assert/strict';
import {Box3, Group, Vector3} from 'three';
import {earthFlightShot} from './earth-scene.js';
import {makeStardustReturn} from './stardust-return.js';

const scene = () => {
  const group = new Group(), earth = new Group(), craft = new Group();
  group.add(earth, craft);
  return {group, earth, craft, chapter:makeStardustReturn(group, earth, craft)};
};
const distance = (a,b) => new Vector3(...a).distanceTo(new Vector3(...b));

test('release separates a true-scale capsule and the reconstructed carrier flies past Earth', () => {
  const {chapter, group, craft} = scene();
  const capsule=group.getObjectByName('Stardust sample return capsule');
  const size=new Box3().setFromObject(capsule,true).getSize(new Vector3());
  assert.ok(Math.abs(size.x-.00081)<1e-8);
  const release = chapter.update('return', 0, 'detail');
  assert.ok(distance(release.capsule.positionKm, release.spacecraft.positionKm) < .003);
  assert.equal(release.diverting, false);
  const entry = chapter.update('return', 1, 'earth');
  assert.ok(entry.diverting && group.getObjectByName('Stardust carrier without capsule').visible);
  assert.ok(distance(entry.capsule.positionKm, entry.spacecraft.positionKm) > 350);
  assert.ok(distance(entry.capsule.positionKm, entry.spacecraft.positionKm) < 425);
  assert.ok(group.getObjectByName('Stardust carrier flyby').visible);
  assert.ok(group.getObjectByName('Capsule approach').visible);
  chapter.helpers(false);
  assert.equal(group.getObjectByName('Stardust carrier flyby').visible, false);
  const landing = chapter.update('landing', 0, 'detail');
  assert.ok(distance(landing.positionKm, entry.positionKm) < 1e-6);
  assert.equal(craft.visible, false);
  assert.ok(Math.abs(landing.altitudeKm - 124) < 2);
  assert.equal(landing.time, '2006-01-15T09:56:42.300Z');
});

test('observed parachute order, ground contact and rewinding are independent of playback history', () => {
  const {chapter, group} = scene();
  const states = Array.from({length:101}, (_,i) => chapter.update('landing',i/100,'detail'));
  assert.ok(states.some(s => s.heat > .5));
  const drogue = states.find(s => s.drogueDeployed);
  const main = states.find(s => s.mainDeployed);
  assert.ok(drogue.elapsedSeconds >= 137.9 && drogue.elapsedSeconds < 150);
  assert.ok(main.elapsedSeconds >= 469.2 && main.elapsedSeconds < 480);
  assert.ok(!main.drogueDeployed);
  const end=states.at(-1);
  assert.equal(end.landed,true);
  assert.equal(end.altitudeKm,0);
  assert.match(end.phase,/Touchdown/);
  assert.equal(states[93].phase,end.phase);
  assert.equal(states[93].elapsedSeconds,end.elapsedSeconds);
  assert.equal(group.getObjectByName('Stardust main chute').userData.nominalDiameterM,7.3);
  assert.ok(distance(end.positionKm,[0,0,0])<1e-6);
  assert.match(chapter.labels().map(l=>l.text).join(' '),/Utah/);
  for (const s of states) {
    const shot=earthFlightShot(s,'detail');
    assert.ok([...shot.position,...shot.up,...shot.target].every(Number.isFinite));
    assert.ok(shot.position.some((v,i)=>v!==shot.target[i]));
  }
  chapter.update('landing', 0, 'detail');
  assert.equal(group.getObjectByName('Stardust main chute').visible,false);
  chapter.hide();
  assert.equal(group.getObjectByName('Stardust Earth return').visible,false);
});
