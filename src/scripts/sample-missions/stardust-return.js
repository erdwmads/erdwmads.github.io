import * as T from 'three';
import track from './stardust/return-track.json' with {type:'json'};
import {earthPoint} from './geography.js';
import {earthOrientation} from './earth-scene.js';
import {earthInertialOrientation} from './earth-inertial.js';
import {createRecoveryGround} from './earth-ground.js';
import {createRecoveryCanopy} from './recovery.js';
import {createEntryWake} from './atmosphere.js';

const R = 6371, center = new T.Vector3(0,-R,0);
const up = new T.Vector3(0,1,0), down = new T.Vector3(0,-1,0);
const site = {lat:40.3683,lon:-113.5224};
const orientation = earthOrientation(site);
const releaseTime = Date.parse(track.epochUTC), entryTime = Date.parse(track.entryUTC);
const coastDuration = (entryTime-releaseTime)/1000, drogueTime = 137.9, mainTime = 469.2;
const landingTime = (Date.parse('2006-01-15T10:10:00Z')-entryTime)/1000; // Reported to the minute.
const {lerp,smoothstep,clamp} = T.MathUtils;
const iso = (epoch,t) => new Date(epoch+Math.round(t*1000)).toISOString();

function bracket(knots,t) {
  const index = Math.max(1, knots.findIndex(row=>row[0]>=t));
  const [a,b] = knots.slice(index-1,index+1);
  return [a,b,clamp((t-a[0])/(b[0]-a[0]),0,1)];
}
function sample(knots,t) {
  const [a,b,u] = bracket(knots,t);
  return lerp(a[1],b[1],u);
}
function trackPoint(rows, t) {
  const [a,b,u] = bracket(rows,t);
  return a[1].clone().lerp(b[1],u);
}
function onGlobe(normal,h) {
  return normal.clone().multiplyScalar(R+h).add(center);
}
function siteNormal(lat,lon) {
  return earthPoint(lat,lon).applyQuaternion(orientation);
}

// Project the archived geocentric vectors into the same Earth-fixed display frame
// as the landing site. The entry reference sphere is 6,378.14 km; the site is about
// 1.22 km above sea level. Display height is relative to that regional elevation.
function displayTrack(column) {
  return track.rows.filter(row=>row[column]).map(row=>{
    const [t] = row, v = new T.Vector3(...row[column]);
    const height = v.length()-6378.14-1.22;
    v.normalize().applyQuaternion(earthInertialOrientation(iso(releaseTime,t)).invert()).applyQuaternion(orientation);
    return [t,onGlobe(v,height)];
  });
}
const busTrack = displayTrack(1), capsuleTrack = displayTrack(2);
const firstSrc = capsuleTrack[0], firstBus = trackPoint(busTrack,firstSrc[0]);
const releaseAxis = firstSrc[1].clone().sub(firstBus).normalize();
// The nominal SRC kernel starts 70 s after the rounded release time. The short
// opening interpolates the separation until the two archived tracks are available.
capsuleTrack.unshift([0,busTrack[0][1].clone().addScaledVector(releaseAxis,.0012)]);
const entryPoint = capsuleTrack.at(-1)[1], entryNormal = entryPoint.clone().sub(center).normalize();
const entryHeight = entryPoint.distanceTo(center)-R;

// Radar ground track in Desai & Qualls, Fig. 9. Two intermediate geographic
// locators are rounded from the plot. The final point is the measured Fig. 3 site.
// Times between the documented parachute events and the visual approach are illustrative.
const descent = [
  [0, entryHeight, entryNormal],
  [38, 68, entryNormal.clone().lerp(siteNormal(40.34,-113.71),.51).normalize()],
  [75, 45, entryNormal.clone().lerp(siteNormal(40.34,-113.71),.89).normalize()],
  [drogueTime, 31.03-1.22, siteNormal(40.34,-113.71)],
  [340, 10-1.22, siteNormal(40.32,-113.59)],
  [mainTime, 3.428-1.22, siteNormal(40.35,-113.54)],
  [landingTime, 0, up]
];
function landingPoint(t) {
  const [a,b,u] = bracket(descent,t);
  return onGlobe(a[2].clone().lerp(b[2],u).normalize(),lerp(a[1],b[1],u));
}
const releasePlayback = [[0,0],[.21,12],[.34,70],[.52,900],[.84,coastDuration-1000],[1,coastDuration]];
const landingPlayback = [[0,0],[.28,75],[.39,drogueTime],[.68,mainTime],[.93,landingTime],[1,landingTime]];

