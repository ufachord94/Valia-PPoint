// =====================================================================
//  La ruta Valia · escena 3D del vol (relleu REAL del Vallès Oriental)
//  Es renderitza a fotogrames (render/render.mjs) que després el scroll
//  reprodueix, com als vídeos de referència. També es pot veure en directe:
//  render/escena.html?t=0.4  (t de 0 a 1)
// =====================================================================
import * as THREE from '../vendor/three.module.js';
import { NUCLIS, PARADES } from './llocs.js';

const META = await (await fetch('../assets/terreny/heightmap.json')).json();
const GW = 768, GH = 576;
const ALT = new Float32Array(await (await fetch('../assets/terreny/alcades_768x576.f32')).arrayBuffer());

// ---------- unitats: 1 = 100 m · relleu exagerat ×1,8 (es nota sense enganyar) ----------
const EXAG = 1.8, SX = META.metres_x / 100, SZ = META.metres_y / 100;
const toX = lon => (lon - META.W) / (META.E - META.W) * SX - SX / 2;
const toZ = lat => (META.N - lat) / (META.N - META.S) * SZ - SZ / 2;
function alcada(x, z) { // metres, bilineal
  const u = (x / SX + .5) * (GW - 1), v = (z / SZ + .5) * (GH - 1);
  const i = Math.max(0, Math.min(GW - 2, Math.floor(u))), j = Math.max(0, Math.min(GH - 2, Math.floor(v)));
  const fu = Math.min(1, Math.max(0, u - i)), fv = Math.min(1, Math.max(0, v - j));
  const a = ALT[j * GW + i], b = ALT[j * GW + i + 1], c = ALT[(j + 1) * GW + i], d = ALT[(j + 1) * GW + i + 1];
  return (a * (1 - fu) + b * fu) * (1 - fv) + (c * (1 - fu) + d * fu) * fv;
}
const Y = m => m / 100 * EXAG;
const P = (lat, lon, sobreTerra = 0) => { const x = toX(lon), z = toZ(lat); return new THREE.Vector3(x, Y(alcada(x, z) + sobreTerra), z); };
const PA = (lat, lon, altAbs) => new THREE.Vector3(toX(lon), Y(altAbs), toZ(lat));

// ---------- renderer ----------
const params = new URLSearchParams(location.search);
const W = +params.get('w') || 1600, H = +params.get('h') || 900;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, W / H, 0.05, 4000);

// ---------- llum de capvespre ----------
const SOL = new THREE.Vector3(-0.82, 0.13, 0.42).normalize();   // sol baix a l'oest-sud-oest
const C = {
  cel: new THREE.Color('#081329'), horitzo: new THREE.Color('#ff9550'), boira: new THREE.Color('#4a4f72'), rosa: new THREE.Color('#9a5f7f'),
  sol: new THREE.Color('#ffb37a'), amb: new THREE.Color('#5b6f9a'),
};
scene.add(new THREE.HemisphereLight(0x6f84b8, 0x1b1f14, 0.9));
const dl = new THREE.DirectionalLight(0xffb37a, 2.2); dl.position.copy(SOL).multiplyScalar(100); scene.add(dl);

