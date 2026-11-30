import * as T from 'three';
import {loadStardustModels} from './stardust-models.js';
import {sampleEncounter} from './stardust-tracks.js';
import {closestApproach} from './proximity.js';
import {createCollector,drawCaptureSection} from './stardust-collector.js';
import {makeStardustReturn} from './stardust-return.js';
import {makeStardustLaunch} from './stardust-launch.js';
import {earthInertialOrientation} from './earth-inertial.js';

const vector = values => new T.Vector3(...values);
const path = (points,color,opacity) => new T.Line(new T.BufferGeometry().setFromPoints(points),
  new T.LineBasicMaterial({color,transparent:true,opacity}));
const gold=0xe8c782, blue=0x8cbedb, green=0x9ad4b0;

function encounterView(track, sunFrame=false) {
  const earth = track.center === '399', middle=sampleEncounter(track,.5);
  const r=vector(middle.position).normalize(), n=r.clone().cross(vector(middle.velocity)).normalize();
  const tangent=n.clone().cross(r).normalize();
  // A fixed basis for the whole encounter. Earth opens in the encounter plane;
  // the nucleus pass reads left-to-right with the signed miss distance visible.
  const basis=earth?new T.Matrix4().makeBasis(r,n.clone().negate(),tangent):new T.Matrix4().makeBasis(tangent,r,n.clone().negate());
  const rotation=new T.Quaternion().setFromRotationMatrix(basis.invert());
  const renderVector=value=>vector(value).applyQuaternion(rotation);
  const origin=sunFrame?renderVector(middle.earthPosition):null;
  const targetPoint=sample=>sunFrame?renderVector(sample.earthPosition).sub(origin):new T.Vector3();
  const craftPoint=sample=>renderVector(sample.position).add(targetPoint(sample));
  const craftPoints=track.samples.map(craftPoint),targetPoints=track.samples.map(targetPoint);
  const box=new T.Box3().setFromPoints([...craftPoints,...targetPoints]);
  const trackGroup=new T.Group();
  const past=path(craftPoints,gold,.95);
  trackGroup.add(path(craftPoints,0x89b2ba,.55),past);
  if(sunFrame)trackGroup.add(path(targetPoints,blue,.8));
  const dots=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(new Float32Array(6),3)),
    new T.PointsMaterial({color:gold,size:6,sizeAttenuation:false,depthWrite:false,depthTest:false}));
  dots.frustumCulled=false;trackGroup.add(dots);
  const arrows=earth?(sunFrame?[blue,gold,green]:[gold]).map(color=>{
    const arrow=new T.ArrowHelper(new T.Vector3(1,0,0),new T.Vector3(),1,color);
    trackGroup.add(arrow);return arrow;
  }):[];
  const extent=box.getSize(new T.Vector3()).length();
  const center=box.getCenter(new T.Vector3()).toArray();
  const rangeHistory=track.samples.map(s=>Math.hypot(...s.position));
  const minimum=earth?closestApproach(track):null;
  const endpoints=earth?[0,1].map(p=>{
    const s=sampleEncounter(track,p);
    return {time:s.time,speedEarthKmS:s.speedKmS,speedSunKmS:s.speedSunKmS};
  }):null;
  return {trackGroup,rotation,update(trackProgress,craft,targetBody,focus){
    const sample=sampleEncounter(track,trackProgress);
    const position=craftPoint(sample), targetPosition=targetPoint(sample);
    craft.position.copy(position);targetBody.position.copy(targetPosition);
    if(earth)targetBody.quaternion.copy(earthInertialOrientation(sample.time,rotation));
    // No attitude kernel is used. The two close-ups retain a fixed inspection attitude.
    past.geometry.setDrawRange(0,Math.max(1,Math.floor(trackProgress*(craftPoints.length-1))+1));
    const attr=dots.geometry.attributes.position;
    attr.setXYZ(0,position.x,position.y,position.z);
    attr.setXYZ(1,targetPosition.x,targetPosition.y,targetPosition.z);attr.needsUpdate=true;
    trackGroup.visible=focus==='both';
    if(earth){
      const vectors=sunFrame?[sample.earthVelocity,sample.velocity,sample.heliocentricVelocity]:[sample.velocity];
      const scale=extent/(sunFrame?200:75);
      for(let i=0;i<vectors.length;i++){
        const arrow=arrows[i],v=renderVector(vectors[i]);
        arrow.position.copy(position);
        if(sunFrame&&i===1)arrow.position.addScaledVector(renderVector(sample.earthVelocity),scale);
        arrow.setLength(v.length()*scale,extent*.012,extent*.006);
        arrow.setDirection(v.normalize());
      }
    }
    return {proximity:{kind:earth?'flyby':'comet-flyby',target:earth?'Earth':'81P/Wild 2',
      rangeKm:sample.rangeKm,rangeRateKmS:vector(sample.position).dot(vector(sample.velocity))/sample.rangeKm,
      position:position.toArray(),targetPosition:targetPosition.toArray(),
      velocity:renderVector(sunFrame?sample.heliocentricVelocity:sample.velocity).toArray(),
      diameterKm:earth?12742:targetBody.userData.longAxisKm,spanKm:.0048,extent,center,
      rangeHistory,time:sample.time,source:track.source,sourceLabel:'NASA PDS · SPICE reconstruction',dataKind:track.dataKind},
      flyby:earth?{endpoints,closestApproach:minimum,time:sample.time,relativeVelocityKmS:sample.velocity,earthVelocityKmS:sample.earthVelocity,
        heliocentricVelocityKmS:sample.heliocentricVelocity,speedEarthKmS:sample.speedKmS,speedSunKmS:sample.speedSunKmS}:null};
  }};
}

