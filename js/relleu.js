// Corbes de nivell procedurals: el «paper» de fons de la ruta.
// Isolínies d'un camp de soroll suau (marching squares). Deterministes per llavor.
(function () {
  function rng(seed) { let s = seed * 9301 + 49297; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); }
  function camp(seed) {
    const r = rng(seed), b = [];
    for (let i = 0; i < 7; i++) b.push({ x: r() * 1920, y: r() * 1080, s: 260 + r() * 520, h: .5 + r() });
    return (x, y) => b.reduce((a, c) => a + c.h * Math.exp(-((x - c.x) ** 2 + (y - c.y) ** 2) / (2 * c.s * c.s)), 0);
  }
  function isolinies(f, nivells, pas) {
    const W = 1920, H = 1080, nx = Math.ceil(W / pas) + 1, ny = Math.ceil(H / pas) + 1, v = [];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) v[j * nx + i] = f(i * pas, j * pas);
    const out = nivells.map(() => '');
    nivells.forEach((L, k) => {
      let d = '';
      for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
        const a = v[j * nx + i], b = v[j * nx + i + 1], c = v[(j + 1) * nx + i + 1], e = v[(j + 1) * nx + i];
        const x = i * pas, y = j * pas, p = [];
        const it = (v1, v2) => (L - v1) / (v2 - v1);
        if ((a < L) !== (b < L)) p.push([x + pas * it(a, b), y]);
        if ((b < L) !== (c < L)) p.push([x + pas, y + pas * it(b, c)]);
        if ((e < L) !== (c < L)) p.push([x + pas * it(e, c), y + pas]);
        if ((a < L) !== (e < L)) p.push([x, y + pas * it(a, e)]);
        for (let q = 0; q + 1 < p.length; q += 2) d += `M${p[q][0].toFixed(1)} ${p[q][1].toFixed(1)}L${p[q + 1][0].toFixed(1)} ${p[q + 1][1].toFixed(1)}`;
      }
      out[k] = d;
    });
    return out;
  }
  window.dibuixaRelleu = function (svg) {
    const seed = +svg.dataset.seed || 1, n = +svg.dataset.lines || 18, f = camp(seed);
    const max = 1.6, niv = Array.from({ length: n }, (_, i) => .08 + (max - .08) * i / n);
    svg.setAttribute('viewBox', '0 0 1920 1080');
    svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    svg.innerHTML = isolinies(f, niv, 24).map((d, i) => `<path class="${i % 5 === 0 ? 'mestra' : ''}" d="${d}"/>`).join('');
  };
  document.querySelectorAll('svg.relleu').forEach(window.dibuixaRelleu);
})();
