import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { arrivalProgress } from '../src/scripts/arrival/timeline.js';

const source = path => readFileSync(new URL(`../${path}`, import.meta.url));

test('arrival clock has exact endpoints, stays monotonic, and eases both ends', () => {
  assert.equal(arrivalProgress(0), 0);
  assert.equal(arrivalProgress(1), 1);
  let previous = 0;
  for (let i = 1; i <= 1000; i++) {
    const p = arrivalProgress(i / 1000);
    assert.ok(p >= previous && p <= 1);
    previous = p;
  }
  const speed = t => (arrivalProgress(t + .001) - arrivalProgress(t)) / .001;
  assert.ok(speed(.4) > speed(.02) * 3);
  assert.ok(speed(.4) > speed(.97) * 3);
  for (let i = 1; i < 999; i++) assert.ok(Math.abs(speed(i / 1000) - speed((i - 1) / 1000)) < .02);
});

test('a slow network gives the entrance up early: one decision time for the inline fallback and the module, a 3 s cap, the same Save-Data skip', () => {
  // The inline opener is rendered from its own file so the Content Security Policy can hash it (src/lib/inline-scripts.ts).
  assert.match(String(source('src/components/CosmicArrival.astro')), /<script is:inline data-arrival-gate set:html=\{inlineScripts\.arrivalGate\}><\/script>/);
  const inline = String(source('src/scripts/inline/arrival-gate.js'));
  const entry = String(source('src/scripts/arrival/entry.js'));
  const [, inlineBeats, inlineCap, beat] = (inline.match(/cosmicArrivalFallback=setInterval\(.*?Beats<(\d+)&&.*?Opened<(\d+)\).*?,(\d+)\);/) ?? []).map(Number);
  const [decide, moduleCap] = ['DECIDE', 'PREPARE_CAP'].map(name => Number(entry.match(new RegExp(`${name}=(\\d+)`))?.[1]));
  // Owner, 2026-12-23: a slow network held a black screen for the whole cap before the entrance gave up.
  assert.deepEqual([inlineBeats, inlineCap], [decide, moduleCap], 'The inline fallback gives up when entry.js would');
  assert.ok(beat === 100 && decide >= 12 && decide <= 15, `The 3-D module must be here within about 1.5 s (${decide} beats of ${beat} ms)`);
  assert.match(entry, /beats=event\?-Infinity:window\.cosmicArrivalBeats\|\|0/, 'The module carries on the inline count; a replay, asked for, is not decided early');
  assert.ok(moduleCap >= 2500 && moduleCap <= 3000, `Preparing cap stays near 3 s (${moduleCap} ms)`);
  assert.match(entry, /until=opened\+\(event\?REPLAY_CAP:PREPARE_CAP\)/, 'The module counts the cap from when the dialog opened');
  assert.match(entry, /if\(now>=until\|\|rest&&now\+rest\+SETTLE>until\)finish\(\)/, 'The cap ends the wait, and the pace of the Earth maps can end it before');
  assert.match(String(source('src/scripts/arrival/solar.js')), /dispose\(\)\{disposed=true;line\.abort\(\);/, 'Leaving the entrance stops the Earth maps');
  for (const text of [inline, entry]) assert.match(text, /navigator\.connection\?\.saveData/, 'Save-Data skips the entrance');
});

test('arrival and orbit view use viewport-sized Earth maps derived from the 4096 originals', () => {
  // Lossy WebP: the VP8 key frame stores 14-bit width and height after its start code.
  const size = path => {
    const data = source(`public/assets/img/arrival/${path}`);
    assert.equal(data.toString('ascii', 8, 16), 'WEBPVP8 ', `${path} is a simple lossy WebP`);
    return [data.readUInt16LE(26) & 0x3fff, data.readUInt16LE(28) & 0x3fff];
  };
  for (const name of ['earth-day', 'earth-night']) {
    assert.deepEqual(size(`${name}-2048.webp`), [2048, 1024]);
    assert.deepEqual(size(`${name}-1024.webp`), [1024, 512]);
  }
  const solar = String(source('src/scripts/arrival/solar.js')), orbit = String(source('src/scripts/planetary-renderer.js'));
  assert.match(solar, /const res=innerWidth<700\?1024:2048;/);
  assert.match(solar, /earth-day-\$\{res\}\.webp/);
  assert.match(solar, /earth-night-\$\{res\}\.webp/);
  assert.match(orbit, /earth-day-\$\{innerWidth<700\?1024:2048\}\.webp/);
  for (const text of [solar, orbit]) assert.doesNotMatch(text, /earth-(day|night)\.jpg/, 'the entrance and orbit view use the WebP derivatives; earth-day.jpg stays only for the sample-missions close-up');
});

test('the chapter caption joins at progress .10, so entry.js keeps writing the progress the stylesheet reads', () => {
  // components/arrival.css hides .arrival-sequence while #cosmic-arrival has no data-progress, "0" or a value starting
  // "0.0" (2026-11-26, calmer chrome); that holds only while entry.js writes p.toFixed(3) and '0' at play.
  const entry = String(source('src/scripts/arrival/entry.js'));
  assert.match(entry, /gate\.dataset\.progress=p\.toFixed\(3\)/, 'entry.js writes the progress with three decimals');
  assert.match(entry, /gate\.dataset\.progress='0'/, 'entry.js writes "0" when the entrance starts');
  const css = String(source('src/styles/folio/components/arrival.css'));
  assert.match(css, /:where\(#cosmic-arrival\):is\(:not\(\[data-progress\]\), \[data-progress="0"\], \[data-progress\^="0\.0"\]\) \.arrival-sequence \{\s*opacity: 0;/);
  assert.equal((0.099).toFixed(3).startsWith('0.0'), true);
  assert.equal((0.1).toFixed(3).startsWith('0.0'), false);
});
