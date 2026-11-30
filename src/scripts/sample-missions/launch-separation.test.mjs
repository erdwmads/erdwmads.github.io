import assert from 'node:assert/strict';
import test from 'node:test';
import {Group, Vector3} from 'three';
import {durations} from './motion.js';
import {makeStardustLaunch} from './stardust-launch.js';
import {earthFlightState, EARTH_FLIGHT_PROFILES} from './earth-physics.js';

function progressAt(state,t){
  let lo=0,hi=1;
  for(let i=0;i<30;i++){
    const p=(lo+hi)/2;
    if(state(p).elapsedSeconds<t)lo=p;else hi=p;
  }
  return (lo+hi)/2;
}

test('Delta II shows all four motors, the spent first stage and two fairing shells drifting away before the camera closes in',()=>{
  const root=new Group(), earth=new Group();
  const scene=makeStardustLaunch(root,earth);
  const frame=p=>scene.update(p,'detail');
  const at=t=>frame(progressAt(frame,t));
  const check=(name,t)=>{
    const part=root.getObjectByName(name);
    assert.ok(part,name+' is modelled independently');
    at(t-.02);const dock=part.position.clone();
    at(t+.02);assert(part.visible);assert(part.position.distanceTo(dock)<.08);
    at(t+5);const gap=part.position.distanceTo(dock);
    assert(part.visible && gap>1,name+' separates visibly');
    at(t+10);assert(part.visible && part.position.distanceTo(dock)>gap);
    at(400);at(t-.02);assert(part.visible && part.position.distanceTo(dock)<1e-6);
  };
  for(let i=1;i<=4;i++)check('Delta solid motor '+i,66);
  check('Delta first stage',272);
  for(const name of ['Delta fairing port','Delta fairing starboard'])check(name,284);
  at(292);
  const a=root.getObjectByName('Delta fairing port'),b=root.getObjectByName('Delta fairing starboard');
  assert(a.position.x*b.position.x<0);
  const before=at(271.99),after=at(272.01);
  assert(Math.abs(before.displaySpanKm-after.displaySpanKm)<.0001);
  assert(new Vector3(...before.cameraTarget).sub(new Vector3(...before.positionKm)).distanceTo(
    new Vector3(...after.cameraTarget).sub(new Vector3(...after.positionKm)))<.0001);
  assert.equal(frame(1).altitudeKm,189);
});

for(const id of ['hayabusa2','osiris-rex','stardust'])test(id+' gives each jettison time to read during normal playback',()=>{
  let frame,events;
  if(id==='stardust'){
    const scene=makeStardustLaunch(new Group(),new Group());
    frame=p=>scene.update(p,'detail');events=[66,272,284];
  }else{
    frame=p=>earthFlightState(id,'launch',p);
    const e=EARTH_FLIGHT_PROFILES[id].events;events=[e.boosterSeparation,e.stageSeparation,e.fairingSeparation,e.spacecraftSeparation];
  }
  for(const t of events){
    const start=progressAt(frame,t),end=progressAt(frame,t+10);
    assert((end-start)*durations.launch>=1,'at least one playback second for the first ten flight seconds at T+'+t);
  }
});
