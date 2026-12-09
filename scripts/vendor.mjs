// Copia les biblioteques a vendor/ perquè la presentació funcioni sense internet
// i obrint index.html amb doble clic (sense mòduls ES ni fetch).
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
const nm = 'node_modules/';
const files = {
  'reveal.js/dist/reveal.js': 'reveal.js',
  'reveal.js/dist/reveal.css': 'reveal.css',
  'reveal.js/dist/reset.css': 'reset.css',
  'reveal.js/dist/plugin/notes.js': 'notes.js',
  'gsap/dist/gsap.min.js': 'gsap.min.js',
  'gsap/dist/DrawSVGPlugin.min.js': 'DrawSVGPlugin.min.js',
  'gsap/dist/MotionPathPlugin.min.js': 'MotionPathPlugin.min.js',
  'gsap/dist/Flip.min.js': 'Flip.min.js',
  'gsap/dist/SplitText.min.js': 'SplitText.min.js',
  'qrcode-generator/qrcode.js': 'qrcode.js',
  'three/build/three.module.js': 'three.module.js',
  'three/build/three.core.js': 'three.core.js',
  'gsap/dist/ScrollTrigger.min.js': 'ScrollTrigger.min.js',
};
mkdirSync('vendor/fonts', { recursive: true });
for (const [src, dst] of Object.entries(files)) cpSync(nm + src, 'vendor/' + dst);
const fonts = [
  ['@fontsource-variable/fraunces/files/fraunces-latin-wght-normal.woff2', 'Fraunces', 'normal'],
  ['@fontsource-variable/fraunces/files/fraunces-latin-wght-italic.woff2', 'Fraunces', 'italic'],
  ['@fontsource-variable/inter/files/inter-latin-wght-normal.woff2', 'Inter', 'normal'],
];
let css = '/* Generat per scripts/vendor.mjs · OFL 1.1 */\n';
for (const [src, fam, style] of fonts) {
  const name = src.split('/').pop();
  cpSync(nm + src, 'vendor/fonts/' + name);
  css += `@font-face{font-family:'${fam}';font-style:${style};font-display:block;font-weight:100 900;src:url('fonts/${name}') format('woff2');}\n`;
}
writeFileSync('vendor/fonts.css', css);
console.log('vendor/ llest');
