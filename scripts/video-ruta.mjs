// Grava un vídeo del scroll de ruta.html (com els vídeos de referència) i captures de cada escena.
// Ús: node scripts/video-ruta.mjs  → captures/ruta.webm + captures/ruta/NN.png
import { createRequire } from 'node:module';
import { mkdirSync, readdirSync, renameSync } from 'node:fs';
import { resolve } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
mkdirSync('captures/ruta', { recursive: true });
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, recordVideo: { dir: 'captures/video-tmp', size: { width: 1280, height: 720 } } });
const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto('file://' + resolve('index.html'));
await p.waitForFunction(() => document.querySelector('#carrega')?.classList.contains('fora'), null, { timeout: 120000 });
await p.waitForTimeout(800);
const max = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
// scroll continu i suau, com amb el trackpad
const durada = 26000, pas = 1000 / 30; let n = 0;
for (let t = 0; t <= durada; t += pas) {
  const f = t / durada, e = f < .5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
  await p.evaluate(y => scrollTo(0, y), e * max * .5 + f * max * .5);
  await p.waitForTimeout(pas);
  if (Math.round(t) % 2000 < pas) await p.screenshot({ path: `captures/ruta/${String(n++).padStart(2, '0')}.png` });
}
await p.waitForTimeout(1200);
await ctx.close(); await b.close();
const v = readdirSync('captures/video-tmp')[0]; renameSync('captures/video-tmp/' + v, 'captures/ruta.webm');
console.log('fet', n, 'captures', errs.length ? '\nERRORS ' + errs.join('\n') : '');
