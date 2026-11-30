import * as T from 'three';
import {createLaunchGround} from './earth-ground.js';
import {earthOrientation} from './earth-scene.js';
import {locationFor} from './locations.js';
import {sampleStardustAscent} from './stardust-tracks.js';

const radius = 6371;
const up = new T.Vector3(0, 1, 0);
const centre = new T.Vector3(0, -radius, 0);

// The event times and altitude come from the published Delta II flight plan.
// Downrange is an illustrative eastward arc, reaching orbital speed gradually.
function flightPoint(p) {
  const profile = sampleStardustAscent(p);
  const downrange = (7.8 / 3) * Math.max(0, profile.elapsedSeconds - 12) ** 3 / (597.3 - 12) ** 2;
  const angle = downrange / radius;
  const radial = new T.Vector3(Math.sin(angle), Math.cos(angle), 0);
  return {profile, radial, point: radial.clone().multiplyScalar(radius + profile.altitudeKm).add(centre)};
}

// Geometry is in metres. Stage dimensions and four GEMs follow the JPL launch kit, pp. 14–17.
function deltaII() {
  const vehicle = new T.Group();
  const core = new T.Group(), upper = new T.Group();
  core.name='Delta first stage';vehicle.add(core,upper);
  function section(parent, y, top, bottom, height, color) {
    const part = new T.Mesh(new T.CylinderGeometry(top, bottom, height, 32), new T.MeshStandardMaterial({color, roughness:.65}));
    part.position.y = y;
    part.castShadow = true;
    parent.add(part);
    return part;
  }
  const white = 0xe6e4dc, tank = 0x81b4ba, graphite = 0x343b40;
  section(core, .64, .46, .74, 1.28, graphite);
  section(core, 13.6, 1.2, 1.2, 25, tank);
  for (const y of [2.0, 8.5, 19.8, 25.8]) section(core,y,1.21,1.21,.18,white);
  section(core,26.65,1.2,1.2,1.1,tank);
  // A recessed, dark stage interface makes the break visible against the blue tank.
  section(core,27.205,1.13,1.13,.025,graphite);
  const lip=new T.Mesh(new T.TorusGeometry(1.16,.05,8,48),new T.MeshStandardMaterial({color:0xb8b7ad,metalness:.5,roughness:.55}));
  lip.position.y=27.23;lip.rotation.x=Math.PI/2;core.add(lip);
  const flame=new T.MeshBasicMaterial({color:0xffd8a5,transparent:true,opacity:.8,depthWrite:false});
  const boosters = Array.from({length:4}, (_,i)=>{
    const g = new T.Group(), a = (i + .5) * Math.PI/2;
    g.name='Delta solid motor '+(i+1);
    const direction=new T.Vector3(Math.cos(a),0,Math.sin(a));
    g.position.copy(direction).multiplyScalar(1.63);
    section(g,.65,.25,.40,.9,graphite);
    section(g,6.8,.5,.5,11.6,white);
    section(g,13,.12,.50,.8,white);
    const exhaust=new T.Mesh(new T.ConeGeometry(.27,3.8,18),flame);
    exhaust.position.y=-1.7;exhaust.rotation.z=Math.PI;g.add(exhaust);
    vehicle.add(g);
    return {g,direction,exhaust};
  });
  section(upper,26.55,.5,.82,.9,graphite);
  section(upper,29.5,1.2,1.2,5.1,white);
  section(upper,32.8,.46,.46,1.7,graphite);
  // Folded spacecraft envelope visible after fairing release.
  const bus = new T.Mesh(new T.BoxGeometry(.66,1.7,.66),new T.MeshStandardMaterial({color:0xb49b64,metalness:.45,roughness:.48}));
  bus.position.y=34.5;upper.add(bus);
  // Two hollow shells, hinged outward for illustration. Their pivots lie at the
  // skirt, so the nose opens first and the inside is visible as each half clears.
  const contour=[[1.2,0],[1.45,.70],[1.45,4.8],[.045,7.08]];
  const fairings=[-1,1].map(sign=>{
    const half=new T.Group();half.name='Delta fairing '+(sign<0?'port':'starboard');
    const pivot=sign*1.2;
    for(const inside of [false,true]){
      const path=contour.map(([r,y])=>new T.Vector2(r-(inside?.035:0),y));
      if(inside)path.reverse();
      const geo=new T.LatheGeometry(path,28,sign<0?Math.PI:0,Math.PI);
      geo.translate(-pivot,0,0);
      const shell=new T.Mesh(geo,new T.MeshStandardMaterial({color:inside?0xbfae88:white,roughness:.72}));
      half.add(shell);
    }
    half.position.set(pivot,32.05,0);vehicle.add(half);
    return {half,sign,pivot};
  });
  const plume = new T.Mesh(new T.ConeGeometry(.54,3.0,20),flame);
  plume.rotation.z=Math.PI;vehicle.add(plume);
  vehicle.scale.setScalar(.001);
  return {vehicle, set(t){
    // Relative display motion only. All transforms are evaluated from the clock
    // so a backward scrub reattaches the same pieces exactly.
    const boostAge=Math.max(0,t-66),coreAge=Math.max(0,t-272),shellAge=Math.max(0,t-284);
    for(const {g,direction,exhaust} of boosters){
      exhaust.visible=t<63.1;
      g.visible=boostAge<90;
      g.position.copy(direction).multiplyScalar(1.63+.58*boostAge);
      g.position.y=-.72*boostAge;
      g.rotation.set(direction.z*.018*boostAge,0,-direction.x*.018*boostAge);
    }
    core.visible=coreAge<120;
    core.position.set(-.11*coreAge,-1.45*coreAge,0);
    core.rotation.z=.006*coreAge;
    for(const {half,sign,pivot} of fairings){
      half.visible=shellAge<100;
      half.position.set(pivot+sign*.48*shellAge,32.05-.35*shellAge,0);
      half.rotation.z=-sign*.058*shellAge;
    }
    plume.visible=t<264||(t>=277.5&&t<597.3);
    plume.position.y=t>=277.5?24.60:-1.5;
    const close=T.MathUtils.smoothstep(t,301,339);
    let released;
    if(boostAge>2 && boostAge<24)released={text:'Spent solid motor',part:boosters[0].g,local:new T.Vector3(0,7,0)};
    if(coreAge>2 && coreAge<12)released={text:'Spent first stage',part:core,local:new T.Vector3(0,15,0)};
    if(shellAge>2 && shellAge<24)released={text:'Fairing half',part:fairings[0].half,local:new T.Vector3(-.3,3,0)};
    return {centreM:19.5+11.5*close,spanKm:.039-.024*close,released};
  }};
}

