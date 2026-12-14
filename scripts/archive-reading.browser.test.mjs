// Reading destinations, not just the presence of a link. Test a cold load and a soft visit.
import assert from 'node:assert/strict';
import {launchBrowser} from './lib/browser.mjs';

const browser = await launchBrowser();
const base = process.env.SITE_TEST_URL || 'http://127.0.0.1:52523';
const chapter = 'origins-study.html#stage=2&progress=0.27';
async function reader(width, theme) {
  const page = await browser.newPage({
    viewport:{width, height:width === 375 ? 812 : 768}, isMobile:width === 375,
    hasTouch:width === 375, reducedMotion:'reduce'
  });
  await page.addInitScript(theme => {
    sessionStorage.setItem('mads-cosmic-arrival-v1','done');
    localStorage.setItem('mads-theme',theme);
  },theme);
  return page;
}
async function visibleLanding(page, selector) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(selector => {
    const top = document.querySelector(selector)?.getBoundingClientRect().top;
    return top >= 0 && top < innerHeight / 3;
  },selector);
}
try {
  // Freeze 3D loading, not the chapter reader or the layout. Only the selected still should travel.
  for (const [width,theme] of [[375,'space'],[1024,'light']]) {
    const page = await reader(width,theme);
    const stills = [];
    page.on('request', request => {
      if (/posters\/(missions|origins)/.test(request.url())) stills.push(request.url().split('/').pop());
    });
    await page.route('**/_astro/three.module.*.js',()=>{});
    const tier = width === 375 ? 640 : 1600;
    for (const [url, name, selector] of [
      [chapter,'origins-3','.origins-study .scene-viewport'],
      ...['osiris-rex','stardust'].map(id => ['ryugu-bennu.html#mission-view=1&mission='+id+'&chapter=launch&progress=0&context=detail','missions-'+id,'[data-mission-viewport]'])
    ]) {
      await page.goto(base+'/'+url);
      const poster = selector+' [data-scene-poster] img';
      await page.waitForFunction(q => document.querySelector(q)?.naturalWidth > 1,poster);
      assert.deepEqual(stills.splice(0),[name+'-'+tier+'.webp'],url);
      if (url === chapter) {
        await visibleLanding(page,'.scene-frame');
        assert.equal(await page.locator('#progress-value').textContent(),'27%');
        assert.equal(await page.locator('#scene-counter').textContent(),'03 / 04');
      }
    }
    await page.close();
  }

  const page = await reader(375,'light');
  await page.goto(base+'/ryugu-bennu.html#comparison-title');
  await page.waitForSelector('[data-mission-notebook]:not([open])');
  await visibleLanding(page,'#comparison-title');
  await page.locator('.comparison-model a').click();
  await page.waitForSelector('.origins-study[data-render-state="ready"]',{timeout:90000});
  await visibleLanding(page,'.scene-frame');
  const before = await page.evaluate(()=>window.study.state);
  assert.equal(before.stage,2);
  assert.equal(before.progress,.27);
  assert.equal(before.playing,false);
  await page.locator('#phase-mode').click();
  assert.deepEqual(await page.locator('#legend .reaction-key').allTextContents(),['Ice','Pore water']);
  const after = await page.evaluate(()=>window.study.state);
  assert.deepEqual(after.camera,before.camera);
  assert.equal(after.progress,before.progress);
  await page.locator('#scene').evaluate(canvas=>canvas.dispatchEvent(new Event('webglcontextlost',{cancelable:true})));
  await page.waitForSelector('.origins-study[data-render-state="error"]');
  for (const [index,expected] of [[3,'inheritance-strip'],[1,'growth-strip'],[2,'reaction-strip']]) {
    await page.locator('button[data-stage="'+index+'"]').click();
    assert.deepEqual(await page.locator('.step-strip ol:visible').evaluateAll(lists=>lists.map(list=>list.id)),[expected]);
    assert.equal(await page.locator('.step-strip [aria-current],.reaction-sequence [aria-current]').count(),0);
  }
  await page.locator('[data-footer-home]').click();
  await page.waitForSelector('main.return-from-imprint .home-opening');
  assert.equal(await page.locator('.home-opening h1').evaluate(e=>getComputedStyle(e,'::after').animationName.includes('imprint-return')),false);
  await page.close();
  const reload = await reader(375,'space');
  await reload.route('**/_astro/three.module.*.js',()=>{});
  await reload.goto(base+'/'+chapter);
  await visibleLanding(reload,'.scene-frame');
  await reload.keyboard.press('Home');
  await reload.waitForFunction(()=>scrollY===0 && history.state?.madsScrollY===0);
  await reload.reload();
  await reload.evaluate(()=>document.fonts.ready);
  await reload.waitForFunction(()=>document.querySelector('#scene-counter').textContent==='03 / 04');
  await reload.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  assert.equal(await reload.evaluate(()=>scrollY),0,'a saved top position takes precedence over the chapter hash');
  await reload.close();
  console.log('Cold deep links, single responsive previews, grounded comparison, process legend and footer return passed.');
} finally { await browser.close(); }
