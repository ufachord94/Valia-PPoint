// La ruta Valia · versió de scroll
// El scroll reprodueix els fotogrames del vol 3D (com als vídeos de referència).
// Amb el comandament: → ↓ AvPàg espai = escena següent · ← ↑ RePàg = anterior.
(function () {
  gsap.registerPlugin(ScrollTrigger, SplitText);
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const SEQ = window.VOL || { frames: 0 };
  const D = {}; (window.DADES ? window.DADES.xifres : []).forEach(x => (D[x.id] = x));
  const nf = (v, dec = 0) => Number(v).toLocaleString('ca-ES', { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: 'always' });

  // ---------- xifres des de dades.json ----------
  $$('[data-dada]').forEach(el => { const x = D[el.dataset.dada]; if (x && x.valor != null) el.textContent = nf(x.valor, x.valor % 1 ? 1 : 0); });
  $$('[data-dada-text]').forEach(el => { const x = D[el.dataset.dadaText]; if (x) el.textContent = nf(x.valor, 1) + ' %'; });
  const fp = $('#fonts-peu'); if (fp) fp.textContent = ['visites_montseny', 'bus_parc', 'poblacio', 'pressio_poblacio', 'municipis'].map(id => D[id] && `${D[id].font} (${D[id].any})`).filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join(' · ');

  // ---------- fotogrames ----------
  const canvas = $('#vol'), ctx = canvas.getContext('2d');
  const imgs = [];
  let carregades = 0;
  const pad = n => String(n).padStart(4, '0');
  const loader = document.createElement('div'); loader.id = 'carrega';
  loader.innerHTML = `<div>Carregant el Vallès…<small id="pc">0 %</small></div>`; document.body.appendChild(loader);
  for (let i = 0; i < SEQ.frames; i++) {
    const im = new Image(); im.src = `assets/seq/vol/f_${pad(i + 1)}.webp`;
    im.onload = im.onerror = () => { carregades++; $('#pc').textContent = Math.round(carregades / SEQ.frames * 100) + ' %'; if (carregades === SEQ.frames) loader.classList.add('fora'); if (i === 0) dibuixa(0); };
    imgs.push(im);
  }
  if (!SEQ.frames) loader.classList.add('fora');
  let cover = { s: 1, ox: 0, oy: 0, w: 1600, h: 900 };
  function mida() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr;
    const iw = SEQ.w || 1600, ih = SEQ.h || 900, s = Math.max(canvas.width / iw, canvas.height / ih);
    cover = { s, ox: (canvas.width - iw * s) / 2, oy: (canvas.height - ih * s) / 2, w: iw, h: ih, dpr };
    dibuixa(Math.round(estat.f));
  }
  const estat = { f: 0, objectiu: 0 };
  function dibuixa(i) {
    const im = imgs[Math.max(0, Math.min(imgs.length - 1, i))];
    if (!im || !im.complete || !im.naturalWidth) return;
    ctx.drawImage(im, cover.ox, cover.oy, cover.w * cover.s, cover.h * cover.s);
  }
  // suavitzat: el fotograma persegueix el scroll (com Lenis), sense salts
  let ultim = -1;
  gsap.ticker.add(() => {
    estat.f += (estat.objectiu - estat.f) * .16;
    const i = Math.round(estat.f); if (i !== ultim) { dibuixa(i); ultim = i; }
  });

  // ---------- el vol: les 6 primeres escenes ----------
  const escenes = $$('.escena');
  const primera = escenes[0], darrera = escenes[escenes.length - 1];
  ScrollTrigger.create({
    trigger: primera, start: 'top top', endTrigger: darrera, end: 'bottom bottom',
    onUpdate: st => { estat.objectiu = st.progress * (SEQ.frames - 1); },
  });

  // ---------- text de cada escena: entra desenfocat, surt desenfocat ----------
  escenes.forEach(sec => {
    const txt = $('.text', sec), g = $('.gegant', sec);
    const split = new SplitText(g, { type: 'chars' });
    const tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom bottom', scrub: .6 } });
    tl.fromTo(split.chars, { opacity: 0, filter: 'blur(14px)', yPercent: 30 }, { opacity: 1, filter: 'blur(0px)', yPercent: 0, stagger: .02, duration: .25, ease: 'power2.out' })
      .fromTo([$('.pre', sec), $('.sub', sec)], { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .15 }, '<.1')
      .to({}, { duration: .4 })
      .to(txt, { opacity: 0, filter: 'blur(10px)', y: -30, duration: .2, ease: 'power1.in' });
  });
  // l'última escena (Valia) no s'esvaeix fins al carrusel
  // etiquetes de les parades sobre el mapa final
  const et = $('#etiquetes');
  (SEQ.parades || []).forEach(p => { const s = document.createElement('span'); s.textContent = p.nom; s.dataset.x = p.x; s.dataset.y = p.y; et.appendChild(s); });
  function colocaEtiquetes() {
    $$('span', et).forEach(s => { s.style.left = (cover.ox + s.dataset.x * cover.w * cover.s) / cover.dpr + 'px'; s.style.top = (cover.oy + s.dataset.y * cover.h * cover.s) / cover.dpr + 'px'; });
  }
  gsap.to($$('span', et), { opacity: 1, stagger: .05, scrollTrigger: { trigger: darrera, start: '55% bottom', end: '85% bottom', scrub: true } });

  // ---------- carrusel horitzontal ----------
  const cs = $('.cartes-sec'), cartes = $('.cartes');
  gsap.to('#vol, #etiquetes', { opacity: .18, scrollTrigger: { trigger: cs, start: 'top bottom', end: 'top 30%', scrub: true } });
  gsap.fromTo(cartes, { x: () => innerWidth * .35 }, { x: () => -(cartes.scrollWidth - innerWidth * .65), ease: 'none', scrollTrigger: { trigger: cs, start: 'top top', end: 'bottom bottom', scrub: .6, invalidateOnRefresh: true } });

  // ---------- tancament: tornem a la primera imatge del Vallès ----------
  const tc = $('.tancar');
  ScrollTrigger.create({ trigger: tc, start: 'top 60%', onEnter: () => { estat.objectiu = estat.f = 0; ultim = -1; }, onLeaveBack: () => { estat.objectiu = estat.f = SEQ.frames - 1; ultim = -1; } });
  gsap.to('#vol', { opacity: .9, scrollTrigger: { trigger: tc, start: 'top 60%', end: 'top 10%', scrub: true } });
  gsap.set('#etiquetes', { autoAlpha: 1 });
  ScrollTrigger.create({ trigger: tc, start: 'top 60%', onToggle: st => gsap.to('#etiquetes', { autoAlpha: st.isActive || st.progress > 0 ? 0 : 1, duration: .3 }) });
  const lema = new SplitText($('.lema', tc), { type: 'lines' });
  gsap.from(lema.lines, { opacity: 0, y: 60, filter: 'blur(12px)', stagger: .15, scrollTrigger: { trigger: tc, start: 'top 50%', end: 'top 0%', scrub: .6 } });

  // ---------- peu: índex, barra i temps ----------
  const seccions = $$('#scroll > section'), TOT = 12;
  ScrollTrigger.create({
    start: 0, end: 'max', onUpdate: st => {
      $('#barra').style.width = st.progress * 100 + '%';
      const s = Math.round(st.progress * TOT);
      $('#t-act').textContent = '00:' + String(s).padStart(2, '0');
      const y = scrollY + innerHeight * .5; let k = 0;
      seccions.forEach((sec, i) => { if (sec.offsetTop <= y) k = i; });
      $('#idx-n').textContent = String(k + 1).padStart(2, '0');
      $('#idx-nom').textContent = seccions[k].dataset.nom.toUpperCase();
    },
  });
  $('#t-tot').textContent = '00:' + TOT;

  // ---------- comandament: una pulsació = una escena (presentar sense scroll) ----------
  const parades = () => seccions.map(s => s.classList.contains('escena') ? s.offsetTop + (s.offsetHeight - innerHeight) * .55 : s.classList.contains('cartes-sec') ? s.offsetTop + (s.offsetHeight - innerHeight) : s.offsetTop + innerHeight * .6);
  let anim = null;
  function ves(dir) {
    const ps = parades(), y = scrollY;
    const desti = dir > 0 ? ps.find(p => p > y + 8) : [...ps].reverse().find(p => p < y - 8);
    if (desti == null) return;
    anim && anim.kill();
    const o = { y }; anim = gsap.to(o, { y: desti, duration: Math.min(3.2, .9 + Math.abs(desti - y) / innerHeight * .55), ease: 'power2.inOut', onUpdate: () => scrollTo(0, o.y) });
  }
  addEventListener('keydown', e => {
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); ves(1); }
    if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); ves(-1); }
  });

  addEventListener('resize', () => { mida(); colocaEtiquetes(); });
  mida(); colocaEtiquetes();
})();
