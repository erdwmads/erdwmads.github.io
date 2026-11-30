import {earthFlybyPhase,phaseLabel} from './motion.js';
const distance=km=>km<1?Math.round(km*1000)+' m':km>=1e6?(km/1e6).toFixed(2)+' million km':km.toLocaleString('en-US',{maximumFractionDigits:1})+' km';
// The chart, camera cue and spoken readout use the same radial-speed deadband (km/s).
export function rangeMotion({rangeRateKmS, target}) {
 if(rangeRateKmS < -.000001) return {arrow:'← ', label:'Approaching '+target};
 if(rangeRateKmS > .000001) return {arrow:'→ ', label:'Receding from '+target};
 return {arrow:'', label:'Holding range near '+target};
}
export function flybyEventNote(progress,event){
 if(!event)return '';
 const phase=earthFlybyPhase(progress,event);
 if(phase==='incoming approach')return '';
 const time=event.time.slice(11,19)+' UTC';
 return (phase==='outgoing departure'?'Passed closest approach at ':'Closest approach at ')+time+' · '+distance(event.rangeKm)+' from Earth’s centre';
}
export function flightCue(state,kind,mission){
 const j=state?.journey,v=state?.proximity,f=state?.earth;
 if(state?.mechanism)return [state.mechanism,'Collector mechanism · illustrated motion'];
 if(j)return kind==='cruise'?['Earth → solar loop → Earth flyby','One year around the Sun · next: close Earth encounter']:['Earth flyby → '+j.targetName,distance(j.rangeToTargetKm)+' to '+j.targetName+' · gold ring marks arrival'];
 if(state?.flyby&&kind==='flyby'){
  const {endpoints:[a,b],closestApproach:event}=state.flyby,sun=state.reference==='sun';
  const title=(sun?'Sun frame':'Earth frame')+' · '+earthFlybyPhase(state.progress,event);
  const cue=sun?'Probe / Sun: '+a.speedSunKmS.toFixed(2)+' → '+b.speedSunKmS.toFixed(2)+' km/s · blue + gold = green':'Gold: probe velocity turns · far-field Earth-relative speed nearly unchanged';
  return [title,flybyEventNote(state.progress,event)||cue];
 }
 if(v&&kind==='comet-flyby')return [phaseLabel(kind,state.progress,mission),distance(v.rangeKm)+' from nucleus centre · '+Math.hypot(...v.velocity).toFixed(1)+' km/s relative to Wild 2'];
 if(v){
  const delta=v.rangeKm-v.rangeHistory[0];
  const change=Math.abs(delta)<.0005?'At starting range':distance(Math.abs(delta))+(delta<0?' closer':' farther')+' than at chapter start';
  return [rangeMotion(v).label+' · '+distance(v.rangeKm),change];
 }
 if(f)return kind==='return'?['Capsule → Earth · '+distance(f.altitudeKm)+' altitude',f.diverting?'Green path: spacecraft misses Earth · blue path: capsule enters':'Separation begins · capsule and spacecraft initially share the inbound path']:kind==='landing'?[f.landed?'Capsule on the ground':'↓ '+distance(f.altitudeKm)+' above the recovery region',f.phase]:[f.phase,distance(f.altitudeKm)+' above Earth'];
 return [phaseLabel(kind,state?.progress||0,mission),'Time compressed · pause or scrub to inspect'];
}
export function updateFlightCues(root,state,kind,mission,targetName){
 const el=name=>root.querySelector('[data-mission-'+name+']'),cue=flightCue(state,kind,mission);
 el('cue-title').textContent=cue[0];el('cue-detail').textContent=cue[1];
 const context=state?.flyby?.solarContext;el('solar-context').hidden=!context;
 if(!context)return;
 const point=v=>[110+v[0]*24,80+v[2]*15];
 for(const body of ['earth','target']){
  el('solar-'+body+'-orbit').setAttribute('d',context[body+'Orbit'].map((v,i)=>(i?'L':'M')+point(v).join(' ')).join(' '));
  el('solar-'+body).setAttribute('transform','translate('+point(context[body]).join(' ')+')');
 }
 const earth=point(context.earth),target=point(context.target);el('solar-target-name').setAttribute('y',Math.abs(target[0]-earth[0])<50&&Math.abs(target[1]+14-(earth[1]-14))<15?30:14);
 el('solar-target-name').textContent=targetName;el('solar-next').textContent='Earth bends the path → onward to '+targetName;
}
