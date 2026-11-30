import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {join} from 'node:path';import {tmpdir} from 'node:os';
import {missions} from '../src/scripts/sample-missions/data.js';
import {viewFromViewer,viewURL} from '../src/scripts/sample-missions/view-state.js';
const require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({headless:true,executablePath:process.env.EDGE_EXECUTABLE});
try{
 const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'}),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 await page.addInitScript(()=>sessionStorage.setItem('mads-cosmic-arrival-v1','done'));await page.goto((process.env.SITE_TEST_URL||'http://127.0.0.1:52523')+'/ryugu-bennu.html');
 const root=page.locator('[data-sample-missions]'),view=root.locator('[data-mission-viewport]');await view.scrollIntoViewIfNeeded();const ready=()=>page.waitForFunction(()=>window.sampleMissions&&document.querySelector('[data-sample-missions]').dataset.ready==='true',null,{timeout:60000});await ready();
 // At 960px and below the view controls start inside the collapsed notebook, so open it as a visitor would.
 const openNotes=async()=>{if(!await root.locator('[data-mission-notebook]').evaluate(d=>d.open))await root.locator('[data-mission-notebook] > summary').click();};
 for(const id of ['hayabusa2','osiris-rex']){await page.evaluate(id=>sampleMissions.choose(id),id);await ready();
  for(const width of [1440,390]){await page.setViewportSize({width,height:1000});await openNotes();await view.scrollIntoViewIfNeeded();
   for(const [kind,p] of [['flyby',0],['flyby',.25],['flyby',.5],['flyby',.75],['flyby',1],['launch',0],['launch',.45],['return',0],['return',.65],['landing',.15],['landing',.7],['landing',1]]){
    const stage=missions[id].stages.findIndex(s=>s.kind===kind);await page.evaluate(({stage,p})=>sampleMissions.select(stage,p),{stage,p});if(['launch','return','landing'].includes(kind))await root.locator('[data-mission-action="detail"]').click();await page.waitForTimeout(180);
    assert(await page.evaluate(()=>sampleMissions.state.calls>0));const label=await root.locator('[data-mission-status]').textContent();if(kind==='flyby')assert.match(label,p<.5?/incoming/:/outgoing/);
    assert.match(await root.locator('[data-mission-source]').getAttribute('href'),/^https:/);
    await root.locator('.mission-scene').screenshot({path:join(tmpdir(),`earth-flyby-${id}-${kind}-${p}-${width}.png`)});
   }
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  }
 }
 await page.setViewportSize({width:1440,height:1000});
 const slider=root.locator('[data-mission-progress]'),status=root.locator('[data-mission-status]');
 const scrub=tick=>slider.evaluate((input,value)=>{input.value=String(value);input.dispatchEvent(new Event('input',{bubbles:true}));},tick);
 for(const [id,time] of [['hayabusa2','10:07:52'],['osiris-rex','16:51:46'],['stardust','11:14:28']]){
  await page.evaluate(id=>sampleMissions.choose(id),id);await ready();
  await page.evaluate(stage=>sampleMissions.select(stage),missions[id].stages.findIndex(s=>s.kind==='flyby'));
  await openNotes();
  for(const reference of ['earth','sun']){
   await root.locator('[data-mission-action="frame-'+reference+'"]').click();
   for(const tick of [460,499,500,501,540,499]){
    await scrub(tick);
    const incoming=tick<500||tick===500&&id==='stardust';
    const phase=incoming?'incoming approach':'outgoing departure';
    assert.ok((await status.textContent()).endsWith(phase));
    assert.ok((await slider.getAttribute('aria-valuetext')).endsWith(phase));
    assert.ok((await root.locator('[data-mission-cue-title]').textContent()).endsWith(phase));
   }
   await root.locator('[data-mission-action="closest-approach"]').click();
   const at=await page.evaluate(()=>sampleMissions.state);
   assert.equal(at.playing,false);assert.equal(at.reference,reference);
   assert.equal(at.proximity.time.slice(11,19),time);assert.ok(Math.abs(at.proximity.rangeRateKmS)<1e-7);
   assert.ok((await status.textContent()).endsWith('closest approach'));
   const link=viewURL(page.url(),viewFromViewer(at));
   await scrub(540);
   await page.evaluate(hash=>{location.hash=hash;},new URL(link).hash);
   await page.waitForFunction(()=>document.querySelector('[data-mission-status]').textContent.endsWith('closest approach'));
   assert.equal(await page.evaluate(()=>sampleMissions.state.reference),reference);
  }
  await scrub(499);await view.scrollIntoViewIfNeeded();
  await root.locator('[data-mission-action="play"]').click();await view.scrollIntoViewIfNeeded();
  await page.waitForFunction(()=>sampleMissions.state.playing&&document.querySelector('[data-mission-announcement]').textContent.includes('Passed closest approach at'));
  assert.ok((await root.locator('[data-mission-cue-detail]').textContent()).includes(time+' UTC'));
  await scrub(499);assert.equal(await root.locator('[data-mission-announcement]').textContent(),'');
  assert.ok((await status.textContent()).endsWith('incoming approach'));
 }
 assert.deepEqual(errors,[]);console.log('PASS three Earth flybys: scrub, inspect the minimum, restore each frame and announce the crossing during playback; launch/release/recovery context still renders at 1440/390.');
}finally{await browser.close();}
