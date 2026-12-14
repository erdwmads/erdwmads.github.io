import {preview as showPreview} from '../scene-preview.js';
import {flybyEventNote,rangeMotion,updateFlightCues} from './flight-cues.js';
import {createElement,Play,Pause,ArrowLeft,ArrowRight,ZoomIn,ZoomOut,RotateCcw,Hand} from 'lucide';
import {missions} from './data.js';
import {updateStory} from './story.js';
import {isProximity,physicalSizes} from './proximity.js';
import {locationFor,hasEarthContext} from './locations.js';
import {phaseLabel,clampProgress} from './motion.js';
import {viewFromViewer,parseViewHash,viewURL,readSession,writeSession,restoreView} from './view-state.js';
let leave=()=>{};
function enter(){
 const root=document.querySelector('[data-sample-missions]');if(!root||root.dataset.initialized)return;leave();root.dataset.initialized='true';
 const abort=new AbortController(),{signal}=abort,el=n=>root.querySelector('[data-mission-'+n+']'),reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const coarse=matchMedia('(pointer:coarse)');
 const overview=root.querySelector('.mission-story'), overviewReturn=el('overview-return'), recoveryNote=el('recovery-note');
 const notebook=el('notebook');
 if(!notebook.hasAttribute('data-initialized')){
  notebook.open=!matchMedia('(max-width:960px)').matches;
  notebook.setAttribute('data-initialized','');
 }
 const selector=root.querySelector('.mission-selector'),stackedTabs=matchMedia('(max-width:25.5em)');
 const orientTabs=()=>selector.setAttribute('aria-orientation',stackedTabs.matches?'vertical':'horizontal');
 orientTabs();stackedTabs.addEventListener('change',orientTabs,{signal});
 const icons={play:Play,previous:ArrowLeft,next:ArrowRight,'zoom-in':ZoomIn,'zoom-out':ZoomOut,reset:RotateCcw,hand:Hand};
 root.querySelectorAll('[data-mission-icon]').forEach(host=>host.replaceChildren(createElement(icons[host.dataset.missionIcon],{'aria-hidden':'true'})));
 let viewer,starting=false,visible=false,mission='hayabusa2',stage=0,progress=0,playing=false,ready=false,lastStatus='',disposed=false;
 let shareVersion=0;
 let storage;try{storage=window.sessionStorage;}catch{}
 const saved=readSession(storage),linked=parseViewHash(location.hash);
 mission=linked?.mission||saved.active;let pending=linked||saved.views[mission];
 if(pending){stage=missions[mission].stages.findIndex(s=>s.id===pending.chapter);progress=pending.progress;}
 function remember(){
  const state=ready&&viewer?.state.mission===mission?viewFromViewer(viewer.state):pending||viewFromViewer({mission,stage,progress});
  if(state)saved.views[mission]=state;saved.active=mission;writeSession(storage,saved);
 }
 function clearShare(){shareVersion++;el('share-manual').hidden=true;el('share-status').textContent='';action('copy').disabled=!ready;}
 const action=n=>root.querySelector('[data-mission-action="'+n+'"]');
 function touchMode(active){
  action('touch').setAttribute('aria-pressed',String(active));action('touch').setAttribute('aria-label',active?'Done: return to page scrolling':'Explore: enable model rotation and pinch zoom');el('touch-label').textContent=active?'Done':'Explore';
  el('viewport').toggleAttribute('data-touch-active',active);viewer?.touch(active);el('hint').textContent=coarse.matches?(active?'Drag to rotate · pinch to zoom · inspection pauses playback':'Tap Explore to rotate · inspection pauses playback'):'Drag to orbit · Ctrl/⌘ + scroll to zoom · inspection pauses playback';
 }
 function busy(value,message='Preparing the mission model…'){
  if(value){
   el('range').textContent='Preparing trajectory…';
   for(const name of ['utc','dimensions','trajectory-source','range-direction','range-summary','speed-earth','speed-relative','speed-sun','frame-summary','frame-explanation','journey-range','journey-time','journey-note','solar-target-name','solar-next'])el(name).textContent='';
   el('trajectory-source').removeAttribute('href');
   for(const name of ['range-line','vector-earth','vector-relative','vector-sun','solar-earth-orbit','solar-target-orbit'])el(name).removeAttribute('d');
   for(const attr of ['cx','cy'])el('range-dot').removeAttribute(attr);
   for(const name of ['solar-earth','solar-target'])el(name).removeAttribute('transform');
  }
  ready=!value;root.dataset.ready=String(ready);el('loading').hidden=!value;el('loading').querySelector('span').textContent=message;
  root.querySelectorAll('[data-mission-progress], [data-mission-action]').forEach(c=>{if(!['retry','previous','next'].includes(c.dataset.missionAction))c.disabled=value;});
  action('previous').disabled=stage===0;action('next').disabled=stage===missions[mission].stages.length-1;
 }
 // The chapter strip scrolls sideways: fade whichever edge has more chapters beyond it, and show the position.
 function stripUI(){
  const strip=el('chapters'),max=strip.scrollWidth-strip.clientWidth,edges=[];
  if(strip.scrollLeft>2)edges.push('start');if(strip.scrollLeft<max-2)edges.push('end');
  const overflow=edges.join(' ');if(strip.dataset.overflow!==overflow)strip.dataset.overflow=overflow;
 }
 el('chapters').addEventListener('scroll',stripUI,{signal,passive:true});
 // Chromium does not scroll a partly visible element on keyboard focus, so bring a focused chapter inside the
 // strip's scroll-padding (src/styles/folio/components/sample-missions.css), clear of the edge fades. Pointer focus is left to chapterUI's centring.
 el('chapters').addEventListener('focusin',e=>{const b=e.target.closest?.('button');if(b?.matches(':focus-visible'))b.scrollIntoView({block:'nearest',inline:'nearest',behavior:reduced.matches?'instant':'smooth'});},{signal});
 const stripObserver=new ResizeObserver(()=>centerChapter());stripObserver.observe(el('chapters'));signal.addEventListener('abort',()=>stripObserver.disconnect(),{once:true});
 // Scroll the current chapter to the middle of the strip. On entry this waits for the first frame, so
 // initialising the page does not force a layout during module evaluation; a later change cancels it.
 let centerFrame=0;
 function centerChapter(defer){
  cancelAnimationFrame(centerFrame);centerFrame=0;
  if(defer){centerFrame=requestAnimationFrame(()=>{centerFrame=0;if(!disposed)centerChapter();});return;}
  // A chapter that has keyboard focus stays in view: the viewer can become ready while the reader tabs along the strip.
  // Only the strip scrolls: scrollIntoView would also move the page back to it.
  const focused=el('chapters').querySelector(':focus-visible');if(focused){const strip=el('chapters'),r=focused.getBoundingClientRect(),sr=strip.getBoundingClientRect(),pad=parseFloat(getComputedStyle(strip).scrollPaddingLeft);if(r.left<sr.left+pad)strip.scrollLeft+=r.left-sr.left-pad;else if(r.right>sr.right-pad)strip.scrollLeft+=r.right-sr.right+pad;stripUI();return;}
  const activeChapter=el('chapters').querySelector('[aria-current=step]');if(activeChapter){const strip=el('chapters'),r=activeChapter.getBoundingClientRect(),sr=strip.getBoundingClientRect();strip.scrollTo({left:strip.scrollLeft+r.left-sr.left-(sr.width-r.width)/2,behavior:reduced.matches?'instant':'smooth'});}stripUI();
 }
 const scales={collector:'Sample vault · illustrative mechanism',launch:'Launch · physical vehicle scale',cruise:'Solar cruise · bodies not to scale',flyby:'Earth-centered flyby · source trajectory',outbound:'Onward transfer · bodies not to scale','comet-flyby':'Mapped terrain (warm grey) · Ellipsoid estimate (slate blue)',rendezvous:'Asteroid vicinity',sample:'Local surface · illustrative terrain',impact:'SCI experiment · illustrative terrain',stow:'Spacecraft mechanism',depart:'Asteroid departure',return:'Capsule release · physical vehicle scale',landing:'Entry and landing · physical vehicle scale'};
 function chapterUI(deferCentering){
  const m=missions[mission],s=m.stages[stage],position=String(stage+1).padStart(2,'0')+' / '+String(m.stages.length).padStart(2,'0');el('number').textContent=position;el('chapter-position').textContent=position;
  root.dataset.activeMission=mission;root.dataset.activeChapter=s.id;
  showPreview(el('viewport').querySelector('[data-scene-poster]'),s.id==='launch'?(mission==='hayabusa2'?'missions':'missions-'+mission):null);
  el('date').textContent=s.date;el('title').textContent=s.title;el('description').textContent=s.description;el('detail').textContent=s.detail;el('source').textContent=s.sourceLabel;el('source').href=s.source;
  if(s.afterLanding){
   recoveryNote.querySelector('span').textContent=s.afterLanding.text;
   const citation=recoveryNote.querySelector('a');
   citation.href=s.afterLanding.source;citation.textContent=s.afterLanding.label;
  }
  const extraSource=el('additional-source');
  extraSource.hidden=!s.additionalSource;
  if(s.additionalSource){extraSource.href=s.additionalSource;extraSource.textContent=s.additionalSourceLabel;}
  else{extraSource.removeAttribute('href');extraSource.textContent='';}
  const purposes={launch:'From the launch site to Earth escape.',cruise:'First solar leg: leave Earth, then return for gravity assist.',flyby:'The same encounter in two reference frames — Earth bends the path; its motion changes the solar speed.',outbound:'Second solar leg: leave the Earth encounter and catch '+m.target+'.',rendezvous:'Arrival and station-keeping near '+m.target+'. The range is measured from its centre.',sample:mission==='hayabusa2'?(s.id==='touchdown-2'?'Collect material from a site reached by SCI ejecta.':'Touch the surface with the full sampler horn, collect grains, then back away.'):'Descend to Nightingale, collect with nitrogen through TAGSAM, then back away.',impact:'Create fresh ejecta for the second touchdown, about 22 m from the crater centre.',stow:'Retain the sampling head in the return capsule, then withdraw the arm.',depart:'Track the changing distance from '+m.target+' as the spacecraft begins its journey back to Earth.',return:'Two paths: the capsule continues toward Earth; the spacecraft diverts to miss it.',landing:'Enter the atmosphere, deploy the parachute, then touch down in the recovery region.'};el('purpose').textContent=s.purpose||purposes[s.kind];
  el('site-map').hidden=mission!=='hayabusa2'||!(s.kind==='impact'||s.id==='touchdown-2');action('cutaway').hidden=mission!=='hayabusa2'||s.kind!=='sample';
  el('scene').textContent=scales[s.kind];if(!ready){el('range').textContent=root.dataset.ready==='error'?'Trajectory view unavailable':'Preparing trajectory…';el('utc').textContent='';}
  el('context').hidden=!hasEarthContext(s.kind);if(hasEarthContext(s.kind)){const site=locationFor(mission,s.kind);el('location').textContent=site.label;el('location').href=site.source;el('location-note').textContent=site.type==='Recovery region'?'Regional locator · not an exact touchdown pin':site.type==='Landing site'?'Postflight landing site · rounded coordinates':'Launch-site locator';}
  updateStory(root,m,stage);
  el('chapters').querySelectorAll('[data-mission-stage]').forEach(b=>{if(Number(b.dataset.missionStage)===stage)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});
  centerChapter(deferCentering);
  action('previous').disabled=stage===0;action('next').disabled=stage===m.stages.length-1;
  el('samples').href=m.targetId?'#observe=1&view=sample&material='+m.targetId:'#planetary-title';
  el('sample-label').textContent=m.targetId?'Inspect the '+m.target+' sample':'Compare Ryugu, Bennu and Orgueil';
 }
 function controlsUI(){
  const kind=missions[mission].stages[stage].kind;
  const current=ready?viewer?.state:null;
  const state=current?.mission===mission&&current.stage===stage?current:null;
  recoveryNote.hidden=!(state?.earth?.landed && progress===1 && missions[mission].stages[stage].afterLanding);
  const near=state?.proximity, motion=near?rangeMotion(near):null;
  el('physical').hidden=!near||!isProximity(kind);
  el('range-chart').hidden=!near||!['rendezvous','depart','comet-flyby'].includes(kind);
  el('frame').hidden=!state?.flyby;
  el('journey-info').hidden=!state?.journey;
  action('detail').textContent=['return','landing'].includes(kind)?'Capsule close-up':'Vehicle close-up';if(hasEarthContext(kind)){const overview=state?.context!=='detail';action('earth').setAttribute('aria-pressed',String(!!state&&overview));action('detail').setAttribute('aria-pressed',String(!!state&&!overview));if(state)el('scene').textContent=overview?'Earth overview · position markers':mission==='hayabusa2'&&kind==='landing'?'Physical capsule size · parachute span illustrative':'Physical vehicle scale · terrain illustrated';}
  if(kind==='launch'&&mission==='stardust')el('scene').textContent='Flight-plan altitude · downrange and hardware illustrated';
  if(kind==='collector')el('scene').textContent='Isolated mechanism · hinge angles illustrated';
  if(isProximity(kind)&&state?.proximity){
   const v=state.proximity,m=physicalSizes[mission];
   el('range').textContent=v.rangeKm.toLocaleString('en-US',{maximumFractionDigits:2})+' km from '+v.target+' centre';
   el('utc').textContent=v.time.slice(0,19).replace('T',' ')+' UTC';
   const dimensions=kind==='flyby'?'12,742 km Earth diameter':kind==='comet-flyby'?'5.36 km maximum model extent':'~'+m.diameterM+' m asteroid diameter';
   el('dimensions').textContent=m.spanM+' m spacecraft span · '+dimensions;
   if(v.dataKind==='mission-prediction')el('range').textContent+=' · predicted path';
   el('trajectory-source').textContent=v.sourceLabel;el('trajectory-source').href=v.source;
   for(const name of ['both','asteroid','spacecraft'])action(name).setAttribute('aria-pressed',String(state.focus===name));
   if(kind!=='flyby'){
    const base=kind==='comet-flyby'?scales[kind]:state.focus==='both'?'Physical sizes and distances · dots mark positions':state.focus==='asteroid'?'Target close-up · camera zoom only':'Spacecraft close-up · camera zoom only';
    const caption=base+(state.focus==='both'?' · Close-ups enlarged separately':'');
    if(el('scene').textContent!==caption)el('scene').textContent=caption;
   }
  }
  if(state?.proximity&&['rendezvous','depart','comet-flyby'].includes(kind)){const v=state.proximity,h=v.rangeHistory,min=Math.min(...h),max=Math.max(...h),height=Math.max(.0001,max-min),point=(r,p)=>[12+p*336,56-(r-min)/height*46];el('range-line').setAttribute('d',h.map((r,i)=>(i?'L':'M')+point(r,v.rangeProgress?.[i]??i/(h.length-1)).join(' ')).join(' '));const dot=point(v.rangeKm,progress);el('range-dot').setAttribute('cx',dot[0]);el('range-dot').setAttribute('cy',dot[1]);el('range-direction').textContent=kind==='comet-flyby'&&Math.abs(progress-.5)<.001?'Closest approach to '+v.target:motion.arrow+motion.label;el('range-summary').textContent='Start '+h[0].toFixed(2)+' km → now '+v.rangeKm.toFixed(2)+' km → end '+h.at(-1).toFixed(2)+' km';}
  action('cutaway').setAttribute('aria-pressed',String(state?.cutaway||false));
  if(kind==='sample'&&mission==='hayabusa2')el('scene').textContent=state?.cutaway?'Sampler cutaway · inside the horn':'Complete sampler horn · local surface';
  if(state?.journey){const j=state.journey;el('journey-time').textContent=j.time.slice(0,19).replace('T',' ')+' UTC';el('journey-range').textContent=(j.rangeToEarthKm/1e6).toFixed(2)+' million km to Earth · '+(j.rangeToTargetKm/1e6).toFixed(2)+' million km to '+j.targetName;el('journey-note').textContent='Blue: complete Earth reference orbit. Muted gold: complete asteroid reference orbit. Bright gold: travelled flight path; ring: chapter destination. Bodies enlarged. '+(kind==='cruise'?'Begins after injection; ends at the incoming flyby boundary.':'Begins at the outgoing flyby boundary; the next close-up uses the mission approach solution.');el('scene').textContent='Solar-system view · fixed ecliptic orientation';}
  if(state?.flyby){const f=state.flyby,sun=state.reference==='sun';action('frame-earth').setAttribute('aria-pressed',String(!sun));action('frame-sun').setAttribute('aria-pressed',String(sun));el('frame-explanation').textContent=sun?'Earth moves around the Sun. The scene adds free velocity vectors head-to-tail: Earth’s velocity (blue) + probe / Earth (gold) = probe / Sun (green). The changed direction produces a different solar speed.':'Relative to Earth, the incoming and outgoing directions differ. Far from Earth the speeds are nearly equal; speed rises near closest approach and falls again afterward.';
   const norm=v=>Math.hypot(...v),ev=norm(f.earthVelocityKmS),rx=f.relativeVelocityKmS.reduce((v,x,i)=>v+x*f.earthVelocityKmS[i]/ev,0),ry=Math.sqrt(Math.max(0,f.speedEarthKmS**2-rx**2)),scale=160/Math.max(ev,ev+rx,f.speedSunKmS);const origin=[22,108],end=[22+ev*scale,108],sum=[22+(ev+rx)*scale,108-ry*scale];const path=(a,b)=>'M'+a.join(' ')+' L'+b.join(' ');el('vector-earth').setAttribute('d',path(origin,end));el('vector-relative').setAttribute('d',path(end,sum));el('vector-sun').setAttribute('d',path(origin,sum));
   el('speed-earth').textContent=ev.toFixed(3)+' km/s';el('speed-relative').textContent=f.speedEarthKmS.toFixed(3)+' km/s';el('speed-sun').textContent=f.speedSunKmS.toFixed(3)+' km/s';const [a,b]=f.endpoints;const hours=(Date.parse(b.time)-Date.parse(a.time))/3600000;el('frame-summary').textContent='This '+hours.toFixed(0)+'-hour window: solar speed '+a.speedSunKmS.toFixed(3)+' → '+b.speedSunKmS.toFixed(3)+' km/s; Earth-relative speed '+a.speedEarthKmS.toFixed(3)+' → '+b.speedEarthKmS.toFixed(3)+' km/s.';el('scene').textContent=(sun?'Sun-relative':'Earth-relative')+' encounter · source vectors';}
  updateFlightCues(root,state,kind,mission,missions[mission].target);
  el('progress').value=Math.round(progress*1000);el('percent').textContent=Math.floor(progress*100)+'%';
  el('percent-short').textContent=Math.floor(progress*100)+'%';el('play-short').textContent=playing?'Pause':'Play';
  const label=playing?'Pause mission':'Play mission';action('play').setAttribute('aria-label',label);if(el('play-label').textContent!==label){el('play-label').textContent=label;action('play').querySelector('[data-mission-icon]').replaceChildren(createElement(playing?Pause:Play,{'aria-hidden':'true'}));}
  action('play').setAttribute('aria-pressed',String(playing));
  if(!state){
   const m=missions[mission],chapter=m.stages[stage].label,failed=root.dataset.ready==='error';
   const preview=kind==='launch'&&el('viewport').querySelector('[data-scene-poster]')?.dataset.scenePoster==='';
   el('scene').textContent=failed?m.title+' · 3D view unavailable':preview?'Mission preview · '+m.title:'Preparing '+m.title+' · '+chapter;
   el('announcement').textContent='';lastStatus=failed?'Trajectory view unavailable':'Preparing trajectory…';
   el('status').textContent=lastStatus;el('progress').setAttribute('aria-valuetext',chapter+' · '+lastStatus);
   return;
  }
  const event=state?.flyby?.closestApproach,phase=phaseLabel(kind,progress,mission,event);
  const spokenPhase=[state?.earth?.phase||phase,flybyEventNote(progress,event)].filter(Boolean).join(' · ');
  el('status').setAttribute('aria-live',playing?'off':'polite');const announcement=playing?missions[mission].stages[stage].label+' · '+spokenPhase:'';if(el('announcement').textContent!==announcement)el('announcement').textContent=announcement;const flight=state?.earth,radial=near?near.rangeRateKmS*1000:0,status=state?.mechanism || (flight?flight.phase+' · Model altitude '+(flight.altitudeKm<1?Math.round(flight.altitudeKm*1000)+' m':flight.altitudeKm.toLocaleString('en-US',{maximumFractionDigits:1})+' km')+' · T+ '+Math.floor(flight.elapsedSeconds/60)+'m '+Math.floor(flight.elapsedSeconds%60)+'s':near&&kind==='comet-flyby'?phase+' · '+Math.hypot(...near.velocity).toFixed(1)+' km/s relative to Wild 2':near&&kind!=='flyby'?motion.label+' · radial speed '+Math.abs(radial).toFixed(3)+' m/s'+(kind==='depart'?' · next destination: Earth':' · source approach / station-keeping'):phase);el('progress').setAttribute('aria-valuetext',missions[mission].stages[stage].label+', '+Math.floor(progress*100)+'% — '+status);if(lastStatus!==status){el('status').textContent=status;lastStatus=status;}
 }
 function animateChapter(){if(!reduced.matches){root.querySelector('.mission-copy').getAnimations().forEach(a=>a.cancel());root.querySelector('.mission-copy').animate([{opacity:.25,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:240,easing:'ease-out'});}}
 function select(index,p=0){
  clearShare();
  pending=null;stage=Math.max(0,Math.min(missions[mission].stages.length-1,index));progress=clampProgress(p);playing=false;if(ready){viewer.play(false);viewer.select(stage,progress);}chapterUI();controlsUI();animateChapter();remember();
 }
 function setProgress(p){if(!ready)return;clearShare();progress=clampProgress(p);playing=false;viewer.progress(progress);controlsUI();remember();}
 function error(){playing=false;touchMode(false);busy(true,'The 3D view could not load. Explore the chapters and mission sources below.');root.dataset.ready='error';controlsUI();el('range').textContent='Trajectory view unavailable';action('retry').hidden=false;}
 async function start(){
  if(starting||viewer||disposed)return;starting=true;busy(true);controlsUI();
  try{
   const {createViewer}=await import('./viewer.js');if(signal.aborted)return;
   viewer=createViewer(el('viewport'),{signal,onReady:()=>{if(disposed)return;const restore=pending||viewFromViewer({mission,stage,progress});busy(false);action('retry').hidden=true;restoreView(viewer,restore);pending=null;playing=false;chapterUI();controlsUI();remember();viewer.visible(visible&&!document.hidden);},
    onError:error,onTick:state=>{if(disposed||!ready||state.mission!==mission)return;const changed=stage!==state.stage;stage=state.stage;progress=state.progress;playing=state.playing;if(changed){chapterUI();animateChapter();}controlsUI();}});
   touchMode(false);await viewer.load(mission);
  }catch(e){if(!signal.aborted){console.error(e);error();}}finally{starting=false;}
 }
 function missionUI(id){
  overviewReturn.hidden=true;
  root.querySelectorAll('[data-mission]').forEach(b=>{const active=b.dataset.mission===id;b.setAttribute('aria-selected',String(active));b.tabIndex=active?0:-1;});
  root.querySelector('#mission-player').setAttribute('aria-labelledby','mission-tab-'+id);
  el('chapters').replaceChildren(...missions[id].stages.map((s,i)=>{const b=document.createElement('button');b.type='button';b.dataset.missionStage=i;const number=document.createElement('span');number.textContent=String(i+1).padStart(2,'0');b.append(number,document.createTextNode(s.label));return b;}));
 }
 async function choose(id,view){
  if(!Object.hasOwn(missions,id)||id===mission)return;touchMode(false);clearShare();remember();mission=id;pending=view||saved.views[id];stage=pending?missions[id].stages.findIndex(s=>s.id===pending.chapter):0;progress=pending?.progress||0;playing=false;
  el('share-manual').hidden=true;el('share-status').textContent='';
  missionUI(id);busy(true);chapterUI();controlsUI();if(viewer)await viewer.load(id);else await start();
 }
 async function copyView(){
  const url=viewURL(location.href,viewFromViewer(viewer?.state));if(!url)return;
  const ticket=++shareVersion;action('copy').disabled=true;el('share-manual').hidden=true;
  try{await navigator.clipboard.writeText(url);if(!disposed&&ticket===shareVersion)el('share-status').textContent='View link copied. It opens paused.';}
  catch{if(!disposed&&ticket===shareVersion){el('share-status').textContent='Copy unavailable. Select and copy the link below.';el('share-url').value=url;el('share-manual').hidden=false;el('share-url').focus();el('share-url').select();}}
  finally{if(!disposed&&ticket===shareVersion)action('copy').disabled=!ready;}
 }
 function restoreHash(){
  const view=parseViewHash(location.hash);if(!view)return;clearShare();
  if(view.mission!==mission){choose(view.mission,view);return;}
  pending=view;stage=missions[mission].stages.findIndex(s=>s.id===view.chapter);progress=view.progress;playing=false;
  if(ready){restoreView(viewer,view);pending=null;}chapterUI();controlsUI();remember();
 }
 window.addEventListener('hashchange',restoreHash,{signal});
 root.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.dataset.mission){choose(b.dataset.mission);return;}
  if(b===overviewReturn){
   overview.open=true;overviewReturn.hidden=true;
   const chapter=overview.querySelector('[aria-current="step"]');
   chapter.focus({preventScroll:true});chapter.scrollIntoView({block:'center',behavior:'instant'});
   return;
  }
  if(b.hasAttribute('data-mission-stage')){
   select(Number(b.dataset.missionStage));
   if(overview.contains(b)&&matchMedia('(max-width:960px)').matches){
    overview.open=false;overviewReturn.hidden=false;
    el('title').focus({preventScroll:true});
    el('title').scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});
   }
   return;
  }
  const a=b.dataset.missionAction;
  if(a==='copy'){copyView();return;}
  if(a==='closest-approach'){setProgress(viewer.state.flyby.closestApproach.progress);return;}
  if(a)clearShare();
  if(a==='play'){playing=!playing;viewer.play(playing);controlsUI();}
  else if(a==='previous'||a==='next')select(stage+(a==='next'?1:-1));
  else if(a==='touch')touchMode(b.getAttribute('aria-pressed')!=='true');
  else if(a==='retry'){viewer?.dispose();viewer=undefined;starting=false;if(document.activeElement===action('retry'))el('viewport').focus({preventScroll:true});action('retry').hidden=true;start();}
  else if(a){viewer?.action(a);controlsUI();}
  if(a)remember();
 },{signal});
 el('progress').addEventListener('input',e=>setProgress(Number(e.target.value)/1000),{signal});
 root.querySelector('.mission-selector').addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey)return;
  const verticalKey=e.key==='ArrowUp'||e.key==='ArrowDown';
  if(verticalKey&&!stackedTabs.matches)return;
  if(!verticalKey&&!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
  e.preventDefault();const ids=Object.keys(missions),step=e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1;
  const next=e.key==='Home'?0:e.key==='End'?ids.length-1:(ids.indexOf(mission)+step+ids.length)%ids.length;
  choose(ids[next]);root.querySelector('[data-mission="'+ids[next]+'"]').focus();
 },{signal});
 el('viewport').addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey)return;
  if(/^Arrow(Left|Right|Up|Down)$/.test(e.key)&&e.target===el('viewport')&&ready){e.preventDefault();viewer.rotate(e.key);}
  if(e.code==='Space'&&e.target===el('viewport')&&ready){e.preventDefault();playing=!playing;viewer.play(playing);controlsUI();}
  if(e.key==='Escape'){playing=false;viewer?.play(false);controlsUI();touchMode(false);}
 },{signal});
 coarse.addEventListener('change',()=>touchMode(false),{signal});
 // Explore (touch-action:none) ends once the viewer is mostly scrolled away, so a later swipe on it scrolls the page.
 const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(entries[0].intersectionRatio<.5&&el('viewport').hasAttribute('data-touch-active'))touchMode(false);if(visible)start();viewer?.visible(visible&&!document.hidden);},{threshold:[0,.5]});
 observer.observe(el('viewport'));
 const displayObserver=new IntersectionObserver(entries=>document.documentElement.toggleAttribute('data-mission-in-view',entries[0].isIntersecting));displayObserver.observe(root);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)remember();viewer?.visible(visible&&!document.hidden);},{signal});
 reduced.addEventListener('change',()=>{if(reduced.matches){playing=false;viewer?.play(false);controlsUI();}},{signal});
 const api={choose,select,setProgress,get state(){return ready?viewer.state:{mission,stage,progress,playing,ready:false};}};window.sampleMissions=api;
 missionUI(mission);touchMode(false);busy(true);chapterUI(true);controlsUI();
 // A linked view starts playing its frame here; legacy-navigation.js brings its chapter heading into view (2026-11-30).
 if(linked)requestAnimationFrame(()=>{if(!disposed)start();});
 leave=()=>{shareVersion++;remember();disposed=true;document.documentElement.removeAttribute('data-mission-in-view');abort.abort();observer.disconnect();displayObserver.disconnect();viewer?.dispose();root.querySelector('.mission-copy').getAnimations().forEach(a=>a.cancel());delete root.dataset.initialized;if(window.sampleMissions===api)delete window.sampleMissions;};
}
window.addEventListener('mads:soft-nav-before-swap',()=>leave());
window.addEventListener('mads:soft-nav-end',enter);
window.addEventListener('pagehide',()=>leave());
window.addEventListener('pageshow',enter);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',enter,{once:true});else enter();