function route(name,points,color) {
  const line = new T.Line(new T.BufferGeometry().setFromPoints(points),
    new T.LineBasicMaterial({color,transparent:true,opacity:.87}));
  line.name = name;
  return line;
}
function dot(color) {
  const geometry = new T.BufferGeometry().setFromPoints([new T.Vector3()]);
  const material = new T.PointsMaterial({size:6,sizeAttenuation:false,color,depthWrite:false});
  return new T.Points(geometry,material);
}
function lathe(profile,color) {
  const mesh = new T.Mesh(new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),48),
    new T.MeshStandardMaterial({color,roughness:.82,side:T.DoubleSide}));
  mesh.castShadow = true;
  return mesh;
}
function capsuleModel() {
  // Metres, shield forward (-Y). Section profiles are visual approximations.
  const capsule = new T.Group();
  capsule.name='Stardust sample return capsule';
  capsule.add(lathe([[0,-.19],[.10,-.175],[.27,-.11],[.405,-.03],[.405,0]],0x674630));
  capsule.add(lathe([[.405,0],[.397,.032],[.23,.24],[.12,.31],[0,.31]],0xc4b69f));
  capsule.add(lathe([[.404,-.015],[.405,-.012],[.405,.004]],0x433b34));
  capsule.add(lathe([[.126,.299],[.112,.314],[0,.314]],0x685b48));
  capsule.scale.setScalar(.001);
  return capsule;
}
function emptyCarrier() {
  // The NASA GLB joins SRC and spacecraft surfaces by material. A separate
  // undocked, closed-bus illustration avoids leaving a second capsule on its deck.
  const bus = new T.Group();
  bus.name='Stardust carrier without capsule';
  const gold=new T.MeshStandardMaterial({color:0xc7a363,metalness:.46,roughness:.5});
  const silver=new T.MeshStandardMaterial({color:0xbcc2bd,metalness:.42,roughness:.5});
  const solar=new T.MeshStandardMaterial({color:0x344d79,metalness:.35,roughness:.4});
  const seams=new T.MeshStandardMaterial({color:0x7c91a4,roughness:.5});
  function box(size,position,material) {
    const mesh=new T.Mesh(new T.BoxGeometry(...size),material);
    mesh.position.set(...position);mesh.castShadow=true;bus.add(mesh);
  }
  box([.66,.66,1.7],[0,0,0],gold);
  for(const side of [-1,1]) {
    box([.30,.075,.09],[side*.45,0,0],silver);
    box([1.85,.048,.70],[side*1.475,.012,0],solar);
    for(let j=0;j<8;j++)box([.011,.003,.69],[side*(.60+j*.24),.038,0],seams);
    for(const z of [-.23,0,.23])box([1.84,.003,.008],[side*1.475,.038,z],seams);
    box([1.85,.15,.045],[side*1.475,0,.39],silver);
  }
  box([.90,.88,.055],[0,0,.90],silver);
  const deck = new T.Mesh(new T.CylinderGeometry(.24,.25,.032,32),silver);
  deck.position.set(0,.345,-.35);bus.add(deck);
  const dish = lathe([[.026,0],[.10,.006],[.23,.036],[.30,.066]],0xdbd9c7);
  dish.position.set(0,.34,.42);bus.add(dish);
  bus.scale.setScalar(.001);
  return bus;
}
function smallDrogue() {
  const chute=new T.Group();
  chute.name='Stardust drogue';
  chute.add(lathe([[0,1.59],[.24,1.52],[.38,1.42]],0xe1daca));
  chute.add(lathe([[.39,1.36],[.415,1.27]],0xc9b393));
  const cords=[];
  for(let i=0;i<12;i++) {
    const a=2*Math.PI*i/12;
    cords.push(.415*Math.cos(a),1.27,.415*Math.sin(a),0,.31,0);
  }
  chute.add(new T.LineSegments(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(cords,3)),
    new T.LineBasicMaterial({color:0xbab3a4})));
  chute.scale.setScalar(.001);
  return chute;
}

