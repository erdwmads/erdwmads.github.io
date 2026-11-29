import {toggleFx} from './display-settings-helper.mjs';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.SITE_TEST_URL||'http://127.0.0.1:4322';
const browser=await chromium.launch({headless:true,...(process.env.EDGE_EXECUTABLE?{executablePath:process.env.EDGE_EXECUTABLE}:{})});
try{
 for(const width of [1440,390,320]){
  const page=await browser.newPage({viewport:{width,height:900}});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto(`${base}/index.html?inspect=1`);
  assert.equal(await page.locator('#cosmic-arrival').count(),1,'New entrance is integrated into the real site');
  await page.waitForFunction(()=>document.querySelector('#cosmic-arrival').dataset.state==='playing');
  assert.equal(await page.locator('#arrival-question').textContent(),'What was responsible for making diverse planets in the Solar System?');
  // A title page: the name, a rule, the imprint line, then the question (CSS order; the DOM keeps the question first).
  assert.equal((await page.locator('.arrival-imprint').textContent()).replace(/\s+/g,' '),'Astromineralogy research archive ﾂｷ Interface 2046');
  const lines=await page.evaluate(()=>['.arrival-name','.arrival-imprint','#arrival-question'].map(selector=>document.querySelector(selector).getBoundingClientRect().top));
  assert.ok(lines[0]<lines[1]&&lines[1]<lines[2],`Title page order is name, imprint, question: ${lines}`);
  assert.equal(await page.locator('.entry-gate').count(),0,'No second, legacy intro');
  assert.equal(await page.locator('html').getAttribute('data-fx-intensity'),'immersive');
  assert.equal(await page.locator('#cosmic-arrival canvas').count(),1);
  const frames=[];
  for(const progress of [.14,.42,.77]){
   await page.waitForFunction(p=>Number(document.querySelector('#cosmic-arrival').dataset.progress)>=p,progress);
   const pixels=await page.locator('#cosmic-arrival canvas').evaluate(canvas=>{
    const gl=canvas.getContext('webgl2'),data=new Uint8Array(canvas.width*canvas.height*4);
    gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,data);
    let lit=0,hash=0;
    for(let i=0;i<data.length;i+=4){if(data[i]+data[i+1]+data[i+2]>80)lit++;hash=(Math.imul(hash,31)+data[i]+data[i+1]+data[i+2])>>>0;}
    return{lit,hash};
   });
   assert(pixels.lit>500,'Scene is visibly rendered');frames.push(pixels.hash);
   if(progress===.14) assert.equal(await page.locator('.arrival-name').evaluate(el=>Number(getComputedStyle(el).opacity)),0,'The question precedes the name');
   if(progress===.42) assert.equal(await page.locator('.arrival-name').evaluate(el=>Number(getComputedStyle(el).opacity)),1,'The name arrives during the Solar System stage');
   await page.screenshot({path:`.codex_tmp/arrival-${width}-${progress}.png`});
  }
  assert.equal(new Set(frames).size,3,'Galaxy, Solar System and Earth have distinct rendered frames');
  await page.waitForFunction(()=>!document.querySelector('#cosmic-arrival').open,{},{timeout:15000});
  assert.equal(await page.locator('#cosmic-arrival canvas').count(),0,'GPU resources removed after arrival');
  assert.equal(await page.locator('main').evaluate(el=>el.inert),false);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await page.screenshot({path:`.codex_tmp/arrival-home-${width}.png`});
  // Every width replays from the footer (2026-11-26: one persistent control); the fixed button never shows.
  assert.equal(await page.locator('#arrival-replay').isVisible(),false,'The fixed Replay button never shows');
  await page.locator('.footer-replay').click();
  await page.locator('#arrival-skip').click();
  // Skip fades the entrance out over 500 ms, then closes it (owner, 2026-11-30).
  assert.equal(await page.locator('#cosmic-arrival').evaluate(el=>el.getAnimations().some(a=>a.effect?.getKeyframes().some(k=>'opacity' in k))),true,'Skip fades the entrance out');
  await page.waitForFunction(()=>!document.querySelector('#cosmic-arrival').open,{},{timeout:3000});
  await page.reload();
  assert.equal(await page.locator('#cosmic-arrival').evaluate(el=>el.open),false,'Once per session');
  if(width===1440){
   const fx=page.locator('.ambient-fx-toggle'),theme=page.locator('.theme-toggle');
   assert.equal(await fx.getAttribute('aria-pressed'),'true');
   assert.equal(await fx.getAttribute('aria-label'),null,'The visible FX text is the accessible name');
   assert.equal(await fx.evaluate(el=>{const d=document.getElementById(el.getAttribute('aria-describedby'));return d?.hidden&&d.textContent;}),'Background stardust and meteor effects');
   assert.match(await(await page.request.get(`${base}/index.html`)).text(),/<button class="theme-toggle" type="button" aria-label="Switch to Light Mode">Light Mode<\/button>/,'Server markup names the default Space theme action');
   const themeState=()=>theme.evaluate(el=>[el.textContent,el.getAttribute('aria-label'),el.hasAttribute('aria-pressed')]);
   assert.deepEqual(await themeState(),['Light Mode','Switch to Light Mode',false]);
   await theme.click();
   assert.deepEqual(await themeState(),['Space Mode','Switch to Space Mode',false]);
   await theme.click();
   assert.deepEqual(await themeState(),['Light Mode','Switch to Light Mode',false]);
   await page.locator('.obs-fx-settings').click();
   assert.equal(await page.getByRole('button',{name:'FX On',exact:true}).count(),1,'FX toggle is named by its visible text');
   await page.locator('input[value="standard"]').check();
   await toggleFx(page);
   await page.reload();
   assert.equal(await page.locator('html').getAttribute('data-fx-intensity'),'standard','Explicit lower intensity is retained');
   assert.equal(await fx.getAttribute('aria-pressed'),'false','Explicit FX off is retained');
   assert.equal(await fx.textContent(),'FX Off');
   await page.locator('.nav a[href="cv.html"]').click();
   await page.waitForURL('**/cv.html');
   assert.equal(await page.locator('#arrival-replay').isVisible(),false,'Replay is home-only');
   assert.equal(await page.locator('.footer-replay').isVisible(),false,'Replay entrance is home-only');
   await page.locator('.site-header .brand').click();
   await page.waitForURL('**/index.html');
  }
  assert.deepEqual(errors,[]);
  await page.close();
 }
 const reduced=await browser.newPage({reducedMotion:'reduce'});
 await reduced.goto(`${base}/index.html`);
 assert.equal(await reduced.locator('#cosmic-arrival').evaluate(el=>el.open),false);
 assert.equal(await reduced.locator('#cosmic-arrival canvas').count(),0);
 await reduced.close();
 const failed=await browser.newPage();
 await failed.route('**/assets/img/arrival/earth-day-*.webp',route=>route.abort());
 await failed.goto(`${base}/index.html`);
 await failed.waitForFunction(()=>document.querySelector('#cosmic-arrival').dataset.state==='complete');
 assert.equal(await failed.locator('#cosmic-arrival').evaluate(el=>el.open),false,'Texture failure does not block navigation');
 await failed.close();
 console.log('Arrival integration, lifecycle, responsive layout, highest default FX, preference persistence and failure recovery passed.');
}finally{await browser.close();}
