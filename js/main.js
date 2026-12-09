// La ruta Valia · lògica de la presentació
(function () {
  gsap.registerPlugin(DrawSVGPlugin, MotionPathPlugin, Flip, SplitText);
  const CFG = window.CONFIG || {}, D = {};
  (window.DADES ? window.DADES.xifres : []).forEach(x => (D[x.id] = x));
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  let senseAnim = new URLSearchParams(location.search).has('estatic');
  if (senseAnim) document.body.classList.add('sense-anim');
  if (new URLSearchParams(location.search).has('final')) document.body.classList.add('final');
  const nf = (v, dec = 0) => Number(v).toLocaleString('ca-ES', { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: 'always' });

  // ---------- 1. Xifres des de dades.json ----------
  $$('[data-dada]').forEach(el => {
    const x = D[el.dataset.dada]; if (!x || x.valor == null) return;
    el.dataset.to = x.valor; el.textContent = nf(x.valor, +el.dataset.dec || 0);
    if (x.estat === 'PENDENT') { el.classList.add('pendent'); el.dataset.pendent = 'Dada PENDENT de verificar'; }
  });
  $$('[data-dada-text]').forEach(el => { const x = D[el.dataset.dadaText]; if (x) el.textContent = nf(x.valor, 1) + ' %'; });
  $$('[data-font]').forEach(el => { const x = D[el.dataset.font]; if (x) el.textContent = `Font: ${x.font}, ${x.any}` + (x.estat === 'simulacio' ? ' · Simulació' : ''); });
  const tf = $('#taula-fonts');
  if (tf && window.DADES) tf.innerHTML = '<thead><tr><th>Dada</th><th>Valor</th><th>Any</th><th>Font</th><th>Estat</th></tr></thead><tbody>' +
    window.DADES.xifres.map(x => `<tr><td>${x.dada}</td><td>${x.text || (x.valor != null ? nf(x.valor, x.valor % 1 ? 1 : 0) + ' ' + x.unitat : '—')}</td><td>${x.any}</td><td>${x.font}</td><td>${x.estat}</td></tr>`).join('') + '</tbody>';

  // ---------- 2. QR locals (sense internet) ----------
  const urls = { slido: CFG.slidoUrl, app: CFG.appUrl, lectura: CFG.lecturaUrl };
  $$('[data-qr]').forEach(el => {
    const u = urls[el.dataset.qr];
    if (!u) { el.classList.add('buit', 'pendent'); el.dataset.pendent = 'URL a js/config.js'; el.innerHTML = 'QR<br>pendent'; return; }
    const q = qrcode(0, 'M'); q.addData(u); q.make();
    el.innerHTML = q.createSvgTag({ cellSize: 8, margin: 0, scalable: true });
  });

  // ---------- 3. Elements generats ----------
  const mos = $('.mosaic'); if (mos) mos.innerHTML = Array.from({ length: 38 }, (_, i) => `<i class="${i < 25 ? 'baixa' : ''}"></i>`).join('');
  // Sender de la metodologia: 10 fites agrupades per mètode
  const traç = $('.sender .traç'), fites = $('.sender .fites');
  if (traç) {
    const L = traç.getTotalLength(), metodes = [['Teoria', 0, 1], ['Benchmarking', 2, 3], ['Prototip', 4, 6], ['Simulació', 7, 8], ['IIT', 9, 9]];
    let h = '';
    for (let i = 0; i < 10; i++) { const p = traç.getPointAtLength(L * (0.04 + i * 0.1)); h += `<g class="fita"><circle cx="${p.x}" cy="${p.y}" r="24"/><text class="n" x="${p.x}" y="${p.y + 8}">${i + 1}</text></g>`; }
    metodes.forEach(([nom, a, b], k) => { const p = traç.getPointAtLength(L * (0.04 + (a + b) / 2 * 0.1)); h += `<text class="metode" x="${p.x}" y="${p.y + (k % 2 ? 90 : -56)}" text-anchor="middle">${nom}</text>`; });
    fites.innerHTML = h;
  }
  // Radar de l'IIT (valors provisionals fins copiar el perfil de Caldes del TR)
  const radar = $('.radar');
  if (radar) {
    const noms = ['CO₂e', 'Accés', 'Activitat', 'Km0', 'Patrimoni'], val = [0.82, 0.64, 0.74, 0.55, 0.7], R = 230;
    const pt = (i, r) => [Math.sin(i * 2 * Math.PI / 5) * r, -Math.cos(i * 2 * Math.PI / 5) * r];
    let h = '';
    [0.25, 0.5, 0.75, 1].forEach(f => h += `<polygon class="anell" points="${noms.map((_, i) => pt(i, R * f).join(',')).join(' ')}"/>`);
    noms.forEach((n, i) => { const [x, y] = pt(i, R), [tx, ty] = pt(i, R + 48); h += `<line class="eix" x1="0" y1="0" x2="${x}" y2="${y}"/><text x="${tx}" y="${ty + 8}" text-anchor="middle">${n}</text>`; });
    h += `<polygon class="perfil" points="${val.map((v, i) => pt(i, R * v).join(',')).join(' ')}"/>`;
    radar.innerHTML = h;
  }

  // ---------- 4. Línia de ruta (motiu que uneix totes les pantalles) ----------
  const LLOCS = ['Inici', 'Santa Fe del Montseny', "Turó de l'Home", 'Vol sobre la comarca', 'Plana del Vallès', 'Granollers', 'Sant Miquel del Fai', 'Caldes de Montbui', 'Montnegre-Corredor', 'Gallecs', 'Bosc al capvespre', 'Mirador final', "La càmera s'enlaira"];
  const rsvg = $('#ruta svg'), N = LLOCS.length, X0 = 120, X1 = 1800;
  let d = `M${X0} 58`;
  for (let i = 1; i < N; i++) { const x = X0 + (X1 - X0) * i / (N - 1), xp = X0 + (X1 - X0) * (i - 1) / (N - 1), y = i % 2 ? 46 : 62; d += ` C ${xp + 50} ${i % 2 ? 62 : 46}, ${x - 50} ${y}, ${x} ${y}`; }
  rsvg.innerHTML = `<path class="camí-base" d="${d}"/><path class="camí-fet" d="${d}"/>` +
    LLOCS.map((n, i) => { const x = X0 + (X1 - X0) * i / (N - 1), y = i === 0 ? 58 : (i % 2 ? 46 : 62); return `<circle class="stop" cx="${x}" cy="${y}" r="8"/><text class="lloc" x="${x}" y="${y + 32}" text-anchor="${i === 0 ? 'start' : i === N - 1 ? 'end' : 'middle'}">${n}</text>`; }).join('') +
    `<g id="mascota-ruta"><circle r="15" fill="#00A86B"/><path d="M0 -9C-6 -4 -7 2 0 9 7 2 6 -4 0 -9Z" fill="#0B3D2A"/></g>`;
  const camiFet = $('.camí-fet', rsvg), stops = $$('.stop', rsvg), llocs = $$('.lloc', rsvg);
  let stopActual = -1;
  function mouRuta(s) {
    if (s === stopActual) return;
    const f = s / (N - 1), dur = senseAnim ? 0 : 1.1, des = stopActual < 0 ? 0 : stopActual / (N - 1);
    gsap.to(camiFet, { drawSVG: `0% ${f * 100}%`, duration: dur, ease: 'power2.inOut' });
    gsap.fromTo('#mascota-ruta', { motionPath: { path: camiFet, align: camiFet, alignOrigin: [0.5, 0.5], start: des, end: des } },
      { motionPath: { path: camiFet, align: camiFet, alignOrigin: [0.5, 0.5], start: des, end: Math.max(f, 0.0001) }, duration: dur, ease: 'power2.inOut' });
    stops.forEach((c, i) => c.classList.toggle('fet', i <= s));
    llocs.forEach((t, i) => t.classList.toggle('actual', i === s));
    stopActual = s;
  }

  // ---------- 5. Animacions per pantalla (cadascuna amb un propòsit) ----------
  const comptador = (sec) => $$('.count', sec).forEach(el => {
    const to = +el.dataset.to, dec = +el.dataset.dec || 0; if (isNaN(to)) return;
    if (senseAnim) { el.textContent = nf(to, dec); return; }
    const o = { v: 0 }; gsap.to(o, { v: to, duration: .8, ease: 'power2.out', onUpdate: () => (el.textContent = nf(o.v, dec)) });
  });
  const barres = (sec, sel) => $$(sel, sec).forEach((el, i) => gsap.fromTo(el, { width: 0 }, { width: el.dataset.w + '%', duration: senseAnim ? 0 : 1, delay: senseAnim ? 0 : .2 + i * .15, ease: 'power2.out' }));
  const splits = new Map();
  const titularSplit = (sec) => $$('.split', sec).forEach(el => {
    if (!splits.has(el)) splits.set(el, new SplitText(el, { type: 'words' }));
    if (!senseAnim) gsap.from(splits.get(el).words, { opacity: 0, y: 30, duration: .6, stagger: .08, ease: 'power2.out' });
  });
  let compte;
  const ANIM = {
    portada(sec) {
      if (senseAnim) return;
      gsap.fromTo($('.silueta', sec), { drawSVG: '0%' }, { drawSVG: '100%', duration: 2.4, ease: 'power1.inOut' });
      gsap.fromTo($('.ruta-portada', sec), { drawSVG: '0%' }, { drawSVG: '100%', duration: 2, delay: 1.6, ease: 'power2.inOut', repeat: -1, repeatDelay: 3, yoyo: false });
    },
    votacio(sec) {
      const el = $('[data-compte]', sec); clearInterval(compte);
      let t = CFG.tempsVotacio || 15; el.textContent = t + ' s';
      compte = setInterval(() => { t--; el.textContent = Math.max(t, 0) + ' s'; if (t <= 0) clearInterval(compte); }, 1000);
    },
    revelacio: comptador,
    seq(sec) { window.reprodueixSeq(sec, senseAnim); },
    eslogan: titularSplit,
    sender(sec) { if (!senseAnim) { gsap.fromTo($('.traç', sec), { drawSVG: '0%' }, { drawSVG: '100%', duration: 1.2, ease: 'power2.inOut' }); gsap.from($$('.fita, .metode', sec), { opacity: 0, scale: .6, transformOrigin: 'center', duration: .4, stagger: .07, delay: .3 }); } },
    territori(sec) { comptador(sec); barres(sec, '.ple'); if (!senseAnim) gsap.from($$('.mosaic i', sec), { scale: 0, duration: .4, stagger: .015, ease: 'back.out(2)' }); },
    solucio(sec) {
      const path = $('#ruta-solucio', sec), punts = $$('.punt', sec), n = $('#punts-n', sec), st = { p: 0 };
      punts.forEach(p => p.classList.remove('actiu'));
      if (senseAnim) { gsap.set('#mascota', { motionPath: { path, align: path, alignOrigin: [.5, .5], start: 1, end: 1 } }); punts.forEach(p => p.classList.add('actiu')); n.textContent = '100'; return; }
      gsap.fromTo(path, { drawSVG: '0%' }, { drawSVG: '100%', duration: 4, ease: 'none' });
      gsap.fromTo('#mascota', { motionPath: { path, align: path, alignOrigin: [.5, .5], start: 0, end: 0 } }, {
        motionPath: { path, align: path, alignOrigin: [.5, .5], start: 0, end: 1 }, duration: 4, ease: 'none',
        onUpdate() { const pr = this.progress(); punts.forEach((p, i) => { if (pr >= +p.dataset.t - .01 && !p.classList.contains('actiu')) { p.classList.add('actiu'); gsap.to(st, { p: i * 100 / 3, duration: .4, onUpdate: () => (n.textContent = Math.round(st.p)) }); } }); }
      });
    },
    iit(sec) { if (!senseAnim) gsap.from($$('.formula .t', sec), { opacity: 0, y: 40, duration: .5, stagger: .15 }); },
    validacio(sec) { comptador(sec); barres(sec, '.ple, .valor'); },
    limitacions(sec) { if (!senseAnim) gsap.from($$('.tram .fet', sec), { attr: { x2: 5 }, duration: 1, stagger: .15, ease: 'power2.out' }); },
    tancament: titularSplit,
  };

  // Fusió dels quatre mòbils en un (GSAP Flip)
  function fusiona(sec, endavant) {
    const box = $('.mobils', sec), valia = $('.mobil.valia', sec), st = Flip.getState($$('.mobil', sec));
    valia.hidden = !endavant; box.classList.toggle('fusionat', endavant);
    if (!senseAnim) Flip.from(st, { duration: .9, ease: 'power2.inOut', absolute: true, onEnter: el => gsap.fromTo(el, { opacity: 0, scale: .6 }, { opacity: 1, scale: 1, duration: .6 }), onLeave: el => gsap.to(el, { opacity: 0, scale: .6, duration: .5 }) });
  }

  // ---------- 6. Reveal ----------
  const deck = Reveal;
  const OPCIONS = ({
    width: 1920, height: 1080, margin: 0, minScale: .1, maxScale: 3,
    center: false, hash: true, controls: false, progress: false, slideNumber: false,
    transition: 'fade', transitionSpeed: 'default', backgroundTransition: 'fade',
    plugins: [RevealNotes],
    keyboard: {
      65: () => { senseAnim = !senseAnim; document.body.classList.toggle('sense-anim', senseAnim); }, // A
      80: () => document.body.classList.toggle('final'),                                             // P
      86: () => planB(),                                                                              // V
    },
  });
  function planB() {
    const v = $('[data-plan-b]'), ifr = $('[data-src-pwa]');
    if (!CFG.videoPlaB) return;
    const on = v.style.display === 'none';
    if (on) { v.src = CFG.videoPlaB; v.style.display = 'block'; ifr.style.display = 'none'; v.currentTime = 0; v.play(); }
    else { v.pause(); v.style.display = 'none'; ifr.style.display = 'block'; }
  }
  function entra(sec) {
    if (!sec) return;
    document.body.classList.toggle('fosc', sec.classList.contains('cine'));
    $('#ruta').classList.toggle('amagat', sec.dataset.stop === '0' || sec.dataset.anim === 'negre' || !!sec.dataset.seq);
    mouRuta(+sec.dataset.stop || 0);
    const a = ANIM[sec.dataset.anim]; if (a) a(sec);
    if (sec.dataset.anim === 'demo' && CFG.pwaLocal) { const f = $('[data-src-pwa]', sec); if (!f.src) { f.src = CFG.pwaLocal; $('.buit', sec).remove(); } }
    const seg = deck.getSlides()[deck.getSlides().indexOf(sec) + 1]; window.precarregaSeq(seg);
  }
  deck.on('ready', e => entra(e.currentSlide));
  deck.on('slidechanged', e => entra(e.currentSlide));
  deck.on('fragmentshown', e => { if (e.fragment.dataset.accio === 'fusiona') fusiona(e.fragment.closest('section'), true); });
  deck.on('fragmenthidden', e => { if (e.fragment.dataset.accio === 'fusiona') fusiona(e.fragment.closest('section'), false); });
  deck.initialize(OPCIONS);
  window.deck = deck;
})();
