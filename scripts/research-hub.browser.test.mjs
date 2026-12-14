// Research hub: the project facts from src/data/project.mjs on Research, and the comparison that closes Returned
// samples (it moved there from Research with the owner's slimming, 2026-12-08).
// Covers the Analytical Pathway (status chips as text, keyboard disclosure, version 1's columns as exhibits whose
// marker shapes repeat the status), the sub-questions, the key to the marks (a caption set apart from the steps), the comparison
// table (version 1's two framed columns on desktop with the row heads read but taking no width, labelled stacked cells
// on phones, and the same table model at every width, so every cell keeps its own material's column header), the
// question labels on tablets and the kickers at the column's edge. The layout pins follow the fusion of version 1's
// layouts with version 3 (2026-11-25) and, since 2026-11-26, the lab site's language: the steps keep version 1's
// columns and geometry but no frame, gutter ground or face.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import * as project from '../src/data/project.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch({ headless: true, ...(process.env.EDGE_EXECUTABLE ? { executablePath: process.env.EDGE_EXECUTABLE } : {}) });
const base = process.env.SITE_TEST_URL || process.env.TEST_BASE_URL || 'http://127.0.0.1:52523';
const statuses = project.pathway.map(step => step.status);
// The chip text a sighted reader sees (the hidden 'Status: ' prefix is for screen readers).
const chipText = locator => locator.evaluateAll(chips => chips.map(chip => [...chip.childNodes].filter(node => !node.classList?.contains('visually-hidden')).map(node => node.textContent).join('').trim()));

// Version 1's columns as exhibits (2026-11-26): the steps stand in its grid with open gutters, no ground between
// them and no face of their own (each opens under its fading start line); the status is small text after a marker
// whose shape repeats it, never the colour alone: filled for in progress, open for next, dashed for planned work,
// half-filled for the interpretation. The chip itself has no edge or wash.
const cards = locator => locator.evaluate(list => [...list.children].map(item => {
  const box = item.getBoundingClientRect(), chip = item.querySelector('.pathway-chip');
  const chipStyle = getComputedStyle(chip), mark = getComputedStyle(chip, '::before');
  const shape = mark.backgroundImage.includes('gradient') ? 'half' : mark.backgroundColor !== 'rgba(0, 0, 0, 0)' ? 'filled' : mark.borderTopStyle === 'dashed' ? 'dashed' : 'open';
  return { status: item.dataset.status, top: Math.round(box.top), left: Math.round(box.left), width: Math.round(box.width), face: getComputedStyle(item).backgroundColor,
    chipBox: chipStyle.borderTopStyle !== 'none' || chipStyle.backgroundColor !== 'rgba(0, 0, 0, 0)', round: mark.borderTopLeftRadius === '50%', shape };
}));
const gridOf = locator => locator.evaluate(list => ({ gap: getComputedStyle(list).columnGap, ground: getComputedStyle(list).backgroundColor, columns: getComputedStyle(list).gridTemplateColumns.split(' ').length, width: Math.round(list.getBoundingClientRect().width) }));

