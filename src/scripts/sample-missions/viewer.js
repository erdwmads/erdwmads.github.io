import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {createMissionScene,disposeGraph} from './scenes.js';
import {missions} from './data.js';
import {durations,clampProgress} from './motion.js';
import {missionShot,cameraDamping} from './camera.js';
import {hasEarthContext} from './locations.js';
import {earthFlightShot} from './earth-scene.js';
import {createPresentation} from './presentation.js';
import {isProximity,proximityShot} from './proximity.js';
import {placeLabel} from './label-layout.js';

export function createViewer(host,{signal,onTick,onReady,onError}){
 const lifetime=new AbortController(),combined=AbortSignal.any([signal,lifetime.signal]);
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false,logarithmicDepthBuffer:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.92;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;host.prepend(renderer.domElement);
 const scene=new T.Scene();scene.background=new T.Color('#050d15');
 const studio=new RoomEnvironment(),pmrem=new T.PMREMGenerator(renderer),environment=pmrem.fromScene(studio,.07);studio.dispose();pmrem.dispose();
 scene.environment=environment.texture;scene.environmentIntensity=.28;
 scene.add(new T.HemisphereLight(0xbfd6e5,0x40332a,.45));
 const key=new T.DirectionalLight(0xffefcf,2.1);key.position.set(5,10,7);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-12;key.shadow.camera.right=12;key.shadow.camera.top=12;key.shadow.camera.bottom=-12;key.shadow.normalBias=.04;scene.add(key,key.target);
 const rim=new T.DirectionalLight(0x87c4ef,.85);rim.position.set(-6,4,-5);scene.add(rim);
 const camera=new T.PerspectiveCamera(38,1,.05,150),controls=new OrbitControls(camera,renderer.domElement);
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 controls.enableDamping=false;controls.dampingFactor=.12;controls.enablePan=false;controls.minDistance=3;controls.maxDistance=32;controls.maxPolarAngle=Math.PI*.86;
 const aerogel=host.closest?.('[data-sample-missions]')?.querySelector('[data-mission-aerogel]');
 const presentation=createPresentation(renderer,scene,camera);renderer.info.autoReset=false;
 const coarse=matchMedia('(pointer:coarse)');controls.enabled=!coarse.matches;
 let compiling=0,released=false;
 let alive=true,visible=true,frame=0,last=0,playing=false,world,mission='hayabusa2',stage=0,progress=0,context='earth',focus='both',version=0,autoCamera=true,contextLost=false,frames=0,reference='earth',cutaway=false;
 const insetCamera=new T.PerspectiveCamera(40,1,.1,1000000),inset=host.querySelector('[data-mission-inset]'),legend=host.querySelector('[data-mission-legend]');
 const targetInset=host.querySelector('[data-mission-inset-target]'),scaleBar=host.querySelector('[data-mission-scale]');
 const cache=new Map(),labelLayer=host.querySelector('[data-mission-labels]'),labelElements=Array.from({length:4},()=>{const s=document.createElement('span');labelLayer.append(s);return s;});
 const leaderElements=labelElements.map(()=>{const line=document.createElement('i');line.className='mission-leader';labelLayer.prepend(line);return line;});
 let width=0,height=0,ending=0;
 const resize=()=>{const r=host.getBoundingClientRect();if(!r.width||!r.height||width===r.width&&height===r.height)return;width=r.width;height=r.height;renderer.setSize(width,height,false);presentation.resize(width,height);camera.aspect=width/height;camera.updateProjectionMatrix();request();};
 const observer=new ResizeObserver(resize);observer.observe(host);
 function request(){if(alive&&visible&&!document.hidden&&!contextLost&&!frame)frame=requestAnimationFrame(draw);}
 function positionCamera(immediate=false,seconds=1/60){
  if(!world)return false;
  const kind=missions[mission].stages[stage].kind,shot=isProximity(kind)?proximityShot(world.proximity(),focus,camera.aspect):hasEarthContext(kind)?earthFlightShot(world.earth(),context,camera.aspect):missionShot(kind,progress,mission,camera.aspect,missions[mission].stages[stage].id),desired=new T.Vector3(...shot.position),aim=new T.Vector3(...shot.target);
  camera.up.set(...(shot.up||[0,1,0]));
  // OrbitControls caches its up-basis at construction; synchronize it when
  // changing from an inertial view to the vehicle's local vertical frame.
  controls._quat.setFromUnitVectors(camera.up,new T.Vector3(0,1,0));controls._quatInverse.copy(controls._quat).invert();
  camera.near=shot.near??.05;camera.far=shot.far??150;controls.minDistance=shot.minDistance??3;controls.maxDistance=shot.maxDistance??32;
  const alpha=immediate||reduced.matches?1:cameraDamping(seconds);
  camera.fov+=(shot.fov-camera.fov)*alpha;if(Math.abs(camera.fov-shot.fov)<.001)camera.fov=shot.fov;camera.updateProjectionMatrix();
  camera.position.lerp(desired,alpha);controls.target.lerp(aim,alpha);
  if(camera.position.distanceToSquared(desired)<.000001)camera.position.copy(desired);if(controls.target.distanceToSquared(aim)<.000001)controls.target.copy(aim);camera.lookAt(controls.target);
  return !camera.position.equals(desired)||!controls.target.equals(aim)||camera.fov!==shot.fov;
 }
 function setScene(){
  if(!world)return;
  const s=missions[mission].stages[stage],previous=isProximity(s.kind)&&focus!=='both'?(focus==='spacecraft'?world.proximity()?.position:world.proximity()?.targetPosition):context==='detail'&&hasEarthContext(s.kind)?world.earth()?.cameraTarget:null;world.update(s.kind,progress,s.id,context,focus,reference,cutaway);
  if(aerogel){aerogel.hidden=s.kind!=='comet-flyby';if(!aerogel.hidden)world.drawCaptureSection(aerogel,progress);}
  // Keep the camera in the vehicle's translating frame, including after manual orbit.
  if(previous){const delta=new T.Vector3(...(isProximity(s.kind)?(focus==='spacecraft'?world.proximity().position:world.proximity().targetPosition):world.earth().cameraTarget)).sub(new T.Vector3(...previous));camera.position.add(delta);controls.target.add(delta);}
  presentation.glow(context!=='earth'&&(['launch','cruise','return'].includes(s.kind)||s.kind==='landing'&&progress<.48));
  scene.background.set('#050d15');
  if(context!=='earth'&&s.kind==='landing')scene.background.lerp(new T.Color(mission==='hayabusa2'?'#09151d':'#728791'),T.MathUtils.smoothstep(progress,.30,.54));
  const f=world.earth();
  // The Utah recovery took place before sunrise. Ramp the inspection light down during descent.
  const night=mission==='stardust'&&s.kind==='landing'&&context==='detail'?1-T.MathUtils.smoothstep(f.altitudeKm,0,55):0;
  key.intensity=2.1-1.82*night;rim.intensity=.85-.61*night;scene.environmentIntensity=.28-.19*night;
  key.castShadow=!isProximity(s.kind)&&context==='detail';
  if(f&&context==='detail'){
   const target=new T.Vector3(...f.cameraTarget),size=f.displaySpanKm;key.position.copy(target).add(new T.Vector3(4,8,5).multiplyScalar(size));key.target.position.copy(target);key.target.updateMatrixWorld();
   key.shadow.camera.left=key.shadow.camera.bottom=-size*3;key.shadow.camera.right=key.shadow.camera.top=size*3;key.shadow.camera.near=size*.02;key.shadow.camera.far=size*30;key.shadow.normalBias=size*.002;key.shadow.camera.updateProjectionMatrix();
   if(f.altitudeKm<30){scene.background.set(s.kind==='launch'?'#789db5':mission==='stardust'?'#030711':'#8fa8b5');scene.fog=new T.FogExp2(scene.background,Math.max(0,1-f.altitudeKm/30)*.05);}else scene.fog=null;
  }else{key.position.set(5,10,7);key.target.position.set(0,0,0);key.target.updateMatrixWorld();key.shadow.camera.left=key.shadow.camera.bottom=-12;key.shadow.camera.right=key.shadow.camera.top=12;key.shadow.camera.near=.5;key.shadow.camera.far=500;key.shadow.normalBias=.04;key.shadow.camera.updateProjectionMatrix();scene.fog=null;}
  if(s.kind==='impact'||s.id==='touchdown-2'){
   key.target.position.set(0,0,7);key.position.set(-8,10,-3);key.target.updateMatrixWorld();key.shadow.camera.left=key.shadow.camera.bottom=-25;key.shadow.camera.right=key.shadow.camera.top=25;key.shadow.camera.near=.1;key.shadow.camera.far=90;key.shadow.normalBias=.018;key.shadow.camera.updateProjectionMatrix();
  }
  controls.maxPolarAngle=Math.PI*(context==='detail'&&['sample','impact','landing'].includes(s.kind)?.495:.94);
 }
 function setStage(index,p=0,transition=true){
  if(!world)return;if(transition)presentation.capture();stage=Math.max(0,Math.min(missions[mission].stages.length-1,index));progress=clampProgress(p);autoCamera=true;focus='both';context=missions[mission].stages[stage].kind==='return'?'earth':'detail';reference='earth';cutaway=false;ending=0;
  setScene();positionCamera(true);controls.update();last=0;request();
 }
 function aimInset(shot){insetCamera.position.set(...shot.position);insetCamera.near=shot.near;insetCamera.far=shot.far;insetCamera.fov=shot.fov;insetCamera.up.set(...(shot.up||[0,1,0]));insetCamera.lookAt(new T.Vector3(...shot.target));insetCamera.updateProjectionMatrix();insetCamera.updateMatrixWorld();}
 function renderInset(element,h){const r=element.getBoundingClientRect();renderer.setScissor(r.left-h.left,h.bottom-r.bottom,r.width,r.height);renderer.setViewport(r.left-h.left,h.bottom-r.bottom,r.width,r.height);renderer.clear();renderer.render(scene,insetCamera);}
 function drawInset(){
  // In the distance overview both bodies are dots at true scale, so each gets its own close-up.
  const f=world?.earth(),physical=world?.proximity(),active=!!f||!!physical&&physical.kind!=='flyby',overview=active&&!f&&focus==='both';inset.hidden=!active;targetInset.hidden=!overview;legend.hidden=!(physical&&focus==='both');if(!active)return;
  inset.querySelector('span').textContent=f?(context==='earth'?(f.kind==='launch'?'Launch vehicle · separate close-up':'Capsule · separate close-up'):'Earth context'):focus==='spacecraft'?'Target · separate close-up':'Probe · separate close-up';
  const shot=f?earthFlightShot(f,context==='earth'?'detail':'earth',1):proximityShot(physical,focus==='spacecraft'?'asteroid':'spacecraft',1);aimInset(shot);
  const anchors=f?[[0,-6371,0],f.positionKm]:[physical.targetPosition||[0,0,0],physical.position];
  ['target','vehicle'].forEach((name,i)=>{const label=inset.querySelector('[data-inset-'+name+']'),point=new T.Vector3(...anchors[i]).project(insetCamera);label.hidden=!f||context==='earth';label.textContent=i===0?(f?'Earth':physical.kind==='flyby'?'Earth':missions[mission].target):'Vehicle';label.style.left=Math.max(4,Math.min((point.x*.5+.5)*inset.clientWidth-14,inset.clientWidth-40))+'px';label.style.top=Math.max(4,Math.min((-point.y*.5+.5)*inset.clientHeight+7,inset.clientHeight-34))+'px';});
  const h=host.getBoundingClientRect(),savedViewport=new T.Vector4();renderer.getViewport(savedViewport);const fog=scene.fog,background=scene.background.clone();scene.fog=null;scene.background.set('#050d15');if(f||physical)world.contextHelpers(f?context==='detail':false);
  renderer.setScissorTest(true);const updateShadows=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;renderInset(inset,h);
  if(overview){aimInset(proximityShot(physical,'asteroid',1));renderInset(targetInset,h);}
  renderer.shadowMap.autoUpdate=updateShadows;renderer.setScissorTest(false);renderer.setViewport(savedViewport);scene.fog=fog;scene.background.copy(background);if(f||physical)world.contextHelpers(f?context==='earth':focus==='both');
 }
 // A scale bar at the midpoint's depth: true distances are readable even when both bodies are dots.
 function drawScale(rect){
  const physical=world?.proximity();scaleBar.hidden=!(physical&&focus==='both');if(scaleBar.hidden)return;
  const middle=new T.Vector3(...physical.targetPosition).add(new T.Vector3(...physical.position)).multiplyScalar(.5).applyMatrix4(camera.matrixWorldInverse);
  const pixelsPerKm=rect.height/(2*Math.max(1e-9,-middle.z)*Math.tan(camera.fov*Math.PI/360)),raw=110/pixelsPerKm,power=10**Math.floor(Math.log10(raw)),km=(raw/power>=5?5:raw/power>=2?2:1)*power;
  scaleBar.querySelector('i').style.width=Math.round(km*pixelsPerKm)+'px';scaleBar.querySelector('span').textContent=km<1?Math.round(km*1000)+' m':km.toLocaleString('en-US')+' km';
 }
 function draw(now){
  frame=0;if(!alive||!visible||document.hidden||contextLost)return;
  const seconds=last?Math.min(Math.max(0,now-last)/1000,.1):1/60;
  if(playing&&world){
   if(progress<1){if(last)progress+=(Math.max(0,now-last)/1000)/(durations[missions[mission].stages[stage].kind]||14);progress=Math.min(1,progress);}
   else{ending+=last?Math.max(0,now-last)/1000:0;if(ending>=1){if(stage<missions[mission].stages.length-1)setStage(stage+1,0);else playing=false;}}
   setScene();onTick({mission,stage,progress,playing});
  }
  last=now;
  const cameraMoving=autoCamera&&world?positionCamera(false,seconds):false;
  controls.dampingFactor=cameraDamping(seconds);
  controls.update();renderer.info.reset();presentation.render(now);drawInset();frames++;
  const labels=world?.labels()||[],rect=host.getBoundingClientRect(),occupied=[];drawScale(rect);
  // Labels stay above the motion callout; on narrow screens it spans nearly the whole width.
  const cue=host.querySelector('[data-mission-flight-cue]'),cueRect=cue&&!cue.hidden?cue.getBoundingClientRect():null,bounds={width:rect.width,height:cueRect?.height?Math.min(rect.height,cueRect.top-rect.top+39):rect.height};
  for(const overlay of host.querySelectorAll('[data-mission-inset],[data-mission-inset-target],[data-mission-scale],[data-mission-flight-cue],[data-mission-solar-context],[data-mission-site-map],[data-mission-legend]'))if(!overlay.hidden){const r=overlay.getBoundingClientRect();occupied.push({x:r.left-rect.left,y:r.top-rect.top,width:r.width,height:r.height});}
  labels.forEach((entry,i)=>{
   if(i>=4)return;
   const point=entry.point.clone().project(camera),label=labelElements[i],leader=leaderElements[i],kind=world.kind();
   label.textContent=entry.text;const x=(point.x*.5+.5)*rect.width,y=(-point.y*.5+.5)*rect.height;
   const outside=point.z>1||point.z<-1||x<0||x>rect.width||y<0||y>rect.height;
   label.hidden=leader.hidden=outside;
   if(outside&&(isProximity(kind)&&focus!=='both'||kind==='return'&&context==='detail')){
    const direction=entry.point.clone().applyMatrix4(camera.matrixWorldInverse),horizontal=Math.abs(direction.x)>=Math.abs(direction.y),arrow=horizontal?(direction.x<0?'←':'→'):(direction.y>0?'↑':'↓');
    const f=world.earth(),distance=f?new T.Vector3(...f.spacecraft.positionKm).distanceTo(new T.Vector3(...f.capsule.positionKm)):world.proximity().rangeKm;label.hidden=false;label.textContent=arrow+' '+entry.text.split(' · ')[0]+' · '+(distance<1?Math.round(distance*1000)+' m':distance.toLocaleString('en-US',{maximumFractionDigits:1})+' km');
    const box=placeLabel(direction.x<0?10:rect.width-label.offsetWidth-10,Math.min(rect.height*.7,bounds.height-label.offsetHeight-45),label.offsetWidth,label.offsetHeight,occupied,bounds);occupied.push(box);label.style.left=box.x+'px';label.style.top=box.y+'px';return;
   }
   const outward=kind==='collector'||kind==='launch'&&context==='detail';
   let right=outward?x>=rect.width*.5:x<rect.width*.6;const offset=Math.min(110,rect.width*.13),lw=label.offsetWidth,lh=label.offsetHeight;
   let lx=Math.min(Math.max(10,x+(right?offset:-offset-lw)),rect.width-lw-10);
   const dy=context==='earth'&&hasEarthContext(kind)?(i===0?55:i===1?-70:-120):['cruise','outbound','flyby','rendezvous','depart'].includes(kind)?(i===0?-60:40):kind==='return'?(i===0?-65:i===1?35:100):kind==='landing'?(i===0?-55:55):kind==='stow'?80:kind==='sample'?(i===0?40:-75):-50;
   let ly=Math.min(Math.max(12,y+dy),bounds.height-lh-45);
   if(['cruise','outbound'].includes(kind)){
    // Heliocentric chapters: set each label outward from the Sun, so the Sun, Earth, target and
    // probe labels spread around the orbits instead of piling up at the centre.
    const sun=new T.Vector3().project(camera),cx=(sun.x*.5+.5)*rect.width,cy=(-sun.y*.5+.5)*rect.height;
    let ux=x-cx,uy=y-cy;const length=Math.hypot(ux,uy);if(length<8){ux=-.55;uy=-.83;}else{ux/=length;uy/=length;}
    const reach=Math.min(92,rect.width*.12);right=ux>=0;
    lx=Math.min(Math.max(10,x+ux*reach-(right?0:lw)),rect.width-lw-10);ly=Math.min(Math.max(12,y+uy*reach-lh/2),bounds.height-lh-45);
   }
   if(!outside){const box=placeLabel(lx,ly,lw,lh,occupied,bounds);lx=box.x;ly=box.y;occupied.push(box);}
   label.style.left=lx+'px';label.style.top=ly+'px';
   const endX=right?lx:lx+lw,endY=ly+lh*.5,dx=endX-x,deltaY=endY-y;
   leader.style.left=x+'px';leader.style.top=y+'px';leader.style.width=Math.hypot(dx,deltaY)+'px';leader.style.transform='rotate('+Math.atan2(deltaY,dx)+'rad)';
  });
  for(let i=labels.length;i<4;i++)labelElements[i].hidden=leaderElements[i].hidden=true;
  if(playing||presentation.transitioning||cameraMoving)request();
 }
 function manual(){autoCamera=false;playing=false;last=0;onTick({mission,stage,progress,playing});}
 function zoom(factor){manual();const delta=camera.position.clone().sub(controls.target);delta.setLength(T.MathUtils.clamp(delta.length()*factor,controls.minDistance,controls.maxDistance));camera.position.copy(controls.target).add(delta);controls.update();request();}
 renderer.domElement.addEventListener('wheel',e=>{e.stopImmediatePropagation();if(e.ctrlKey||e.metaKey){e.preventDefault();zoom(Math.exp(T.MathUtils.clamp(e.deltaY,-100,100)*.0015));}},{capture:true,passive:false,signal:combined});
 controls.addEventListener('change',request);
 controls.addEventListener('start',manual);
 reduced.addEventListener('change',()=>{last=0;request();},{signal:combined});
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();contextLost=true;version++;playing=false;cancelAnimationFrame(frame);frame=0;onError(new Error('The 3D context was interrupted. Retry the view.'));},{signal:combined});
 async function load(id){
  if(!alive||contextLost)return;const ticket=++version;playing=false;last=0;
  if(!cache.has(id))cache.set(id,createMissionScene(id,combined));
  const pending=cache.get(id);let next;
  try{
   next=await pending;if(!alive||contextLost||ticket!==version)return;
   compiling++;
   try{await renderer.compileAsync(next.group,camera,scene);}
   finally{compiling--;if(!alive&&!compiling)releaseResources();}
   if(!alive||contextLost||ticket!==version)return;
   if(world){presentation.capture();scene.remove(world.group);}world=next;mission=id;scene.add(world.group);setStage(0,0,false);resize();onReady();
  }catch(error){if(!next&&cache.get(id)===pending)cache.delete(id);if(alive&&ticket===version)onError(error);}
 }
 resize();
 function releaseResources(){
  if(released||compiling)return;released=true;
  cache.forEach(p=>p.then(w=>disposeGraph(w.group)).catch(()=>{}));cache.clear();
  environment.dispose();key.shadow.map?.dispose();renderer.dispose();renderer.forceContextLoss();
 }
 return {load,select:setStage,
  rotate(key){manual();if(key==='ArrowLeft'||key==='ArrowRight')controls.rotateLeft((key==='ArrowLeft'?1:-1)*.14);else controls.rotateUp((key==='ArrowUp'?1:-1)*.14);request();},
  progress(p){progress=clampProgress(p);playing=false;last=0;ending=0;setScene();request();},
  play(value){playing=Boolean(value)&&!!world;if(playing&&stage===missions[mission].stages.length-1&&progress>=1)setStage(0,0);last=0;request();},
  visible(value){visible=value;last=0;if(!value){cancelAnimationFrame(frame);frame=0;}else request();},
  touch(value){controls.enabled=!coarse.matches||value;renderer.domElement.style.touchAction=value?'none':'pan-y';},
  action(action){if(action==='cutaway'){cutaway=!cutaway;setScene();request();onTick({mission,stage,progress,playing});return;}if(action==='frame-earth'||action==='frame-sun'){reference=action==='frame-sun'?'sun':'earth';presentation.capture();focus='both';autoCamera=true;setScene();positionCamera(true);controls.update();request();onTick({mission,stage,progress,playing});return;}if(['both','asteroid','spacecraft'].includes(action)){if(!isProximity(missions[mission].stages[stage].kind)||focus===action)return;presentation.capture();focus=action;autoCamera=true;setScene();positionCamera(true);controls.update();request();onTick({mission,stage,progress,playing});return;}if(action==='earth'||action==='detail'){if(!hasEarthContext(missions[mission].stages[stage].kind)||context===action)return;presentation.capture();context=action;autoCamera=true;setScene();positionCamera(true);controls.update();request();onTick({mission,stage,progress,playing});return;}if(action==='reset'){autoCamera=true;positionCamera(true);}else{zoom(action==='zoom-in'?.8:1.25);}controls.update();request();},
  get state(){return {mechanism:world?.mechanism?.(),mission,stage,progress,playing,context,focus,reference,cutaway,journey:world?.journey(),flyby:world?.flyby(),proximity:world?.proximity(),earth:world?.earth(),ready:!!world,visible,frames,transitioning:presentation.transitioning,camera:{fov:camera.fov,near:camera.near,far:camera.far,position:camera.position.toArray(),target:controls.target.toArray(),automatic:autoCamera,up:camera.up.toArray(),minDistance:controls.minDistance,maxDistance:controls.maxDistance},calls:renderer.info.render.calls,triangles:renderer.info.render.triangles};},
  dispose(){if(!alive)return;alive=false;lifetime.abort();cancelAnimationFrame(frame);observer.disconnect();controls.dispose();presentation.dispose();if(!compiling)releaseResources();renderer.domElement.remove();labelLayer.replaceChildren();}
 };
}