// ---------- cel ----------
const cel = new THREE.Mesh(new THREE.SphereGeometry(3000, 48, 24), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { sol: { value: SOL }, cTop: { value: C.cel }, cHor: { value: C.horitzo }, cBoira: { value: C.boira }, cRosa: { value: C.rosa } },
  vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 sol,cTop,cHor,cBoira,cRosa; varying vec3 vD;
    float h(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,45.164)))*43758.5453); }
    void main(){
      float y = max(vD.y, -0.1);
      float s = max(dot(normalize(vD), sol), 0.);
      vec3 mid = vec3(.16,.22,.42);
      vec3 c = mix(mid, cTop, smoothstep(0.08, 0.6, y));
      vec3 hz = mix(cRosa, cHor, pow(s, 2.5));
      c = mix(c, hz, pow(1.-smoothstep(0.,0.28,y),2.2));
      c += vec3(1.,.75,.5) * pow(s, 400.) * 2.0 + vec3(1.,.55,.3)*pow(s,12.)*0.35;
      vec3 q = floor(vD*700.); float st = step(0.9985, h(q)) * smoothstep(0.25,0.7,y);
      c += st * 0.8;
      gl_FragColor = vec4(c,1.);
    }`,
}));
scene.add(cel);

// ---------- relleu ----------
const geo = new THREE.PlaneGeometry(SX, SZ, GW - 1, GH - 1); geo.rotateX(-Math.PI / 2);
const pos = geo.attributes.position;
for (let i = 0; i < pos.count; i++) pos.setY(i, Y(ALT[i]));
geo.computeVertexNormals();
const U = {
  sol: { value: SOL }, cSol: { value: C.sol }, cAmb: { value: C.amb }, cBoira: { value: C.boira }, cHor: { value: C.horitzo },
  densitat: { value: 0.0032 }, boirina: { value: 0 }, corbes: { value: 0.35 }, exag: { value: EXAG }, mapa: { value: 0 },
};
const terra = new THREE.Mesh(geo, new THREE.ShaderMaterial({
  uniforms: U, extensions: { derivatives: true },
  vertexShader: `varying vec3 vP; varying vec3 vN; void main(){ vP=position; vN=normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `
    uniform vec3 sol,cSol,cAmb,cBoira,cHor; uniform float densitat,boirina,corbes,exag,mapa;
    varying vec3 vP; varying vec3 vN;
    float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
    void main(){
      vec3 n = normalize(vN);
      float m = vP.y/exag*100.;                 // metres reals
      float pend = 1. - n.y;
      // camps de la plana (mosaic de parcel·les) · bosc · cims
      vec2 cel = floor(vP.xz*1.6 + vec2(noise(vP.xz*.3)*2.));
      vec3 camp = mix(vec3(.17,.16,.09), vec3(.11,.15,.07), hash(cel));
      camp = mix(camp, vec3(.22,.18,.11), step(.8, hash(cel+7.)));
      vec3 bosc = mix(vec3(.035,.085,.04), vec3(.06,.11,.045), noise(vP.xz*2.5));
      vec3 cim  = vec3(.22,.19,.14);
      float fb = smoothstep(160., 420., m) ; fb = max(fb, smoothstep(.10,.22,pend));
      vec3 c = mix(camp, bosc, fb);
      c = mix(c, cim, smoothstep(1450., 1620., m) * (1.-smoothstep(.25,.5,pend)));
      c *= .85 + .3*noise(vP.xz*6.);
      // llum
      float d = max(dot(n, sol), 0.);
      vec3 col = c * (cAmb*.45 + cSol*pow(d,.8)*2.2);
      // corbes de nivell cada 100 m (el motiu de Valia)
      float f = m/100.; float w = fwidth(f);
      float cl = 1. - smoothstep(0., w*1.3, abs(fract(f-.5)-.5));
      float f5 = m/500.; float w5 = fwidth(f5);
      float cl5 = 1. - smoothstep(0., w5*1.6, abs(fract(f5-.5)-.5));
      vec3 menta = vec3(.56,.85,.71);
      float dist = length(cameraPosition - vP);
      float fadeC = mix(1. - smoothstep(60., 420., dist), 1., mapa);
      col += menta * (cl*.18 + cl5*.45) * corbes * fadeC * step(1., m);
      // boira de distància (to del cel) + boirina baixa (fageda)
      vec3 dir = normalize(vP - cameraPosition);
      float sh = pow(max(dot(dir, sol), 0.), 6.);
      vec3 fc = mix(cBoira, cHor, sh*.7);
      float fog = 1. - exp(-dist*densitat);
      col = mix(col, fc, fog);
      float hb = boirina * (1. - smoothstep(850., 1150., m)) * smoothstep(8., 90., dist);
      col = mix(col, vec3(.30,.32,.46), clamp(hb,0.,.6));
      // mar
      if (m < 1.) col = mix(vec3(.015,.03,.06), fc, fog) + cHor*.12*sh;
      gl_FragColor = vec4(col,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
}));
scene.add(terra);
scene.fog = new THREE.FogExp2(C.boira, 0.0032);

// ---------- llums dels pobles (posicions aproximades) ----------
{
  const pts = [], mida = [];
  let r = 1; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(2 * Math.PI * rnd());
  for (const [, lat, lon, hab] of NUCLIS) {
    const n = Math.round(hab / 30), sig = .8 + Math.sqrt(hab) / 48;
    const cx = toX(lon), cz = toZ(lat);
    for (let k = 0; k < n; k++) {
      const x = cx + gauss() * sig, z = cz + gauss() * sig * .8;
      pts.push(x, Y(alcada(x, z)) + 0.12, z); mida.push(.6 + rnd() * 1.4);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  g.setAttribute('mida', new THREE.Float32BufferAttribute(mida, 1));
  window.LLUMS = new THREE.Points(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { escala: { value: H / 2 }, forca: { value: 1 } },
    vertexShader: `attribute float mida; uniform float escala; varying float vA;
      void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); float d=-mv.z;
        gl_PointSize = clamp(mida*escala*0.05/d*6., 1.5, 7.); vA = clamp(1.5 - d/600., .35, 1.);
        gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform float forca; varying float vA;
      void main(){ float r = length(gl_PointCoord-.5)*2.; float a = exp(-r*r*3.)*vA*forca;
        gl_FragColor = vec4(vec3(1.,.74,.42)*a*2.2, a); }`,
  }));
  scene.add(window.LLUMS);
}

// ---------- bosc del Montseny: capçades rodones (faig a dalt, alzina a baix) ----------
{
  const N = 160000, copa = new THREE.IcosahedronGeometry(.11, 1); copa.scale(1, 1.25, 1); copa.translate(0, .12, 0);
  const matA = new THREE.MeshLambertMaterial({ color: 0xffffff });
  // la mateixa boirina baixa que el relleu, perquè els arbres quedin dins la boira
  matA.onBeforeCompile = sh => {
    sh.uniforms.boirina = U.boirina; sh.uniforms.exag = U.exag;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;')
      .replace('#include <fog_vertex>', '#include <fog_vertex>\nvWP = (modelMatrix * instanceMatrix * vec4(transformed,1.)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; uniform float boirina, exag;')
      .replace('#include <fog_fragment>', `#include <fog_fragment>
        float mB = vWP.y/exag*100.; float dB = length(cameraPosition - vWP);
        float hb = boirina * (1. - smoothstep(850., 1150., mB)) * smoothstep(8., 90., dB);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(.30,.32,.46), clamp(hb,0.,.6));`);
  };
  const arbres = new THREE.InstancedMesh(copa, matA, N);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), col = new THREE.Color();
  let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const sf = PARADES[0], cx = toX(sf[2]), cz = toZ(sf[1]);
  let k = 0, intents = 0;
  while (k < N && intents < N * 40) {
    intents++;
    // densitat contínua: més a prop de Santa Fe (on volem baix), sense vores rectes
    const prop = rnd() < .55;
    const ang = rnd() * 6.283, rad = prop ? Math.sqrt(rnd()) * 45 : Math.sqrt(rnd()) * 160;
    const x = cx - 20 + Math.cos(ang) * rad, z = cz + 10 + Math.sin(ang) * rad * .7, m = alcada(x, z);
    const dens = Math.min(1, Math.max(0, (m - 450) / 250)) * (1 - Math.max(0, (m - 1550) / 120));
    if (rnd() > dens) continue;
    const e = .8 + rnd() * .8;
    p.set(x, Y(m) - .06, z); s.set(e, e * (.9 + rnd() * .5), e);
    m4.compose(p, q, s); arbres.setMatrixAt(k, m4);
    // faig de tardor (coure i taronja) a dalt, alzinar fosc a baix, transició suau
    const faig = rnd() < Math.min(1, Math.max(0, (m - 750) / 350)) * .9;
    if (faig) col.setHSL(.045 + rnd() * .055, .62 + rnd() * .2, .2 + rnd() * .12);
    else col.setHSL(.27 + rnd() * .04, .3, .09 + rnd() * .05);
    arbres.setColorAt(k, col); k++;
  }
  arbres.count = k; scene.add(arbres); window.ARBRES = arbres;
}

// ---------- la ruta Valia (apareix al final, sobre el mapa) ----------
const ANELL = ["Turó de l'Home", 'Sant Miquel del Fai', 'Caldes de Montbui', 'Gallecs', 'Granollers', 'Montnegre-Corredor', 'Santa Fe del Montseny'];
const ORDRE = ANELL.map(n => PARADES.find(p => p[0] === n));
const rutaPts = ORDRE.map(([, lat, lon]) => P(lat, lon, 120));
const rutaCorba = new THREE.CatmullRomCurve3(rutaPts, false, 'centripetal', .5);
const rutaGeo = new THREE.TubeGeometry(rutaCorba, 600, 0.9, 8, false);
const ruta = new THREE.Mesh(rutaGeo, new THREE.MeshBasicMaterial({ color: 0x00e08f, fog: false, toneMapped: false }));
ruta.visible = false; scene.add(ruta);
const fites = new THREE.Group();
rutaPts.forEach(v => { const s = new THREE.Mesh(new THREE.SphereGeometry(2.6, 20, 12), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, toneMapped: false })); s.position.copy(v); fites.add(s); });
fites.visible = false; scene.add(fites);

// ---------- recorregut de la càmera (6 escenes) ----------
// Cada clau: [t, posició, mira cap a]
const TH = PARADES[1], SF = PARADES[0];
const K = [
  [0.00, PA(41.505, 2.200, 380), P(TH[1], TH[2], 0)],                 // 01 Vallès: sobre la plana, el Montseny al fons
  [0.17, PA(41.580, 2.262, 560), P(TH[1], TH[2], 0)],
  [0.34, PA(41.672, 2.360, 1180), P(TH[1], TH[2], 0)],                // 02 Montseny: hi volem
  [0.50, PA(41.742, 2.418, 1880), P(SF[1], SF[2], 0)],                // 03 <6 %: passem el Turó de l'Home
  [0.62, P(41.770, 2.452, 260), P(41.792, 2.482, 0)],                 // 04 Fageda: rasant sobre les capçades, amb boira
  [0.70, P(41.776, 2.466, 220), P(41.800, 2.492, 0)],
  [0.84, PA(41.700, 2.395, 22000), PA(41.672, 2.360, 0)],             // 05 38 municipis: ens enlairem
  [1.00, PA(41.675, 2.350, 31500), PA(41.675, 2.350, 0)],             // 06 Valia: el territori es fa mapa
];
const posC = new THREE.CatmullRomCurve3(K.map(k => k[1]), false, 'centripetal');
const tgtC = new THREE.CatmullRomCurve3(K.map(k => k[2]), false, 'centripetal');
const ts = K.map(k => k[0]);
function u(t) { // reparametritza t (temps de scroll) → paràmetre de la corba, amb suavitzat dins de cada tram
  let i = 0; while (i < ts.length - 2 && t > ts[i + 1]) i++;
  const f = (t - ts[i]) / (ts[i + 1] - ts[i]), e = f * f * (3 - 2 * f);
  return (i + (f * .35 + e * .65)) / (ts.length - 1);
}
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

window.posa = function (t) {
  const k = u(t);
  camera.position.copy(posC.getPoint(k));
  const tgt = tgtC.getPoint(k);
  // en mirar avall (vista de mapa) el nord queda a dalt
  const dirY = tgt.clone().sub(camera.position).normalize().y;
  const amunt = ss(-.9, -.995, dirY);
  camera.up.set(0, 1 - amunt, -amunt).normalize();
  camera.lookAt(tgt);
  camera.fov = 38 + ss(.74, .9, t) * -8; camera.updateProjectionMatrix();
  U.boirina.value = ss(.55, .63, t) * (1 - ss(.7, .76, t)) * .9;
  U.densitat.value = scene.fog.density = .0032 * (1 - ss(.74, .86, t) * .97);
  U.corbes.value = .12 + ss(.78, .92, t) * .7;
  U.mapa.value = ss(.76, .9, t);
  window.ARBRES.visible = t < .8;
  window.LLUMS.material.uniforms.forca.value = 1 + ss(.78, .9, t) * 1.5;
  const rp = ss(.88, .99, t);
  ruta.visible = fites.visible = rp > 0;
  rutaGeo.setDrawRange(0, Math.floor(rutaGeo.index.count * rp / 48) * 48);
  fites.children.forEach((f, i) => (f.visible = rp >= i / (ORDRE.length - 1) - .001));
  renderer.render(scene, camera);
};
// coordenades de pantalla de les parades a l'últim fotograma (per etiquetar-les en HTML)
window.paradesPantalla = function () {
  window.posa(1);
  return ORDRE.map(([nom], i) => { const v = rutaPts[i].clone().project(camera); return { nom, x: (v.x + 1) / 2, y: (1 - v.y) / 2 }; });
};
console.log('escena construïda', performance.now().toFixed(0));
window.posa(+params.get('t') || 0);
console.log('primer render', performance.now().toFixed(0));
window.LLEST = true;