try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
  await context.addInitScript(() => sessionStorage.setItem('mads-cosmic-arrival-v1', 'done'));
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));

  await page.goto(`${base}/research.html`, { waitUntil: 'networkidle' });
  assert.equal(await page.locator('#research-focus-title').innerText(), project.question);
  assert.equal(await page.locator('.research-question__context a').getAttribute('href'), 'ryugu-bennu.html#comparison-title');
  assert.equal(await page.locator('.research-methods-reading a').getAttribute('href'), 'paper-shelf.html?filter=methods#paper-tools');
  assert.deepEqual(await page.locator('.research-question .research-subquestions h3').allInnerTexts(), project.subQuestions.map(item => item.title));
  const pathway = page.locator('[data-analytical-pathway="full"]');
  assert.equal(await pathway.locator('> li').count(), 7);
  assert.deepEqual(await chipText(pathway.locator('.pathway-chip')), statuses, 'chips show the status as visible text');
  assert.deepEqual(await pathway.locator('.pathway-chip .visually-hidden').allTextContents(), statuses.map(() => 'Status: '));
  assert.match(await page.locator('.research-pathway .pathway-status-note').innerText(), /Status as of October 2026 · a plan under discussion, not a checklist of completed results/i);
  assert.doesNotMatch(await page.locator('main').innerText(), /\bCompleted\b/);
  // Keyboard disclosure: Tab reaches the summary, Enter opens it, and the scope text is readable.
  const sem = pathway.locator('[data-step="sem-bse"]');
  await sem.locator('summary').focus();
  await page.keyboard.press('Enter');
  assert.equal(await sem.locator('details').evaluate(details => details.open), true);
  assert.match(await sem.locator('dl').innerText(), /What it can answer[\s\S]*What it cannot establish[\s\S]*Brightness alone cannot identify dolomite/i);
  const answers = await sem.locator('dl > div').evaluateAll(items => items.map(item => item.getBoundingClientRect()).map(box => ({ top: Math.round(box.top), bottom: Math.round(box.bottom), left: Math.round(box.left) })));
  assert.ok(answers[1].top >= answers[0].bottom && answers[0].left === answers[1].left, 'the opened scope stacks its two answers inside the card, as version 1 did');
  await page.keyboard.press('Space');
  assert.equal(await sem.locator('details').evaluate(details => details.open), false);
  const prompts = await pathway.locator('summary').allInnerTexts();
  assert.equal(new Set(prompts).size, project.pathway.length, 'each step asks a different question');
  for (const step of project.pathway.filter(step => step.illustration)) {
    const item = pathway.locator(`[data-step="${step.id}"]`);
    const detail = item.locator('.method-figure__detail');
    await item.locator('summary').focus();
    for (const [key, opacity] of [['Enter', '1'], ['Space', '0']]) {
      await page.keyboard.press(key);
      assert.equal(await detail.evaluate(el => getComputedStyle(el).opacity), opacity, 'the annotated feature follows the disclosure under reduced motion');
      assert.equal(await item.locator('.pathway-figure-note').isVisible(), opacity === '1');
    }
  }
  const grid = await gridOf(pathway), steps = await cards(pathway);
  assert.ok(grid.columns === 3 && parseFloat(grid.gap) >= 32 && grid.ground === 'rgba(0, 0, 0, 0)', `three exhibits a row in open gutters with no ground between them: ${JSON.stringify(grid)}`);
  assert.ok(steps.every(step => step.face === 'rgba(0, 0, 0, 0)' && !step.chipBox), 'no step and no status chip draws a face or an edge');
  assert.ok(steps[0].top === steps[1].top && steps[1].top === steps[2].top && steps[3].top > steps[0].top, 'three exhibits a row');
  assert.ok(steps.every(step => step.round), 'every status marker is a circle (a pathway status, not an evidence square)');
  assert.deepEqual(steps.map(step => step.shape), steps.map(step => ({ 'in-progress': 'filled', next: 'open', planned: 'dashed', interpretation: 'half' })[step.status]), 'the marker shape repeats the status');
  assert.ok(steps.at(-1).status === 'interpretation' && steps.at(-1).width >= grid.width - 3, 'the interpretation, alone on its row, spans it');
  // In a step the number and the chip share its first line, the number at the left and the chip at the right; the
  // title stands under them.
  const geometry = await pathway.locator('> li').first().evaluate(item => ['.research-step-number', 'h3', '.pathway-chip'].map(selector => item.querySelector(selector).getBoundingClientRect()));
  assert.ok(Math.abs(geometry[0].top + geometry[0].height / 2 - (geometry[2].top + geometry[2].height / 2)) < 4 && geometry[0].right < geometry[2].left && geometry[1].top >= geometry[2].bottom - 1, 'number and chip on the first line, the title under them');
  // The key to the marks: a caption (label capitals, not a step heading) at least 40 px below the last step, then five
  // rows, each mark followed by its word.
  const key = page.locator('.marks-key');
  assert.equal(await key.locator('#marks-key-title').innerText(), 'HOW TO READ THE MARKS');
  const apart = await key.evaluate(el => ({ gap: el.getBoundingClientRect().top - el.parentElement.querySelector('.analytical-pathway').getBoundingClientRect().bottom, size: parseFloat(getComputedStyle(el.querySelector('#marks-key-title')).fontSize), steps: el.querySelectorAll('h3').length }));
  assert.ok(apart.gap >= 40 && apart.size <= 12 && apart.steps === 0, `the key reads as a caption set apart from the steps: ${JSON.stringify(apart)}`);
  assert.deepEqual(await key.locator('dl > div').evaluateAll(groups => groups.map(group => [...group.querySelectorAll('.marker')].map(mark => mark.dataset.value))), [
    ['in-progress', 'next', 'planned', 'interpretation'],
    ['measured', 'literature', 'planned', 'interpretation'],
    ['model']
  ], 'the key distinguishes step status, kind of evidence and illustrations');
  assert.ok(await key.locator('.marks-key__mark').evaluateAll(marks => marks.every(mark => mark.querySelector('.marker[aria-hidden="true"]') && mark.textContent.trim().length > 2)));
  assert.equal(await page.locator('main table.comparison-table, main #comparison-title').count(), 0, 'the comparison lives on Returned samples');
  assert.equal(await page.locator('a[href="ryugu-bennu.html"]').count() > 0, true);
  // Comparison table (Returned samples): a caption, the two materials as column heads with their designations, two row heads.
  await page.goto(`${base}/ryugu-bennu.html`, { waitUntil: 'networkidle' });
  const table = page.locator('table.comparison-table');
  assert.equal(await page.locator('#comparison-title').innerText(), 'Orgueil vs returned samples');
  assert.equal(await page.locator('.comparison-model a').getAttribute('href'), 'origins-study.html#stage=2&progress=0.27');
  assert.match(await page.locator('.comparison-model').innerText(), /Illustrative model/i);
  assert.match(await table.locator('caption').innerText(), /What each material can and cannot show/i);
  assert.deepEqual(await table.locator('thead .comparison-table__designation').allInnerTexts(), [project.comparisonMaterials.orgueil.designation, project.comparisonMaterials.returned.designation]);
  assert.match(await table.innerText(), /Ryugu and Bennu returned samples[\s\S]*parent body is unknown[\s\S]*do not establish that Orgueil came from Ryugu, Bennu/);
  const cells = await table.locator('tbody tr').first().evaluate(row => [...row.children].map(cell => cell.getBoundingClientRect()).map(box => ({ left: Math.round(box.left), top: Math.round(box.top), width: Math.round(box.width) })));
  assert.equal(cells.length, 3);
  // Version 1's two framed columns: the row head stays in the table (read by assistive technology) but takes no width;
  // the two materials stand side by side and share the width equally, each cell repeating its row's label.
  assert.ok(cells[0].width <= 1 && cells[1].top === cells[2].top && cells[1].left < cells[2].left, `two columns on desktop, the row head taking no width: ${JSON.stringify(cells)}`);
  assert.ok(Math.abs(cells[1].width - cells[2].width) <= 2, 'the two materials share the width equally');
  assert.deepEqual(await table.locator('tbody tr').first().locator('.comparison-table__row-label').allInnerTexts(), ['WHAT IT CAN SHOW', 'WHAT IT CAN SHOW'], 'each cell shows its row label');
  assert.equal(await table.locator('.comparison-table__cell-label:visible').count(), 0, 'cell labels only on phones');
  console.log('PASS Research: canonical question, sub-questions, seven status chips, keyboard disclosure, exhibits with status marker shapes, key; Returned samples: two-column comparison table');

  for (const theme of ['space', 'light']) {
    for (const width of [390, 820, 1024, 1440]) {
      const mobile = width <= 390;
      const narrow = await browser.newContext({ viewport: { width, height: 844 }, isMobile: mobile, hasTouch: mobile, reducedMotion: 'reduce' });
      await narrow.addInitScript(t => { sessionStorage.setItem('mads-cosmic-arrival-v1', 'done'); localStorage.setItem('mads-theme', t); }, theme);
      const view = await narrow.newPage();
      view.on('pageerror', error => errors.push(error.message));
      for (const file of ['research.html', 'ryugu-bennu.html']) {
        const comparison = file === 'ryugu-bennu.html';
        await view.goto(`${base}/${file}`, { waitUntil: 'networkidle' });
        await view.evaluate(() => document.querySelectorAll('.pathway-detail').forEach(details => { details.open = true; }));
        const issues = await view.evaluate(() => {
          const found = [];
          if (document.documentElement.scrollWidth > innerWidth + 1) found.push('page scrolls sideways');
          for (const el of document.querySelectorAll('.analytical-pathway, .analytical-pathway li, .comparison-table, .research-subquestions')) {
            if (el.scrollWidth > el.clientWidth + 1) found.push(`${el.className || el.tagName}: overflow`);
          }
          for (const chip of document.querySelectorAll('.pathway-chip')) {
            if (!chip.getClientRects().length) continue;
            const size = parseFloat(getComputedStyle(chip).fontSize);
            if (innerWidth <= 760 && size < 12) found.push(`chip text ${size}px on a phone`);
          }
          // Phones: the comparison rows stack, and each cell shows the name of its material.
          if (innerWidth <= 760) {
            for (const cell of document.querySelectorAll('.comparison-table tbody td')) {
              const label = cell.querySelector('.comparison-table__cell-label');
              if (getComputedStyle(cell).display !== 'block' || !label?.getClientRects().length) found.push('comparison cell not stacked with its material label');
            }
          }
          return found;
        });
        assert.deepEqual(issues, [], `${theme} ${width} ${file}`);
        if (comparison) {
          // The table model is the same at every width: the empty corner cell stays (hidden with display: none it would
          // shift the column headers one column left), so each cell keeps its own material's header.
          assert.match(await view.locator('table.comparison-table').ariaSnapshot(), /- row "[^"\n]*":\n\s*- cell\n\s*- columnheader "Research material[^\n]*\n\s*- columnheader "Comparison materials/, `${theme} ${width}: the comparison header row keeps its corner cell before the two material headers`);
        } else if (width > 760 && width < 1200) {
        // Tablets: the section kickers start at the column's edge, the number inside them as version 1's eyebrows set
        // it (2026-11-25); the questions hang after their Q labels, and the step titles stand on the exhibit's edge
        // under its start line (no card inset since 2026-11-26). Phones: the labels hang in a narrow 40 px column, so
        // the text keeps a reading measure. Both on Research.
          const lines = await view.evaluate(() => ['.research-question > .kicker', '.research-pathway > .kicker', '.research-subquestions', '.research-subquestions h3', '.analytical-pathway--full > li', '.analytical-pathway--full h3'].map(selector => Math.round(document.querySelector(selector).getBoundingClientRect().left)));
          assert.ok(Math.abs(lines[0] - lines[1]) <= 1 && lines[3] - lines[2] >= 32 && lines[3] - lines[2] <= 48 && Math.abs(lines[5] - lines[4]) <= 1 && lines[0] <= lines[2], `${theme} ${width}: kickers start at the column's edge, questions hang after their labels, step titles stand on the exhibit's edge (${lines.join(', ')})`);
        } else if (width <= 760) {
          const hangs = await view.evaluate(() => ['.research-subquestions', '.analytical-pathway--full'].map(selector => { const list = document.querySelector(selector); return Math.round(list.querySelector('h3').getBoundingClientRect().left - list.getBoundingClientRect().left); }));
          assert.ok(hangs.every(hang => hang <= 56), `${theme} ${width}: phone labels hang at most 56 px (${hangs.join(', ')})`);
        }
      }
      await narrow.close();
    }
  }
  assert.deepEqual(errors, []);
  console.log('PASS layout: no sideways scroll or overflow at 390, 820, 1024 and 1440 in both themes, 12px chip floor, labelled stacked comparison cells with their own column headers on phones, question labels and step titles on the exhibit edge on tablets, a narrow hang on phones');
} finally {
  await browser.close();
}
