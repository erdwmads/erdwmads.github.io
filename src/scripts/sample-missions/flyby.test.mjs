import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {missions} from './data.js';import {closestApproach,sampleTrack} from './proximity.js';
import {phaseLabel} from './motion.js';
import {flightCue} from './flight-cues.js';
const tracks=JSON.parse(readFileSync(new URL('../../../public/assets/data/missions/ephemeris.json',import.meta.url)));
const stardust=JSON.parse(readFileSync(new URL('../../../public/assets/data/missions/stardust/tracks.json',import.meta.url)));
for(const [id,track,utc] of [
 ['hayabusa2',tracks.hayabusa2.earthFlyby,'2015-12-03T10:07:52'],
 ['osiris-rex',tracks['osiris-rex'].earthFlyby,'2017-09-22T16:51:46'],
 ['stardust',stardust.earthFlyby,'2001-01-15T11:14:28'],
])test(id+' marks a single minimum between source epochs and reports each side in both frames',()=>{
 const event=closestApproach(track),at=sampleTrack(track,event.progress);
 assert.equal(event.time.slice(0,19),utc);
 assert.equal(event.time,at.time);
 assert.ok(Math.abs(at.position.reduce((dot,x,i)=>dot+x*at.velocity[i],0)/Math.hypot(...at.position))<1e-7);
 for(const p of [.46,.499,.5,event.progress,.501,.54,.499]){
  const sample=sampleTrack(track,p),radial=sample.position.reduce((dot,x,i)=>dot+x*sample.velocity[i],0);
  const phase=p===event.progress?'closest approach':radial<0?'incoming approach':'outgoing departure';
  assert.equal(phaseLabel('flyby',p,id,event),'Earth flyby · '+phase);
  for(const reference of ['sun','earth']){
   const ends=[{speedSunKmS:30},{speedSunKmS:33}];
   const state={progress:p,reference,flyby:{endpoints:ends,closestApproach:event}};
   const [title,note]=flightCue(state,'flyby',id);
   assert.ok(title.includes(phase),reference);
   if(phase==='outgoing departure')assert.ok(note.includes('Passed closest approach at '+utc.slice(11)+' UTC'));
   else if(phase==='closest approach')assert.ok(note.includes('Closest approach at '+utc.slice(11)+' UTC'));
   else assert.doesNotMatch(note,/Passed closest approach/);
  }
 }
});
test('the asteroid missions have a distinct Earth flyby between solar cruise and outbound transfer',()=>{for(const m of [missions.hayabusa2,missions['osiris-rex']]){const i=m.stages.findIndex(s=>s.id==='flyby');assert.equal(m.stages[i].kind,'flyby');assert.equal(m.stages[i-1].kind,'cruise');assert.equal(m.stages[i+1].kind,'outbound');}});
test('Stardust has separate Earth gravity assist and comet encounter chapters',()=>{
 assert.deepEqual(missions.stardust.stages.map(s=>s.kind),['launch','flyby','collector','comet-flyby','collector','return','landing']);
 const [,earth,,comet]=missions.stardust.stages;
 assert.match(earth.detail,/6,008 km as the altitude at closest approach/);
 assert.match(earth.detail,/estimate.*10 km\/s relative to Earth/);
 assert.match(comet.detail,/237 km from the nucleus.*6\.1 km\/s/);
});
for(const id of ['hayabusa2','osiris-rex'])test(id+' source flyby approaches Earth once and departs without impact',()=>{
 const t=tracks[id].earthFlyby,range=p=>Math.hypot(...sampleTrack(t,p).position),start=sampleTrack(t,0),end=sampleTrack(t,1);let min=Infinity,index=-1;
 for(let i=0;i<=1000;i++){const r=range(i/1000);assert(r>6371);if(r<min){min=r;index=i;}}
 assert(index>0&&index<1000);assert(min<range(0)/3&&min<range(1)/3);assert(start.position.reduce((n,v,i)=>n+v*start.velocity[i],0)<0);assert(end.position.reduce((n,v,i)=>n+v*end.velocity[i],0)>0);assert.match(t.source,/nasa.gov/);assert(['mission-navigation','reconstructed','mission-prediction'].includes(t.dataKind));
});
test('playback does not interpolate across source solution discontinuities',()=>{for(const id of ['hayabusa2','osiris-rex'])for(const kind of ['rendezvous','depart','earthFlyby']){const t=tracks[id][kind],s=t.samples.slice(t.playbackStartIndex||0);assert(s.length>1);assert(!s.slice(1).some(p=>p.breakBefore));for(const p of [0,.1,.5,.9,1])assert([...sampleTrack({...t,samples:s},p).position,...sampleTrack({...t,samples:s},p).velocity].every(Number.isFinite));}});
