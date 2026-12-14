import assert from 'node:assert/strict';
import {after, test} from 'node:test';
import {createRequire} from 'node:module';

const {chromium} = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch({headless: true, executablePath: process.env.EDGE_EXECUTABLE});
after(() => browser.close());
const base = process.env.SITE_TEST_URL || 'http://127.0.0.1:52523';
const missions = [
  {id: 'hayabusa2', name: 'Hayabusa2', target: 'Ryugu', stage: 4, end: 10},
  {id: 'osiris-rex', name: 'OSIRIS-REx', target: 'Bennu', stage: 4, end: 9},
  {id: 'stardust', name: 'Stardust', target: '81P/Wild 2', stage: 3, end: 6}
];
async function open(t, width, theme) {
  const page = await browser.newPage({viewport: {width,height:844}, isMobile:true, hasTouch:true, reducedMotion:'reduce'});
  t.after(() => page.close());
  await page.addInitScript(theme => {sessionStorage.setItem('mads-cosmic-arrival-v1','done'); localStorage.setItem('mads-theme',theme);},theme);
  await page.goto(base+'/ryugu-bennu.html');
  await page.locator('[data-mission-viewport]').scrollIntoViewIfNeeded();
  await ready(page,'hayabusa2');
  return page;
}
const ready=(page,id)=>page.waitForFunction(id=>window.sampleMissions?.state.ready && sampleMissions.state.mission===id,id,{timeout:90000});
async function choose(page,id) {
  await page.locator('button[data-mission="'+id+'"]').click();
  await ready(page,id);
}
test('overview selection reveals the model and returns keyboard focus to each selected chapter',async t=>{
  const page=await open(t,390,'light'),overview=page.locator('.mission-story');
  for(const [index,m] of missions.entries()){
    await choose(page,m.id);
    if(!await overview.evaluate(e=>e.open)) await overview.locator('summary').click();
    const choice=overview.locator('[data-mission-story-panel="'+m.id+'"] button').nth(m.stage);
    if(index===1){await choice.focus();await page.keyboard.press('Enter');}else await choice.tap();
    assert.equal(await overview.evaluate(e=>e.open),false);
    const title=page.locator('[data-mission-title]');
    assert(await title.evaluate(e=>document.activeElement===e));
    await page.waitForFunction(()=>{const t=document.querySelector('[data-mission-title]').getBoundingClientRect(), v=document.querySelector('[data-mission-viewport]').getBoundingClientRect();return t.top>=0 && t.bottom<innerHeight && v.top>=t.bottom && Math.min(innerHeight,v.bottom)-v.top>=v.height*.5;});
    await page.getByRole('button',{name:'Back to mission overview'}).click();
    assert(await choice.evaluate(e=>e===document.activeElement && e.getBoundingClientRect().top>=0 && e.getBoundingClientRect().bottom<=innerHeight));
  }
});
test('the flight cue clears a wrapped gesture hint for all three launches',async t=>{
  const page=await open(t,375,'space');
  for(const m of missions){
    await choose(page,m.id);
    const root=page.locator('[data-sample-missions]');
    assert.equal(await root.getAttribute('data-active-mission'),m.id);
    assert.equal(await root.getAttribute('data-active-chapter'),'launch');
    for(const active of [false,true]){
      if(active)await root.locator('[data-mission-action=touch]').click();
      const gap=await root.evaluate(node=>node.querySelector('[data-mission-hint]').getBoundingClientRect().top-node.querySelector('[data-mission-flight-cue]').getBoundingClientRect().bottom);
      assert(gap>=7,m.id+' cue-to-hint gap '+gap);
    }
  }
});
test('close-up captions name each object on a single line outside both render areas',async t=>{
  const page=await open(t,320,'space');
  for(const width of [320,390]){
    await page.setViewportSize({width,height:844});
    for(const m of missions){
      await choose(page,m.id);
      await page.evaluate(i=>sampleMissions.select(i,.5),m.stage);
      await page.locator('[data-mission-viewport]').scrollIntoViewIfNeeded();
      const views=page.locator('.mission-inset:visible');
      await views.nth(1).waitFor();
      const labels=await views.evaluateAll(rows=>rows.map(row=>{
        const cap=row.querySelector('span'),pane=row.firstElementChild;
        const a=cap.getBoundingClientRect(),b=pane.getBoundingClientRect();
        return {text:cap.textContent,clear:b.bottom<=a.top+.5,fit:cap.scrollWidth<=cap.clientWidth+1 && a.height<=24,image:b.height};
      }));
      assert.deepEqual(labels.map(l=>l.text),[m.name,m.target]);
      assert(labels.every(l=>l.clear && l.fit && l.image>=70),JSON.stringify(labels));
    }
  }
});
test('later recoveries appear separately at the end, and disappear on rewind or mission change',async t=>{
  const page=await open(t,390,'space'), note=page.locator('.mission-recovery-note');
  for(const m of [missions[2],missions[0],missions[1]]){
    await choose(page,m.id);
    assert.equal(await note.isVisible(),false);
    await page.evaluate(i=>sampleMissions.select(i,1),m.end);
    const status=page.locator('[data-mission-status]');
    if(m.id==='osiris-rex'){assert.equal(await note.isVisible(),false);continue;}
    assert(await note.isVisible());
    assert.match(await note.innerText(),m.id==='stardust'?/44 minutes after touchdown/:/helicopter/i);
    assert.doesNotMatch(await status.innerText(),/44 min|located|recovered/i);
    assert.match(await note.locator('a').getAttribute('href'),/^https:\/\//);
    await page.evaluate(()=>sampleMissions.setProgress(.95));
    assert.equal(await note.isVisible(),false);
  }
});
