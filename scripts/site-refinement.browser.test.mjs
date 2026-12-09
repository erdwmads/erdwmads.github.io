// Shell refinements (WP2) with the Home and section checks that sit on them (WP3): the coordinates readout lives only in
// the desktop settings dock, one dock entry, Current Focus slimmed to its three facts (the full research title is on the
// CV since 2026-12-08), section links that do not rebuild the page (the contents bars that carried them left the same
// day), the footer at the end of a short page, and no readout on phones.
import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {formalTitle} from '../src/data/project.mjs';
const require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({headless:true,executablePath:process.env.EDGE_EXECUTABLE});const base=process.env.SITE_TEST_URL||'http://127.0.0.1:52523';
try{const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});await page.addInitScript(()=>sessionStorage.setItem('mads-cosmic-arrival-v1','done'));
await page.goto(base+'/index.html',{waitUntil:'networkidle'});
assert.equal(await page.locator('.research-coordinates').isVisible(),false,'decorative metadata must not cover page content');
assert.equal(await page.locator('.obs-fx-dock > button:visible').count(),1,'one compact global display entry');
await page.locator('.obs-fx-settings').click();assert(await page.locator('.obs-fx-panel .ambient-fx-toggle').isVisible());
assert(await page.locator('.obs-fx-panel .research-coordinates').isVisible());await page.keyboard.press('Escape');assert(await page.locator('.obs-fx-panel').isHidden());
assert.match(await page.locator('.current-focus-section h2').innerText(),/^Dolomite in Orgueil CI1$/);
assert.deepEqual((await page.locator('.current-focus-section .focus-list dt').allTextContents()).map(t=>t.trim()),['Current question','Target material','Status as of'],'Current Focus keeps three facts (set in capitals by the kicker style)');
assert.equal(await page.locator('.current-focus-section details').count(),0,'no title disclosure on Home');
// The full title follows src/data/project.mjs (the owner's thesis title of 2026-11-26) and is shown on the CV.
await page.goto(base+'/cv.html',{waitUntil:'networkidle'});assert.ok((await page.locator('main').innerText()).replace(/\s+/g,' ').includes(formalTitle),'the CV shows the full research title');
// Section links (an in-page hash) scroll to their section without rebuilding the page.
for(const [route,ids] of [['research',['research-focus-title','research-methods-title']],['ryugu-bennu',['missions-title','planetary-title','research-scale-title','comparison-title']]]){await page.goto(base+'/'+route+'.html',{waitUntil:'networkidle'});
await page.evaluate(()=>window.researchMain=document.querySelector('main'));
for(const id of ids){await page.evaluate(id=>{location.hash=id;},id);await page.waitForTimeout(120);assert((await page.locator('#'+id).boundingBox()).y<800,`${route}#${id} is in view`);}
assert(await page.evaluate(()=>window.researchMain===document.querySelector('main')),`section anchors must not rebuild ${route}`);}
await page.goto(base+'/contact.html',{waitUntil:'networkidle'});
const footer=await page.locator('.site-footer').boundingBox();assert(footer.y+footer.height>=999,'short pages place the footer at the viewport end');
for(const width of [390,320]){await page.setViewportSize({width,height:844});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.equal(await page.locator('.research-coordinates').isVisible(),false);}
console.log('PASS unobstructed reading, display settings, Home hierarchy, section anchors without a rebuild and the footer at the end of a short page');
}finally{await browser.close();}
