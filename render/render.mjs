// Renderitza l'escena 3D a fotogrames WebP per a la versió de scroll.
// Ús: node render/render.mjs [fotogrames=360] [amplada=1600] [alçada=900]   (o: --prova 0,0.3,0.6)
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const args = process.argv.slice(2), prova = args.includes('--prova') ? args[args.indexOf('--prova') + 1].split(',').map(Number) : null;
const N = +args.find(a => /^\d+$/.test(a)) || 360, Wd = +(args[1] && /^\d+$/.test(args[1]) ? args[1] : 1600), Hd = +(args[2] && /^\d+$/.test(args[2]) ? args[2] : 900);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.f32': 'application/octet-stream' };
const srv = createServer(async (q, r) => { try { const f = resolve('.' + decodeURIComponent(q.url.split('?')[0])); const buf = await readFile(f); r.writeHead(200, { 'content-type': MIME[extname(f)] || 'application/octet-stream' }); r.end(buf); } catch { r.writeHead(404); r.end(); } }).listen(8765);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: Wd, height: Hd } });
p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => m.type() !== 'warning' && console.log('CONSOLE', m.type(), m.text().slice(0, 300)));
await p.goto(`http://localhost:8765/render/escena.html?w=${Wd}&h=${Hd}`);
await p.waitForFunction(() => window.LLEST, null, { timeout: 120000 });
const out = prova ? 'captures/prova' : 'assets/seq/vol'; mkdirSync(out, { recursive: true });
const llista = prova || Array.from({ length: N }, (_, i) => i / (N - 1));
const t0 = Date.now();
for (const [i, t] of llista.entries()) {
  const url = await p.evaluate(t => { window.posa(t); return document.querySelector('canvas').toDataURL('image/webp', 0.82); }, t);
  writeFileSync(`${out}/f_${String(i + 1).padStart(4, '0')}.webp`, Buffer.from(url.split(',')[1], 'base64'));
  if (i % 20 === 0) console.log(`${i + 1}/${llista.length} · ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
if (!prova) {
  const parades = await p.evaluate(() => window.paradesPantalla());
  writeFileSync(`${out}/manifest.js`, '// GENERAT per render/render.mjs\nwindow.VOL = ' + JSON.stringify({ frames: llista.length, w: Wd, h: Hd, parades }, null, 1) + ';\n');
}
await b.close(); srv.close(); console.log('fet:', out);
