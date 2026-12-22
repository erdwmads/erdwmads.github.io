import {createElement,ArrowRight,RotateCcw} from 'lucide';
import {arrivalProgress} from './timeline.js';

const gate=document.querySelector('#cosmic-arrival');
if(gate){
 const root=document.documentElement,skip=document.querySelector('#arrival-skip'),replay=document.querySelector('#arrival-replay');
 const signature=gate.querySelector('.arrival-signature'),number=gate.querySelector('.arrival-number'),label=gate.querySelector('.arrival-label'),track=gate.querySelector('.arrival-track span');
 const name=gate.querySelector('.arrival-name');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const smooth=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);};
 // A slow network skips the entrance rather than holding a black screen (owner, 2026-12-23). One watch, every 100 ms from
 // when the dialog opened: after DECIDE beats (about 1.5 s; one is missed while the page itself is busy, so a slow
 // processor is not taken for a slow network) the 3-D module must be here, and from then on its Earth maps on their way
 // fast enough to arrive, with SETTLE ms for their upload and the warm-up frames, within PREPARE_CAP, the limit for all.
 // The inline fallback (src/scripts/inline/arrival-gate.js) counts the first beats. A replay was asked for, so it waits
 // up to REPLAY_CAP, with Skip at hand.
 const DECIDE=15,PREPARE_CAP=3000,SETTLE=500,REPLAY_CAP=8000;
 let scene,frame,timer,watch,serial=0,active=false,chapter=-1,replayed=false;
 // The fixed Replay button serves wider windows; on phones a footer button ([data-arrival-replay]) takes its place
 // (src/styles/folio/components/arrival.css and footer.css), so no fixed control covers the reading column. Focus returns to whichever one started the replay.
 const replays=[replay,...document.querySelectorAll('[data-arrival-replay]')];
 let replaySource=replay;
 const isHome=()=>document.body.classList.contains('ui-page-home');
 // Reduced motion and Save-Data both skip the entrance and hide Replay, as FX off does.
 const quiet=()=>reduced.matches||Boolean(navigator.connection?.saveData);
 const allowed=()=>{try{return !quiet()&&localStorage.getItem('madsAmbientFxEnabled')!=='0';}catch{return !quiet();}};
 const syncReplay=()=>{const hidden=active||!isHome()||!allowed();for(const button of replays)button.hidden=hidden;};
 // The icons are in the page from the build (CosmicArrival.astro); fill a slot only if it is still empty.
 for(const [name,icon] of [['next',ArrowRight],['replay',RotateCcw]]){const slot=document.querySelector(`[data-arrival-icon="${name}"]`);if(slot&&!slot.firstElementChild)slot.append(createElement(icon,{'aria-hidden':'true'}));}
 // Skip and Escape fade the entrance out over 500 ms rather than cutting to the page (owner, 2026-11-30); with reduced
 // motion, and on every other path (a hidden page, a soft navigation, the caps), it still closes at once.
 let fade=null;
 function leave(){
  if(fade)return;
  if(!gate.open||reduced.matches){finish();return;}
  cancelAnimationFrame(frame);clearTimeout(timer);clearInterval(watch);
  fade=gate.animate([{opacity:getComputedStyle(gate).opacity},{opacity:0}],{duration:500,easing:'ease-in-out',fill:'forwards'});
  fade.onfinish=()=>finish();
 }
 function finish(restarting){
  if(fade){const f=fade;fade=null;f.onfinish=null;f.cancel();}
  // The inline Skip handler may already have closed the dialog, so an active run also counts as shown.
  const shown=gate.open||active;
  serial++;active=false;cancelAnimationFrame(frame);clearTimeout(timer);clearInterval(watch);clearInterval(window.cosmicArrivalFallback);
  // The class comes off before close(), so the one whole-page restyle that close() forces covers both changes (two
  // restyles in the closing frame made the hand-over stutter, 2026-11-29).
  root.classList.remove('cosmic-arrival-active');
  scene?.dispose();scene=null;gate.close();gate.style.opacity='0';gate.dataset.state='complete';syncReplay();
  // The skip link follows the dialog, so after the first close the next Tab reaches it; after a replay, focus returns to Replay.
  const focused=document.activeElement;
  if(shown&&restarting!==true&&replayed&&!replaySource.hidden&&replaySource.getClientRects().length&&(!focused||focused===document.body||gate.contains(focused)))replaySource.focus({preventScroll:true});
  if(restarting!==true)replayed=false;
  try{sessionStorage.setItem('mads-cosmic-arrival-v1','done');}catch{}
 }
 function draw(time){
  const p=arrivalProgress(time);
  scene.render(p);gate.style.opacity=String(1-smooth(.88,1,p));
  signature.style.opacity=String(smooth(.025,.10,time)*(1-smooth(.54,.64,time)));
  name.style.opacity=String(smooth(.29,.40,time));
  const next=p<.28?0:p<.61?1:p<.88?2:3;
  if(next!==chapter){number.textContent=['01','02','03','04'][next];label.textContent=['GALACTIC DUST','SOLAR SYSTEM','EARTH','THE MINERAL RECORD'][next];chapter=next;}
  track.style.transform=`scaleX(${p})`;gate.dataset.progress=p.toFixed(3);
 }
 async function play(event){
  // The first run counts from when the inline script opened the dialog, so the whole wait stays within the cap.
  const opened=gate.open&&window.cosmicArrivalOpened||performance.now();
  if(!allowed()||!isHome()){finish();return;}
  finish(true);replayed=Boolean(event);if(replays.includes(event?.currentTarget))replaySource=event.currentTarget;const run=++serial;active=true;for(const button of replays)button.hidden=true;chapter=-1;
  // cosmic-arrival-seen stays after the close, so Home's name comes out of the dark (pages/home-opening.css).
  gate.showModal();root.classList.add('cosmic-arrival-active','cosmic-arrival-seen');gate.dataset.state='preparing';gate.dataset.progress='0';
  // Every entrance leads into Space (owner, 2026-12-02); the first one switched already (src/scripts/inline/arrival-gate.js),
  // a replay switches here, under the opaque dialog, in the same restyle as its opening.
  if(root.getAttribute('data-theme')!=='space')window.dispatchEvent(new CustomEvent('mads:set-theme',{detail:'space'}));
  // Prime the underlying homepage compositor before the final single-overlay fade.
  gate.style.opacity='.999';signature.style.opacity='0';name.style.opacity='0';track.style.transform='scaleX(0)';
  number.textContent='01';label.textContent='GALACTIC DUST';
  // The dialog focuses Skip as it opens. A run nobody started (the first visit), or one started with a pointer, takes
  // that focus without the focus ring (owner, 2026-11-28), so a pointer user sees Skip at rest; a replay started from
  // the keyboard (a click with detail 0) keeps the browser's choice, and so the focus beam.
  if(!event||event.detail>0){skip.blur();skip.focus({preventScroll:true,focusVisible:false});}else skip.focus({preventScroll:true});
  const until=opened+(event?REPLAY_CAP:PREPARE_CAP);let beats=event?-Infinity:window.cosmicArrivalBeats||0;
  watch=setInterval(()=>{
   const now=performance.now(),rest=++beats<DECIDE?0:scene?scene.remaining():Infinity;
   if(now>=until||rest&&now+rest+SETTLE>until)finish();
  },100);
  try{
   const {createGalaxy}=await import('./galaxy.js');if(run!==serial||fade)return;
   scene=createGalaxy(document.querySelector('#arrival-universe'));
   scene.canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();finish();},{once:true});
   await scene.ready;if(run!==serial)return;
  }catch(error){if(run===serial){console.warn('Entrance animation unavailable:',error);finish();}return;}
  clearInterval(window.cosmicArrivalFallback);clearInterval(watch);
  // Shortened in September 2026 so the name arrives sooner; the scene order is unchanged.
  const duration=innerWidth<700?4000:5600;timer=setTimeout(finish,duration+2000);gate.dataset.state='playing';
  let start;
  function tick(time){if(run!==serial)return;start??=time;const p=Math.min(1,(time-start)/duration);draw(p);if(p===1)finish();else frame=requestAnimationFrame(tick);}
  frame=requestAnimationFrame(tick);
 }
 // Captured, so the inline Skip handler (an instant close for before this module loads) does not also run.
 skip.addEventListener('click',event=>{event.stopImmediatePropagation();leave();},{capture:true});for(const button of replays)button.addEventListener('click',play);
 gate.addEventListener('cancel',event=>{if(event.cancelable){event.preventDefault();leave();}else finish();});
 // Skip may hold the focus without the ring (play); the first key that is not an action key brings the focus beam, and
 // that first Tab stays on Skip, the dialog's only control, instead of leaving the page.
 gate.addEventListener('keydown',event=>{
  if(document.activeElement!==skip||skip.matches(':focus-visible')||['Shift','Control','Alt','Meta','Escape','Enter',' '].includes(event.key))return;
  if(event.key==='Tab')event.preventDefault();
  skip.blur();skip.focus({preventScroll:true,focusVisible:true});
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&active)finish();});
 window.addEventListener('pagehide',()=>{if(active)finish();});
 window.addEventListener('resize',()=>scene?.resize());
 window.addEventListener('mads:soft-nav-start',()=>{if(active)finish();root.classList.remove('cosmic-arrival-seen');});
 window.addEventListener('mads:soft-nav-ready',syncReplay);
 window.addEventListener('mads:fx-state',()=>{if(active&&!allowed())finish();syncReplay();});
 reduced.addEventListener('change',()=>{if(active&&reduced.matches)finish();syncReplay();});
 if(gate.open)play();else{clearInterval(window.cosmicArrivalFallback);root.classList.remove('cosmic-arrival-active');gate.dataset.state='complete';syncReplay();}
}
