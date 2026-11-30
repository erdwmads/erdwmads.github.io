export const clampProgress=p=>Number.isFinite(p)?Math.max(0,Math.min(1,p)):0;
export const smooth=t=>{t=clampProgress(t);return t*t*(3-2*t);};
export const mix=(a,b,t)=>a+(b-a)*t;
// HY2's 6 m span is 4.658 authored units, displayed at scale .9 in local scenes.
// North is -Z. TD2 was about 22 m north of the crater centre (Arakawa, DPS 2020).
export const sciLayout=Object.freeze({unitsPerMeter:.9*4.658/6,crater:[0,0,22*.9*4.658/6],target:[0,0,0],apparentRadius:7.25*.9*4.658/6,rimRadius:8.8*.9*4.658/6,projectileRadius:.065*.9*4.658/6});
export function sciFlight(p){
 p=clampProgress(p);
 // The local flight is slowed for inspection; speed never eases to zero at impact.
 return {visible:p<.4,height:12*Math.max(0,1-p/.4),excavation:smooth((p-.4)/.16),ejecta:Math.max(0,(p-.4)*7)};
}
// NASA SVS 20360: seconds from first contact. Geometry between events is illustrative.
export const tagSeconds=p=>(p-.46)*9/.11;
const tagProgress=seconds=>.46+seconds*.11/9;
// The deployed NASA mesh spans 3.6383 units for 6.2 m; the sampling scene scales it by .9.
export const tagDepth=.48*.9*3.6383237/6.2;
export function samplingSink(p){
 const t=clampProgress(tagSeconds(p)/9);
 return tagDepth*(1-(1-t)**2);
}
export function samplingClearance(p,id='hayabusa2'){
 p=clampProgress(p);
 if(id==='osiris-rex'){
  const seconds=tagSeconds(p);
  if(seconds<0)return 7*(1-p/.46)*(1-.78*smooth(p/.46));
  if(seconds<=9)return -samplingSink(p)||0;
  if(seconds<=16)return tagDepth*(((seconds-9)/7)**2-1);
  // Match the speed at reemergence; the spacecraft coasts after the burn ends at +30 s.
  const dt=seconds-16,burn=Math.min(dt,14),end=tagSeconds(1)-16,exitSpeed=2*tagDepth/7;
  const acceleration=(6.5-exitSpeed*end)/(14*(end-7));
  return exitSpeed*dt+acceleration*burn*(dt-burn/2);
 }
 if(p<.46)return 7*(1-smooth(p/.46));
 if(p<=.57)return 0;
 return 6.5*smooth((p-.57)/.43);
}
export function samplingState(p,id){
 p=clampProgress(p);const impact=id==='hayabusa2'?.51:tagProgress(1);
 return {projectileVisible:id==='hayabusa2'&&p>=.46&&p<impact,projectileY:mix(.8,.018,smooth((p-.46)/(impact-.46))),ejecta:Math.max(0,(p-impact)*5)};
}
export function collectedGrain(p,id,seed,index){
 const ryugu=id==='hayabusa2',start=(ryugu?.51:tagProgress(1))+(index%8)*.0015,duration=ryugu?.048:.036,t=clampProgress((p-start)/duration);
 const radius=mix(ryugu?.065:.12,ryugu?.018:.035,t),height=mix(.012,ryugu?.84:.072,t);
 return {visible:p>start&&p<start+duration,position:[Math.cos(seed.a)*radius,samplingClearance(p,id)+height,Math.sin(seed.a)*radius]};
}
export function releasePaths(p){
 p=clampProgress(p);const separation=smooth((p-.28)/.72);
 const craft=[mix(-5,5,p),3+Math.sin(p*Math.PI)*.4,0];
 const capsule=p<.28?[craft[0],craft[1]-.3,0]:[mix(-2.2,.65,separation),mix(2.7,.45,separation),mix(0,1.85,separation)];
 return {craft,capsule,separated:p>=.28};
}
export function earthFlybyPhase(p,closest){
 // Shared links preserve six decimal places of progress (at most 22 ms in these encounters).
 if(Math.abs(p-closest.progress)<=.5e-6)return 'closest approach';
 return p<closest.progress?'incoming approach':'outgoing departure';
}
export function phaseLabel(kind,p,id,closest){
 if(kind==='comet-flyby')return Math.abs(p-.5)<.001?'Closest approach to Wild 2':p<.5?'Approaching Wild 2':'Receding from Wild 2';
 if(kind==='launch'&&id==='stardust')return p<.45?'Delta II ascent':p<1?'Upper stage to parking orbit':'Parking orbit insertion';
 if(kind==='sample'&&id==='osiris-rex'){
  const t=tagSeconds(p);
  if(t<0)return 'Controlled descent';
  if(t<1)return 'TAGSAM contact';
  if(t<6)return 'Nitrogen-assisted sampling';
  if(t<9)return 'Back-away burn · arm still sinking';
  if(t<16)return 'TAGSAM withdrawing from the surface';
  if(t<30)return 'Arm clear · powered ascent';
  return 'Drifting away from Bennu';
 }
 if(kind==='sample')return p<.46?'Controlled descent':p<=.57?(id==='hayabusa2'?'Projectile sampling':'Nitrogen-assisted sampling'):'Back-away and ascent';
 if(kind==='impact')return p<.4?'Impactor descent':p<.6?'Impact and excavation':'Fresh ejecta on the surface';
 if(kind==='return')return p<.28?'Earth approach':'Capsule released · spacecraft diverts';
 if(kind==='landing')return p<.48?'Atmospheric entry':p<.94?'Parachute descent':p<1?'Touchdown approach':'Capsule on Earth';
 if(kind==='launch')return p<.12?'Initial climb':p<.5?'Pitch-over and ascent':p<.78?'Stage separation':p<.88?'Spacecraft separation':p<1?'Solar array deployment':'Solar arrays deployed';
 if(kind==='stow')return p<.16?'Opening the return capsule':p<.57?'Placing the sampling head':p<.64?'Head seated in capture ring':p<.82?'Head retained · arm withdraws':p<1?'Closing the return capsule':'Samples secured for return';
 if(kind==='cruise')return '~1 year orbiting the Sun';
 if(kind==='flyby')return closest?'Earth flyby · '+earthFlybyPhase(p,closest):'Earth flyby';
 if(kind==='outbound')return 'Onward transfer to '+(id==='hayabusa2'?'Ryugu':'Bennu');
 return {rendezvous:'Surveying the asteroid',depart:'Leaving with samples'}[kind]||'';
}
export const durations={'comet-flyby':12,launch:22,cruise:10,flyby:12,outbound:10,rendezvous:9,sample:9,impact:8,stow:9,depart:9,return:12,landing:12};
