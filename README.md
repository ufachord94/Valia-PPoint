# La ruta Valia · presentació del TR

Presentació web (reveal.js + GSAP) segons la *Guia de la presentació del TR · Valia* (08/12/2026).

## ★ `index.html` · el vol amb scroll (com els vídeos de referència)
Un sol viatge de càmera sobre el **relleu real** del Vallès Oriental: plana amb les llums dels pobles → Montseny →
Turó de l'Home → fageda de Santa Fe entre boira → ens enlairem → el territori es fa mapa i hi apareix la ruta Valia.
El scroll reprodueix el vol fotograma a fotograma; cada escena té una paraula gegant (Vallès · Montseny · <6 % · Fageda · 38 · Valia).
- Obrir: doble clic a `index.html`. Les diapositives clàssiques (reveal.js, 12 parades i notes de l'orador) són a `presentacio.html`. Per presentar amb el comandament: **→ / AvPàg** salta a l'escena següent.
- Tornar a renderitzar el vol (si canvia la càmera o l'estètica): `node render/render.mjs 360 1600 900`
  (escena 3D a `render/escena.js`; es pot veure en directe servint la carpeta i obrint `render/escena.html?t=0.5`).
- Relleu: Terrain Tiles (Mapzen / AWS Open Data), descarregat amb `python3 tools/dem/fetch_dem.py`.
12 parades · 12:40 sobre 15 min · funciona **sense internet**, amb doble clic (Chrome o Edge).

## Diapositives (`presentacio.html`)
- Doble clic a `presentacio.html`. Per presentar: **S** obre la vista de l'orador (notes, temps i pantalla següent).
- No cal instal·lar res: les biblioteques ja són a `vendor/`.

| Tecla | Fa |
|---|---|
| → / espai | Avançar (pantalla o fragment) |
| ↓ | Annex (des de l'última parada) |
| S | Vista de l'orador |
| A | Activar/desactivar animacions (ordinador lent) |
| P | Mode final: amaga les marques taronja «PENDENT» |
| V | Pla B de la demo: vídeo de 20 s |
| B / . | Pantalla negra |

Paràmetres d'URL: `presentacio.html?final` (sense marques) · `?estatic` (sense animacions).

## On es canvia cada cosa
| Fitxer | Què hi ha |
|---|---|
| `dades.json` | **Totes les xifres**, amb font, any i estat. Després d'editar: `npm run dades` |
| `js/config.js` | URL de Slido, de l'app i de la versió de lectura (QR), PWA local i vídeo del pla B |
| `presentacio.html` | Titulars, textos i notes de l'orador (`<aside class="notes">`) |
| `css/valia.css` | Colors, tipografia i escala |
| `assets/seq/` | Seqüències de fotogrames de Blender |

Tot el que té `class="pendent"` surt amb vora taronja fins que el copiem del **TR final** (regla d'or: cap xifra que no hi sigui).

## Renders de Blender (vols de dron)
La tècnica dels vídeos de referència: una seqüència de fotogrames que avança amb el comandament.
1. Blender → Output: PNG, 1920×1080, 24 fps, 120–180 fotogrames (≤ 8 s).
2. Convertir a WebP:
   ```bash
   ffmpeg -i render/%04d.png -c:v libwebp -quality 78 assets/seq/vol-ganxo/f_%04d.webp
   ```
3. Registrar-la a `assets/seq/manifest.js`: `'vol-ganxo': { frames: 150, pattern: 'f_{0000}.webp', fps: 24 }`.

Sense renders, la presentació fa un vol procedural sobre les corbes de nivell (mateix ritme, risc zero).

## Per a desenvolupament
```bash
npm run setup     # instal·la i copia biblioteques a vendor/ + genera js/dades.js
npm run shots     # captures de cada pantalla a captures/ (control de qualitat)
```

## Pendent abans del STOP 1 (guió)
- [ ] Pregunta literal, hipòtesis (2 o 3), fases i frase de conclusió: copiar del TR final
- [ ] Dimensions i pesos de l'IIT + perfil de Caldes
- [ ] % de tasques sense ajuda de la validació 5.7 (ara són provisionals)
- [ ] Apps i funcions del benchmarking (sense xifra de Wikiloc fins a fixar-ne una)
- [ ] Noms, títol, logo i mascota en SVG; silueta de la comarca de l'ICGC
- [ ] Normes del centre (durada, format, ordinador)