export async function createStardustScene(signal,{makeEarth,disposeGraph,configureDepth}){
  const textures=new T.TextureLoader();
  const jobs=await Promise.allSettled([loadStardustModels(signal),
    fetch('/assets/data/missions/stardust/tracks.json',{signal}).then(response=>{
      if(!response.ok)throw new Error('Stardust navigation data unavailable');
      return response.json();
    }),
    textures.loadAsync('/assets/img/arrival/earth-day.jpg'),textures.loadAsync('/assets/img/arrival/earth-clouds.png')]);
  const failed=jobs.find(result=>result.status==='rejected');
  if(failed||signal.aborted){
    if(jobs[0].status==='fulfilled'){disposeGraph(jobs[0].value.craft);disposeGraph(jobs[0].value.nucleus);}
    for(const job of jobs.slice(2))if(job.status==='fulfilled')job.value.dispose();
    signal.throwIfAborted();throw failed.reason;
  }
  const [{craft,nucleus},tracks,day,clouds]=jobs.map(result=>result.value);
  day.colorSpace=T.SRGBColorSpace;
  const earth=makeEarth(day,clouds),group=new T.Group();
  group.add(earth,nucleus,craft);craft.scale.multiplyScalar(.0048);nucleus.scale.multiplyScalar(nucleus.userData.longAxisKm);
  const launch=makeStardustLaunch(group,earth),returnFlight=makeStardustReturn(group,earth,craft);
  const collector=createCollector();group.add(collector.group);
  const earthView=encounterView(tracks.earthFlyby),sunView=encounterView(tracks.earthFlyby,true),cometView=encounterView(tracks.cometFlyby);
  group.add(earthView.trackGroup,sunView.trackGroup,cometView.trackGroup);
  configureDepth(group);
  let current,earthState,near,frame,active,mechanism,labels=[];
  function update(kind,p,stageId,context='detail',focus='both',reference='earth'){
    current=kind;earthState=near=frame=mechanism=null;active=null;
    for(const view of [earthView,sunView,cometView])view.trackGroup.visible=false;
    launch.hide();returnFlight.hide();collector.group.visible=false;craft.visible=nucleus.visible=earth.visible=false;
    if(kind==='launch'){
      earthState=launch.update(p,context);
      labels=launch.labels();
    }else if(kind==='collector'){
      collector.group.visible=true;labels=collector.update(stageId,p);
      mechanism=stageId==='collector-open'
        ? (p<.32?'Opening the clamshell':p<.68?'Raising the boom':p<1?'Extending the wrist':'Comet face exposed')
        : (p<.32?'Folding the wrist':p<.68?'Lowering the boom':p<1?'Closing the clamshell':'Vault sealed');
    }else if(kind==='return'||kind==='landing'){
      earthState=returnFlight.update(kind,p,context);labels=returnFlight.labels();
    }else{
      craft.scale.setScalar(.0048);craft.quaternion.identity();earth.position.set(0,0,0);
      const isEarth=kind==='flyby';
      if(!isEarth&&kind!=='comet-flyby')throw new RangeError('Unknown Stardust chapter: '+kind);
      active=isEarth?(reference==='sun'?sunView:earthView):cometView;
      const body=isEarth?earth:nucleus;
      craft.visible=body.visible=true;
      if(isEarth)earth.scale.setScalar(6371);
      ({proximity:near,flyby:frame}=active.update(p,craft,body,focus));
      labels=[{text:near.target,point:body.position.clone()},{text:'Stardust · 4.8 m span',point:craft.position.clone()}];
    }
    group.updateMatrixWorld(true);
  }
  update('launch',0,'launch');
  return {group,update,drawCaptureSection,mechanism:()=>mechanism,kind:()=>current,labels:()=>labels,earth:()=>earthState,proximity:()=>near,flyby:()=>frame,journey:()=>null,
    contextHelpers(visible){if(active)active.trackGroup.visible=visible;else if(current==='launch')launch.helpers(visible);else if(current==='return'||current==='landing')returnFlight.helpers(visible);}};
}
