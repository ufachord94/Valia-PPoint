// Motor de seqüències: la tècnica dels 4 vídeos de referència, adaptada a una defensa en directe.
// En comptes de scroll, cada pulsació del comandament reprodueix el tram de fotogrames fins a la parada.
// Fotogrames carregats amb <img> (funciona des de file:// i USB, sense internet).
(function () {
  const cache = {};
  function carrega(nom, def) {
    if (cache[nom]) return cache[nom];
    const imgs = [];
    for (let i = 0; i < def.frames; i++) {
      const im = new Image();
      im.decoding = 'async';
      im.src = `assets/seq/${nom}/` + def.pattern.replace(/\{(0+)\}/, (_, z) => String(i + 1).padStart(z.length, '0'));
      imgs.push(im);
    }
    return (cache[nom] = imgs);
  }
  function pinta(canvas, im) {
    if (!im || !im.complete || !im.naturalWidth) return;
    const c = canvas.getContext('2d'), W = canvas.width, H = canvas.height;
    const s = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s;
    c.drawImage(im, (W - w) / 2, (H - h) / 2, w, h);
  }
  // Precarrega la seqüència d'una diapositiva abans d'arribar-hi
  window.precarregaSeq = function (section) {
    const nom = section && section.dataset.seq, def = nom && window.SEQ && window.SEQ[nom];
    if (def) carrega(nom, def);
  };
  // Reprodueix la seqüència; retorna la timeline de GSAP
  window.reprodueixSeq = function (section, senseAnim) {
    const nom = section.dataset.seq, def = window.SEQ && window.SEQ[nom];
    const canvas = section.querySelector('canvas'), fb = section.querySelector('.seq-fallback'), info = section.querySelector('.seq-info');
    if (def) {
      canvas.width = 1920; canvas.height = 1080; fb.style.display = 'none'; info.textContent = '';
      const imgs = carrega(nom, def), st = { f: 0 };
      if (senseAnim) { pinta(canvas, imgs[imgs.length - 1]); return null; }
      return gsap.to(st, { f: imgs.length - 1, duration: imgs.length / (def.fps || 24), ease: 'none',
        onUpdate: () => pinta(canvas, imgs[Math.round(st.f)]) });
    }
    // Sense renders encara: vol procedural sobre les corbes de nivell (mateix ritme, risc zero)
    canvas.style.display = 'none';
    info.textContent = 'Vol de dron · render de Blender pendent';
    if (senseAnim) return null;
    return gsap.fromTo(fb, { scale: 1, xPercent: 0, yPercent: 0, rotate: 0, transformOrigin: '30% 70%' },
      { scale: 2.4, xPercent: -12, yPercent: -8, rotate: -6, duration: 8, ease: 'power1.inOut' });
  };
})();