export function makeStardustLaunch(group,earth){
  const ground=createLaunchGround(), rocket=deltaII(), local=new T.Group();
  const pad=new T.Mesh(new T.BoxGeometry(.07,.0002,.08),new T.MeshStandardMaterial({color:0x949a97,roughness:1}));
  pad.receiveShadow=true;ground.add(pad);
  // A schematic utility tower and flame trench give the viewer a stationary
  // reference at SLC-17A. NASA photograph KSC-99PC-0153 shows the tower after rollback.
  const steel=new T.MeshStandardMaterial({color:0x696e70,roughness:.88});
  const tower=new T.Group();
  tower.position.set(-.010,0,-.005);
  ground.add(tower);
  const height=.038, width=.0038;
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,z])=>new T.Vector3(x*width/2,0,z*width/2));
  const braces=[];
  for(let i=0;i<4;i++){
    const a=corners[i], b=corners[(i+1)%4];
    const post=new T.Mesh(new T.BoxGeometry(.00032,height,.00032),steel);
    post.position.copy(a);post.position.y=height/2;tower.add(post);
    for(let j=0;j<8;j++){
      const y=j*height/8,next=(j+1)*height/8;
      braces.push(a.x,y,a.z,b.x,next,b.z,b.x,y,b.z,a.x,next,a.z,a.x,y,a.z,b.x,y,b.z);
    }
  }
  const lattice=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(braces,3));
  tower.add(new T.LineSegments(lattice,new T.LineBasicMaterial({color:0x849092})));
  for(const h of [.007,.016,.026,.035]){
    const platform=new T.Mesh(new T.BoxGeometry(width*1.45,.0004,width*1.25),steel);
    platform.position.y=h;tower.add(platform);
  }
  const trench=new T.Mesh(new T.BoxGeometry(.005,.0002,.032),new T.MeshStandardMaterial({color:0x434848,roughness:1}));
  trench.position.set(0,.00014,-.012);ground.add(trench);
  local.add(ground,rocket.vehicle);group.add(local);
  const points=Array.from({length:121},(_,i)=>flightPoint(i/120).point);
  const route=new T.Line(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color:0x87bfc9,transparent:true,opacity:.7}));
  const marker=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([0,0,0],3)),new T.PointsMaterial({color:0xe9c480,size:6,sizeAttenuation:false,depthTest:false}));
  local.add(route,marker);
  const orientation=earthOrientation(locationFor('stardust','launch'));
  let label;
  function helpers(overview){route.visible=marker.visible=overview;}
  return {hide(){local.visible=false;}, helpers, labels:()=>[label], update(p,context){
    local.visible=earth.visible=true;
    earth.scale.setScalar(radius);earth.position.copy(centre);earth.quaternion.copy(orientation);
    const {profile,radial,point}=flightPoint(p);
    const forward=flightPoint(Math.min(1,p+.0004)).point.sub(flightPoint(Math.max(0,p-.0004)).point).normalize();
    const frame=rocket.set(profile.elapsedSeconds);
    rocket.vehicle.position.copy(point);rocket.vehicle.quaternion.setFromUnitVectors(up,forward);
    const hardware=frame.released,cameraTarget=point.clone().addScaledVector(forward,frame.centreM*.001);
    label=context==='detail'&&hardware?{text:hardware.text,point:hardware.part.localToWorld(hardware.local)}:
      {text:profile.elapsedSeconds>=272?'Delta II · upper stage':'Delta II 7426',point:cameraTarget.clone()};
    ground.visible=profile.altitudeKm<5;
    marker.position.copy(point);helpers(context==='earth');
    return {kind:'launch',positionKm:point.toArray(),up:radial.toArray(),forward:forward.toArray(),
      displaySpanKm:frame.spanKm,cameraTarget:cameraTarget.toArray(),
      altitudeKm:profile.altitudeKm,elapsedSeconds:profile.elapsedSeconds,phase:profile.event};
  }};
}
