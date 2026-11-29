import test from 'node:test';
import assert from 'node:assert/strict';
import {createMissionScene} from './scenes.js';
import {parseViewHash,viewURL} from './view-state.js';
import {missionLocations} from './locations.js';
import {isProximity} from './proximity.js';

test('unknown or inherited identifiers cannot load an asteroid mission',async()=>{
  for(const id of ['other','toString','constructor'])
    await assert.rejects(createMissionScene(id,new AbortController().signal),/Unknown sample-return mission/);
});

test('Stardust chapter links preserve the selected encounter and physical camera',()=>{
  for(const [chapter,focus,reference] of [['earth-gravity-assist','both','sun'],['wild-2-flyby','asteroid','earth']]){
    const link=viewURL('https://example.org/ryugu-bennu.html',{mission:'stardust',chapter,progress:.5,focus,reference});
    const restored=parseViewHash(new URL(link).hash);
    assert.equal(restored.chapter,chapter);assert.equal(restored.progress,.5);
    assert.equal(restored.focus,focus);assert.equal(restored.reference,reference);
  }
  assert.equal(missionLocations.stardust.launch.label,'Cape Canaveral · SLC-17A');
  assert(isProximity('comet-flyby'));
});
