import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({executablePath:process.env.EDGE_EXECUTABLE,headless:true});
const base=process.env.SITE_TEST_URL||'http://127.0.0.1:52523';
try {
  for(const [theme,width] of [['space',1440],['light',390]]){
    const page=await browser.newPage({viewport:{width,height:960},reducedMotion:'reduce'});
    const requests=[],errors=[];
    page.on('request',r=>requests.push(new URL(r.url()).pathname));
    page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(t=>{
      sessionStorage.setItem('mads-cosmic-arrival-v1','done');
      localStorage.setItem('mads-theme',t);
      localStorage.setItem('madsAmbientFxEnabled',t==='light'?'0':'1');
    },theme);
    await page.goto(base+'/ryugu-bennu.html');
    const root=page.locator('[data-sample-missions]');
    const ready=id=>page.waitForFunction(id=>document.querySelector('[data-sample-missions]').dataset.ready==='true' &&
      window.sampleMissions?.state.mission===id,id,{timeout:90000});
    await root.locator('[data-mission-viewport]').scrollIntoViewIfNeeded();
    await ready('hayabusa2');
    await root.locator('[data-mission="osiris-rex"]').click();
    await ready('osiris-rex');
    assert.deepEqual(requests.filter(p=>/stardust/i.test(p)),[],'opening both legacy missions makes zero Stardust requests');
    await root.locator('[data-mission="osiris-rex"]').focus();
    await page.keyboard.press('ArrowRight');
    await ready('stardust');
    for(const asset of ['stardust.glb','wild2.glb','tracks.json']){
      assert.equal(requests.filter(p=>p.endsWith('/stardust/'+asset)).length,1);
    }
    assert.equal(await root.locator('[data-mission-stage]').first().getAttribute('data-mission-stage'),'0');
    async function chapter(index,p){
      return page.evaluate(([i,p])=>{sampleMissions.select(i,p);return sampleMissions.state;},[index,p]);
    }
    const pad=await chapter(0,0),orbit=await chapter(0,1);
    assert.equal(pad.earth.altitudeKm,0);assert.equal(orbit.earth.altitudeKm,189);
    assert.match(await root.locator('[data-mission-title]').innerText(),/./);
    const encounter=await chapter(1,.5);
    assert(Math.abs(encounter.proximity.rangeKm-12376.75)<.1);
    const details=root.locator('[data-mission-notebook]');
    if(!await details.evaluate(n=>n.open))await details.locator(':scope > summary').click();
    await root.locator('[data-mission-action="frame-sun"]').click();
    assert.equal(await page.evaluate(()=>sampleMissions.state.reference),'sun');
    const incoming=await chapter(2,0),ca=await chapter(2,.5),outgoing=await chapter(2,1);
    assert(incoming.proximity.rangeRateKmS<0&&outgoing.proximity.rangeRateKmS>0);
    assert(Math.abs(ca.proximity.rangeKm-236.49)<.02);
    assert(Math.abs(ca.proximity.diameterKm-5.355)<.01);
    assert.equal(ca.proximity.spanKm,.0048);
    await root.locator('[data-mission-action="asteroid"]').click();
    assert.equal(await page.evaluate(()=>sampleMissions.state.focus),'asteroid');
    assert.match(await root.innerText(),/Ellipsoid estimate/i);
    assert.equal(await page.evaluate(()=>sampleMissions.state.playing),false);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    assert.deepEqual(errors,[]);
    await page.close();
  }
  console.log('Passed Stardust selection, idle network, physical scale, both encounter frames, nucleus flyby and keyboard access on desktop and phone.');
}finally{await browser.close();}
