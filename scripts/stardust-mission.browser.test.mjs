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
    async function checkSeparation(id,seconds,part){
      await root.locator('[data-mission-viewport]').scrollIntoViewIfNeeded();
      async function seek(t){
        return page.evaluate(t=>{
          let lo=0,hi=1;
          for(let i=0;i<17;i++){
            const p=(lo+hi)/2;sampleMissions.select(0,p);
            if(sampleMissions.state.earth.elapsedSeconds<t)lo=p;else hi=p;
          }
          return sampleMissions.state.earth.elapsedSeconds;
        },t);
      }
      await seek(seconds+5);
      const labels=root.locator('[data-mission-labels] span').filter({hasText:part}).first();
      await labels.waitFor({state:'visible'});
      await seek(seconds-1);
      await labels.waitFor({state:'hidden'});
      assert.equal(await page.evaluate(()=>sampleMissions.state.playing),false,id+' scrubs paused');
    }
    await ready('hayabusa2');
    await checkSeparation('hayabusa2',107,'Spent solid motor');
    await checkSeparation('hayabusa2',251,'Fairing half');
    await checkSeparation('hayabusa2',404,'Spent first stage');
    await checkSeparation('hayabusa2',6441,'Hayabusa2');
    await root.locator('[data-mission="osiris-rex"]').click();
    await ready('osiris-rex');
    await checkSeparation('osiris-rex',139,'Spent solid motor');
    await checkSeparation('osiris-rex',248.8,'Spent first stage');
    await checkSeparation('osiris-rex',266.8,'Fairing half');
    await checkSeparation('osiris-rex',3338.6,'OSIRIS-REx');
    assert.deepEqual(requests.filter(p=>/stardust/i.test(p)),[],'opening both legacy missions makes zero Stardust requests');
    await root.locator('[data-mission="osiris-rex"]').focus();
    await page.keyboard.press('ArrowRight');
    await ready('stardust');
    await checkSeparation('stardust',66,'Spent solid motor');
    await checkSeparation('stardust',272,'Spent first stage');
    await checkSeparation('stardust',284,'Fairing half');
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
    assert.equal((await chapter(2,1)).mechanism,'Comet face exposed');
    const section=root.locator('[data-mission-aerogel]');
    assert.equal(await section.isVisible(),false);
    const incoming=await chapter(3,0);
    assert.equal(await section.isVisible(),true);
    const grain=section.locator('[data-grain]'), initial=await grain.getAttribute('transform');
    const ca=await chapter(3,.5);
    assert.match(await section.innerText(),/Track forming/);
    const outgoing=await chapter(3,1);
    assert.match(await section.innerText(),/Grain retained/);
    assert.notEqual(await grain.getAttribute('transform'),initial);
    await chapter(3,0);
    assert.equal(await grain.getAttribute('transform'),initial);
    assert.equal(await section.locator('[data-track]').getAttribute('d'),'');
    assert(incoming.proximity.rangeRateKmS<0&&outgoing.proximity.rangeRateKmS>0);
    assert(Math.abs(ca.proximity.rangeKm-236.49)<.02);
    assert(Math.abs(ca.proximity.diameterKm-5.355)<.01);
    assert.equal(ca.proximity.spanKm,.0048);
    const caption=root.locator('[data-mission-scene]');
    for(const t of [.22,.5,.88]){
      await page.evaluate(t=>sampleMissions.setProgress(t),t);
      assert.equal((await caption.textContent()).split('Close-ups enlarged separately').length,2,'one inset note across updates');
    }
    await root.locator('[data-mission-action="asteroid"]').click();
    assert.equal(await page.evaluate(()=>sampleMissions.state.focus),'asteroid');
    assert.match(await caption.innerText(),/Ellipsoid estimate/i);
    assert.doesNotMatch(await caption.innerText(),/Close-ups enlarged separately/);
    await root.locator('[data-mission-action="both"]').click();
    assert.equal((await caption.textContent()).split('Close-ups enlarged separately').length,2);
    assert.equal((await chapter(4,1)).mechanism,'Vault sealed');
    assert.equal(await section.isVisible(),false);
    const release=await chapter(5,0),divert=await chapter(5,1);
    assert.equal(release.earth.diverting,false);assert.equal(divert.earth.diverting,true);
    assert.equal((await chapter(6,0)).earth.time,'2006-01-15T09:56:42.300Z');
    const landed=await chapter(6,1);
    assert.equal(landed.earth.landed,true);assert.equal(landed.earth.altitudeKm,0);
    await root.locator('[data-mission="hayabusa2"]').click();
    await ready('hayabusa2');
    assert.equal(await section.isVisible(),false);
    assert.equal(await page.evaluate(()=>sampleMissions.state.playing),false);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    assert.deepEqual(errors,[]);
    await page.close();
  }
  console.log('Passed Stardust selection, idle network, physical scale, both encounter frames, nucleus flyby and keyboard access on desktop and phone.');
}finally{await browser.close();}
