// Research reading (rewritten 2026-12-08, when the owner's slimming took out the contents bar, the research atlas and
// the comparison): the page reads the question, then the Analytical Pathway, with no workspace and no in-page section
// guide; a link to a section lands its rule, number and kicker below the floating header on desktop and phone; an old
// link to the comparison forwards to Returned samples; and without scripts the page still reads without overflow.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({headless:true,executablePath:process.env.EDGE_EXECUTABLE});
const base=process.env.SITE_TEST_URL||'http://127.0.0.1:52523';
// Where a hash landing must start: the root's scroll padding (the floating header's clearance, 0 where it does not float).
const opening=(page,id)=>page.evaluate(id=>{const h=document.getElementById(id),s=h.closest('section');return {clearance:parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)||0,heading:h.getBoundingClientRect().top,rule:s.getBoundingClientRect().top,kicker:s.querySelector('.kicker').getBoundingClientRect().top,number:s.querySelector('.folio-section__number').getBoundingClientRect().top};},id);
const landsBelowHeader=(geometry,label)=>{
 assert.ok(Math.min(geometry.rule,geometry.kicker,geometry.number)>=geometry.clearance-1,`${label}: the section rule, number and kicker land below the header: ${JSON.stringify(geometry)}`);
 assert.ok(geometry.heading<geometry.clearance+120,`${label}: the heading lands near the top: ${JSON.stringify(geometry)}`);
};
try {
 const page=await browser.newPage({viewport:{width:1440,height:950},reducedMotion:'reduce'});page.setDefaultTimeout(12000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'/research.html');
 const ids=await page.locator('main h2[id]').evaluateAll(es=>es.map(e=>e.id));
 assert.deepEqual(ids,['research-focus-title','research-methods-title'],'the Analytical Pathway follows the question; the comparison is on Returned samples');
 assert.equal(await page.locator('[data-sample-missions],[data-planetary-explorer],[data-image-inspector]').count(),0,'comparison workspaces live on ryugu-bennu.html');
 assert.equal(await page.locator('main nav').count(),0,'no in-page section guide: the header navigation leads on');
 await page.goto(base+'/research.html#research-methods-title');
 await page.waitForFunction(()=>!document.documentElement.classList.contains('mads-soft-nav-active'));
 landsBelowHeader(await opening(page,'research-methods-title'),'1440 px');
 // An old link to the comparison (research.html#comparison-title) forwards to the section on Returned samples. It is
 // opened as a fresh load, as a link from elsewhere would be: a hash change inside the page is not a new arrival.
 await page.goto('about:blank');await page.goto(base+'/research.html#comparison-title');
 await page.waitForURL('**/ryugu-bennu.html#comparison-title');
 assert.equal(await page.locator('#comparison-title').count(),1);
 for(const width of [320,390,760]) {
  await page.setViewportSize({width,height:844});await page.goto(base+'/research.html#research-focus-title');
  await page.waitForFunction(()=>!document.documentElement.classList.contains('mads-soft-nav-active'));
  landsBelowHeader(await opening(page,'research-focus-title'),`${width} px`);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${width} px: no sideways scroll`);
 }
 const nojs=await browser.newPage({javaScriptEnabled:false,viewport:{width:320,height:844}});await nojs.goto(base+'/research.html');
 assert.equal(await nojs.locator('main h2[id]').count(),2);
 assert.ok(await nojs.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 assert.deepEqual(errors,[]);console.log('Research reading order, hash landings below the header at 1440/760/390/320 px, the forwarded comparison link and the no-JS page passed.');
} finally {await browser.close();}
