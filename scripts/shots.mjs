// Captures de control de qualitat: una per pantalla (i opcionalment a 1024×768).
// Ús: npm run shots  ·  node scripts/shots.mjs 1024x768
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
const [w, h] = (process.argv[2] || '1920x1080').split('x').map(Number);
const dir = `captures/${w}x${h}`; mkdirSync(dir, { recursive: true });
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: w, height: h } });
const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
await p.goto('file://' + resolve('presentacio.html') + (process.argv[3] || '?estatic'));
await p.waitForFunction(() => window.deck && deck.isReady()); await p.waitForTimeout(400);
const total = await p.evaluate(() => deck.getTotalSlides());
for (let i = 0; i < total; i++) {
  await p.evaluate(() => { const f = deck.availableFragments(); for (let k = 0; k < 20 && deck.availableFragments().next; k++) deck.nextFragment(); });
  await p.waitForTimeout(700);
  const { h: hh, v } = await p.evaluate(() => deck.getIndices());
  await p.screenshot({ path: `${dir}/${String(i).padStart(2, '0')}_${hh}-${v}.png` });
  await p.evaluate(() => { if (deck.availableRoutes().down) deck.down(); else deck.next(); });
}
console.log(`${total} captures a ${dir}`); if (errs.length) console.log('ERRORS:\n' + errs.join('\n'));
await b.close();
