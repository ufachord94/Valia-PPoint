// dades.json és la font única de les xifres. Aquest script en genera dades.js
// (window.DADES) perquè el navegador el pugui llegir des de file://.
import { readFileSync, writeFileSync } from 'node:fs';
const d = JSON.parse(readFileSync('dades.json', 'utf8'));
const pend = d.xifres.filter(x => x.estat === 'PENDENT');
writeFileSync('js/dades.js', '// GENERAT des de dades.json — no editar a mà\nwindow.DADES = ' + JSON.stringify(d, null, 2) + ';\n');
console.log(`js/dades.js generat · ${d.xifres.length} xifres · ${pend.length} pendents: ${pend.map(x => x.id).join(', ')}`);