export function makeStardustReturn(group,earth,craft) {
  const local = new T.Group();local.name='Stardust Earth return';group.add(local);
  const bus=emptyCarrier(),capsule=capsuleModel(),ground=createRecoveryGround('stardust');
  ground.getObjectByName('recovery-scrub').visible=false;
  const wake=createEntryWake(),drogue=smallDrogue(),canopy=createRecoveryCanopy('stardust');
  const canopyScale=.0073/canopy.group.userData.deployedSpan;
  canopy.group.name='Stardust main chute';canopy.group.scale.setScalar(canopyScale);
  wake.group.scale.setScalar(.001);
  const busLine=route('Stardust carrier flyby',busTrack.map(row=>row[1]),0x9ad4b0);
  const coastLine=route('Capsule approach',capsuleTrack.map(row=>row[1]),0x84c6e8);
  const entryLine=route('Capsule descent',Array.from({length:101},(_,i)=>landingPoint(i*landingTime/100)),0x84c6e8);
  const busDot=dot(0x9ad4b0),capsuleDot=dot(0xf1c886);
  local.add(bus,capsule,ground,wake.group,drogue,canopy.group,busLine,coastLine,entryLine,busDot,capsuleDot);
  let current,labels=[];
  function helpers(visible) {
    busLine.visible=coastLine.visible=busDot.visible=visible&&current==='return';
    entryLine.visible=capsuleDot.visible=visible;
  }
  function hide() {local.visible=false;current=null;labels=[];}
  function update(kind,p,context) {
    current=kind;local.visible=earth.visible=true;craft.visible=false;
    earth.position.copy(center);earth.quaternion.copy(orientation);earth.scale.setScalar(R);
    const coast=kind==='return',t=sample(coast?releasePlayback:landingPlayback,clamp(p,0,1));
    const duration=coast?coastDuration:landingTime;
    const at=coast?s=>trackPoint(capsuleTrack,s):landingPoint;
    const point=at(t),radial=point.clone().sub(center).normalize();
    const forward=at(Math.min(duration,t+.5)).sub(at(Math.max(0,t-.5))).normalize();
    const landed=!coast&&t>=landingTime;
    const mainDeployed=!coast&&t>=mainTime, drogueDeployed=!coast&&t>=drogueTime&&!mainDeployed;
    const parachute=mainDeployed?1:drogueDeployed?.6:0;
    const altitudeKm=landed?0:point.distanceTo(center)-R;
    const heat=coast?0:smoothstep(t,10,34)*(1-smoothstep(t,52,83));
    const state={kind,elapsedSeconds:t,durationSeconds:duration,time:iso(coast?releaseTime:entryTime,t),positionKm:point.toArray(),
      up:radial.toArray(),forward:forward.toArray(),altitudeKm,landed,heat,parachute,drogueDeployed,mainDeployed};
    bus.visible=coast;ground.visible=!coast&&altitudeKm<35;
    const aft=parachute?radial:forward.clone().negate();
    capsule.quaternion.setFromUnitVectors(up,aft);
    capsule.position.copy(point).addScaledVector(radial,parachute?.00019:0);
    capsuleDot.position.copy(point);drogue.visible=drogueDeployed;canopy.group.visible=mainDeployed;
    wake.group.visible=heat>.005;
    let aim=capsule.position.clone(),span=.00165;
    if(coast) {
      bus.position.copy(trackPoint(busTrack,t));
      const separation=point.clone().sub(bus.position),gap=separation.length();
      bus.quaternion.setFromUnitVectors(up,separation.normalize());
      busDot.position.copy(bus.position);
      // Blend from the coupled hardware to the SRC close-up as the bus recedes.
      const follow=smoothstep(gap,.006,.025);
      aim=bus.position.clone().lerp(point,.5+.5*follow);
      span=lerp(.005+Math.min(gap,.012)*.6,.00165,follow);
      state.spacecraft={positionKm:bus.position.toArray()};state.capsule={positionKm:point.toArray()};
      state.diverting=t>=900;state.phase=state.diverting?'Carrier diverts past Earth':'Capsule separates';
      const bounds=new T.Box3(new T.Vector3(-R,-2*R,-R),new T.Vector3(R,0,R));
      bounds.expandByPoint(point);bounds.expandByPoint(bus.position);
      state.overview={center:bounds.getCenter(new T.Vector3()).toArray(),extent:Math.max(...bounds.getSize(new T.Vector3()).toArray())};
      labels=[{text:'Stardust carrier · Earth flyby',point:bus.position.clone()},
        {text:'Return capsule · 81 cm',point:point.clone()}];
    } else {
      if(wake.group.visible) {
        wake.group.position.copy(capsule.position);wake.group.quaternion.copy(capsule.quaternion);
        wake.update(t/60,heat);
      }
      if(drogueDeployed) {
        drogue.position.copy(capsule.position);drogue.quaternion.copy(capsule.quaternion);
        aim.addScaledVector(radial,.0006);span=.0023;
      }
      if(mainDeployed) {
        const fill=smoothstep(t,mainTime,mainTime+4),collapse=landed?smoothstep(p,.93,1):0;
        canopy.group.position.copy(capsule.position).addScaledVector(radial,.00031+2*canopyScale-.00050*collapse);
        // The riser is cut at touchdown. The free lines settle with the fabric.
        canopy.group.position.x+=.0008*collapse;
        canopy.group.quaternion.setFromUnitVectors(up,radial);
        canopy.update(fill,collapse,-.00050*(1-collapse)/canopyScale);
        aim.addScaledVector(radial,(1-collapse)*canopyScale*1.45);
        aim.x+=collapse*canopyScale*.65;span=lerp(.009,.006,collapse);
      }
      state.phase=landed?(p>=.98?'Recovery team located the capsule by beacon 44 min later':'Touchdown · Utah Test and Training Range'):mainDeployed?'Main parachute descent':
        drogueDeployed?'Drogue parachute descent':'Heat-shield-first entry';
      labels=[{text:landed?'Capsule · Utah salt flats':mainDeployed?'7.3 m main parachute':
        drogueDeployed?'Drogue parachute':'Stardust sample return capsule',point:landed?capsule.position.clone():aim.clone()}];
    }
    if(context==='earth')labels.unshift({text:'Utah Test and Training Range',point:new T.Vector3()});
    helpers(context==='earth');
    state.displaySpanKm=span;state.cameraTarget=aim.toArray();
    return state;
  }
  hide();
  return {hide,helpers,update,labels:()=>labels};
}
