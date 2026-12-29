// ============================================================
//  RIFTFALL — i giganti: il kaiju, il robot Martello e i suoi pugni
// ============================================================
import * as THREE from 'three';
import { tubo, scatola, palla, cilindro, Fusione, texture, rumore } from './forme.js';

// ---------- pelle del kaiju: placche irregolari, più le vene che si accendono ----------
function placche(passo, seme) { // celle irregolari che si ripetono senza giunture
  const N = 256, n = N / passo, pt = [];
  let s = seme; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n * n; i++) pt.push([(i % n + r()) * passo, (Math.floor(i / n) + r()) * passo, r()]);
  const d1 = new Float32Array(N * N), id = new Float32Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let a = 1e9, b = 1e9, k = 0; const cx = Math.floor(x / passo), cy = Math.floor(y / passo);
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const q = pt[((cy + j + n) % n) * n + (cx + i + n) % n];
      let dx = Math.abs(q[0] - x), dy = Math.abs(q[1] - y); dx = Math.min(dx, N - dx); dy = Math.min(dy, N - dy);
      const d = Math.hypot(dx, dy); if (d < a) { b = a; a = d; k = q[2]; } else if (d < b) b = d;
    }
    d1[y * N + x] = Math.min(1, (b - a) / (passo * 0.42)); id[y * N + x] = k;
  }
  return { d1, id, N };
}
const dipingi = f => (g, w, h) => { const im = g.createImageData(w, h); for (let i = 0; i < w * h; i++) { const v = f(i % w, Math.floor(i / w), i); im.data.set([v[0], v[1], v[2], 255], i * 4); } g.putImageData(im, 0, 0); };
let P1, P2;
const celle = () => { P1 = P1 || placche(16, 7); P2 = P2 || placche(64, 21); };
const texPelle = () => texture('pelle-kaiju', 256, 256, (g, w, h) => { celle(); dipingi((x, y, i) => {
  const v = 120 + 95 * Math.sqrt(P1.d1[i]) + 38 * (P1.id[i] - 0.5) + 14 * (P2.id[i] - 0.5); return [v, v, v]; })(g, w, h); });
const texRilievo = () => texture('rilievo-kaiju', 256, 256, (g, w, h) => { celle(); dipingi((x, y, i) => {
  const v = 190 * Math.pow(P1.d1[i], 0.5) + 60 * P2.d1[i]; return [v, v, v]; })(g, w, h); }, { srgb: false });
const texVene = () => texture('vene-kaiju', 256, 256, (g, w, h) => { celle(); dipingi((x, y, i) => {
  const v = P2.id[i] > 0.62 ? 255 * Math.pow(Math.max(0, 1 - P2.d1[i] * 5), 1.8) : 0; return [v, v, v]; })(g, w, h); });

export const COLORI_KAIJU = ['#22d3ff', '#7cff4a', '#ff4a8a', '#ffb02e', '#ff3df0'];
const PELLI_KAIJU = [['#6fb3aa', '#1f4a56'], ['#93b05c', '#34502a'], ['#b87c9c', '#4f2840'], ['#bd8a52', '#54341c'], ['#8f70c6', '#321f58']];

// Restituisce i pezzi animati: gruppo, testa, mascella, bracciK, coda, glow, pelle
export function creaKaiju(cat = 1) {
  const i5 = Math.min(4, cat - 1), k = new THREE.Group();
  const [chiaro, scuro] = PELLI_KAIJU[i5].map(x => new THREE.Color(x)), osso = '#cfc6ab', ossoScuro = '#6f6856';
  const colore = COLORI_KAIJU[i5];
  const pelle = new THREE.MeshPhongMaterial({ vertexColors: true, map: texPelle(), bumpMap: texRilievo(), bumpScale: 1.5, shininess: 34, specular: '#4a5a66',
    emissive: colore, emissiveMap: texVene(), emissiveIntensity: 0.6 });
  const duro = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 50, specular: '#55606a' });
  const glow = new THREE.MeshLambertMaterial({ color: '#0a1a22', emissive: colore, emissiveIntensity: 2.2 });
  // schiena scura, ventre chiaro
  const manto = (p, n) => new THREE.Color().copy(scuro).lerp(chiaro, THREE.MathUtils.clamp(0.32 + n.z * 0.42 + n.y * 0.22 + rumore(p.x * 0.5, p.y * 0.5, p.z * 0.5) * 0.25, 0, 1));
  const corno = (base) => (p) => new THREE.Color(ossoScuro).lerp(new THREE.Color(osso), THREE.MathUtils.clamp(p.distanceTo(base) / 4, 0, 1));
  const gobbe = f => p => { const r = rumore(p.x * 0.55, p.y * 0.6, p.z * 0.55) * f; p.x += Math.sign(p.x) * r; p.z += r; };

  const C = new Fusione(), O = new Fusione(), G = new Fusione(); // pelle, ossa, luce
  // busto a V, curvo in avanti
  C.add(tubo([[0, -5, -2.4, 5.4, 4.6], [0, -1, -2.4, 6, 5], [0, 3, -2.2, 5.5, 4.7], [0, 6.5, -1.6, 5.3, 4.3], [0, 10, -1, 6.6, 4.7], [0, 13, -0.6, 7.3, 4.7], [0, 15.4, -0.6, 5.6, 4], [0, 17.2, 0, 3.3, 3], [0, 18.4, 0.8, 2.4, 2.4]],
    { lati: 36, passi: 34, ripeti: [5, 4], deforma: (p, u, v) => {
      gobbe(0.45)(p);
      const petto = Math.exp(-(((Math.abs(p.x) - 3) / 2.4) ** 2) - ((p.y - 11.8) / 2.1) ** 2); if (p.z > 0) p.z += petto * 1.5;
      if (p.z > 0) p.z -= Math.exp(-((p.x / 0.8) ** 2)) * (p.y > 8 ? 0.8 : 0);
    } }), manto);
  for (const s of [-1, 1]) {
    // cosce che escono dall'acqua, muscoli del collo, spalle corazzate
    C.add(tubo([[s * 3.6, 4.5, -1.2, 2.6], [s * 5, 1.8, 0.4, 3.3, 3.6], [s * 5.7, -1.5, 1.2, 2.9, 3.1], [s * 5.8, -6, 0.6, 2.3]], { lati: 18, passi: 12, ripeti: [3, 2], deforma: gobbe(0.35) }), manto);
    C.add(tubo([[s * 6.6, 13.6, -0.8, 1.6], [s * 4, 16, -0.6, 2, 1.8], [s * 1.6, 18, 0.4, 1.6]], { lati: 14, passi: 8, ripeti: [2, 2], deforma: gobbe(0.25) }), manto);
    for (let j = 0; j < 4; j++) { // creste sulle spalle
      const b = new THREE.Vector3(s * (4.6 + j * 1.35), 16.6 - j * 0.75, -1.6), l = 3.4 - j * 0.55;
      O.add(tubo([[b.x, b.y - 0.8, b.z, 0.75, 1], [b.x + s * 0.5, b.y + l * 0.5, b.z - 0.7, 0.45, 0.7], [b.x + s * 1.3, b.y + l, b.z - 1.9, 0.04]], { lati: 7, passi: 6 }), corno(b));
    }
    // branchie luminose sui fianchi del collo
    for (let j = 0; j < 3; j++) G.add(tubo([[s * (2 + j * 0.75), 16.1 - j * 0.35, 2.9 - j * 0.42, 0.06], [s * (2.25 + j * 0.78), 15.2 - j * 0.35, 3.35 - j * 0.42, 0.2, 0.16], [s * (2.05 + j * 0.8), 14.2 - j * 0.35, 3.75 - j * 0.5, 0.05]], { lati: 6, passi: 6 }));
  }
  // piastre del ventre, con la luce che filtra tra l'una e l'altra
  for (let j = 0; j < 8; j++) {
    const y = 1 + j * 1.18, z = [2.6, 2.75, 2.8, 2.9, 3.1, 3.45, 3.85, 4.1][j], r = 2.5 + Math.sin(j / 7 * 2.6) * 0.75;
    O.add(tubo([[-r, y + 0.5, z - 1.6, 0.1], [-r * 0.62, y + 0.12, z - 0.35, 0.42, 0.62], [0, y - 0.22, z + 0.12, 0.48, 0.72], [r * 0.62, y + 0.12, z - 0.35, 0.42, 0.62], [r, y + 0.5, z - 1.6, 0.1]], { lati: 8, passi: 14 }),
      p => new THREE.Color(ossoScuro).lerp(chiaro, 0.45).multiplyScalar(0.75 + 0.35 * Math.sin(p.x * 3) * 0.3));
  }
  G.add(tubo([[0, 0.5, 1.9, 1.3, 0.4], [0, 5, 2.35, 2.1, 0.45], [0, 9.6, 3.6, 1.6, 0.4]], { lati: 10, passi: 6 }));
  // grande cresta dorsale: si vede alle spalle della testa
  for (let j = 0; j < 9; j++) {
    const y = 18.2 - j * 1.75, z = -2.6 - Math.sin(j / 8 * Math.PI) * 2.6 - (j > 5 ? 0.6 : 0), l = [3.2, 5, 5.8, 5.4, 4.8, 4.2, 3.6, 3, 2.4][j], x = j % 2 ? 1 : -1;
    const b = new THREE.Vector3(x * 0.9, y, z);
    O.add(tubo([[b.x, y - 0.9, z + 0.6, 0.5, 1.3], [b.x * 1.6, y + l * 0.35, z - l * 0.3, 0.36, 1.05], [b.x * 2.6, y + l, z - l * 0.62, 0.03]], { lati: 8, passi: 6 }), corno(b));
    G.add(tubo([[b.x * 1.15, y, z + 0.9, 0.12, 0.3], [b.x * 1.75, y + l * 0.45, z - l * 0.28 + 0.75, 0.12, 0.24], [b.x * 2.5, y + l * 0.92, z - l * 0.56, 0.02]], { lati: 5, passi: 5 }));
  }
  k.add(C.mesh(pelle), O.mesh(duro), G.mesh(glow));

  // ---------- testa ----------
  const testa = new THREE.Group(); testa.position.set(0, 18, 2); k.add(testa);
  const T = new Fusione(), TO = new Fusione(), TG = new Fusione();
  T.add(tubo([[0, 0.1, -3.4, 1.9, 1.7], [0, 0.5, -1.6, 3, 2.3], [0, 0.55, 0.4, 3.3, 2.1], [0, 0.25, 2.2, 2.75, 1.55], [0, -0.05, 4, 2.05, 1.1], [0, -0.3, 5.4, 1.45, 0.8], [0, -0.45, 6.1, 0.6, 0.45]],
    { lati: 26, passi: 22, ripeti: [3, 2.5], quadro: 0.85, deforma: p => {
      const r = rumore(p.x * 0.9, p.y, p.z * 0.9) * 0.16; p.y += r; p.x += Math.sign(p.x) * r;
      const orb = Math.exp(-(((Math.abs(p.x) - 2.15) / 0.75) ** 2) - ((p.z - 2.6) / 1.1) ** 2 - ((p.y - 0.75) / 0.8) ** 2); p.x -= Math.sign(p.x) * orb * 0.7; p.y -= orb * 0.35;
    } }), manto);
  for (const s of [-1, 1]) {
    // arcata sopracciliare e corna
    T.add(tubo([[s * 0.55, 1.35, 4.2, 0.2], [s * 1.5, 1.62, 3.3, 0.42, 0.5], [s * 2.6, 1.75, 1.9, 0.55, 0.62], [s * 3.2, 1.9, 0, 0.35]], { lati: 8, passi: 8, ripeti: [1, 1] }), manto);
    const n = 1 + Math.min(2, Math.floor(cat / 2)); // più categoria, più corna
    for (let j = 0; j <= n; j++) {
      const b = new THREE.Vector3(s * (2.5 + j * 0.25), 1.3 - j * 1.05, -0.9 - j * 0.3), l = 5.2 - j * 1.6;
      TO.add(tubo([[b.x - s * 0.5, b.y, b.z, 0.85 - j * 0.15], [b.x + s * l * 0.32, b.y + l * 0.16, b.z - l * 0.12, 0.66 - j * 0.14], [b.x + s * l * 0.52, b.y + l * 0.5, b.z - l * 0.1, 0.38 - j * 0.06], [b.x + s * l * 0.46, b.y + l * 0.92, b.z + l * 0.16, 0.04]], { lati: 9, passi: 12 }), corno(b));
    }
    TG.add(palla(0.62, 0.3, 0.34, 12, 8), '#fff', s * 1.98, 0.88, 3.05, 0.1, s * 0.75, s * 0.34);
    TG.add(palla(0.2, 0.11, 0.12, 8, 6), '#fff', s * 0.55, 0.32, 5.45); // narici calde
    // denti superiori lungo il bordo della bocca
    for (let j = 0; j < 8; j++) {
      const t = j / 7, x = s * (0.28 + Math.sin(t * 1.45) * 2.05), z = 5.75 - t * t * 3.9, l = j === 2 ? 1.75 : j % 2 ? 0.8 : 1.1;
      TO.add(tubo([[x, -0.62, z, 0.24], [x * 1.02, -0.62 - l * 0.55, z + 0.05, 0.16], [x * 0.98, -0.62 - l, z - 0.12, 0.015]], { lati: 6 }), osso);
    }
  }
  // lama sul muso
  const nb = new THREE.Vector3(0, 0.5, 4.6);
  TO.add(tubo([[0, 0.3, 3.6, 0.5, 1], [0, 1.6, 4.9, 0.3, 0.75], [0, 3.1, 5.4, 0.03]], { lati: 8, passi: 6 }), corno(nb));
  T.add(palla(2.1, 0.55, 2.6, 14, 8), '#2b0d14', 0, -0.72, 2.6); // palato
  testa.add(T.mesh(pelle), TO.mesh(duro), TG.mesh(glow));

  // mascella: ruota sulla cerniera, dietro
  const mascella = new THREE.Group(); mascella.position.set(0, -1.05, 0.2); testa.add(mascella);
  const M = new Fusione(), MO = new Fusione(), ap = 0.2; // resta socchiusa
  M.add(tubo([[0, -0.1, -1.2, 2.3, 0.9], [0, -0.62, 0.6, 2.45, 0.75], [0, -0.92, 2.6, 2, 0.62], [0, -1.18, 4.4, 1.35, 0.5], [0, -1.3, 5.2, 0.5, 0.3]], { lati: 20, passi: 14, ripeti: [3, 2], quadro: 0.85 }), manto);
  M.add(palla(1.25, 0.32, 2.1, 12, 8), '#7a2436', 0, -0.36, 2.2, ap * 0.8); // lingua
  for (const s of [-1, 1]) {
    for (let j = 0; j < 7; j++) {
      const t = j / 6, x = s * (0.3 + Math.sin(t * 1.4) * 1.62), z = 4.85 - t * t * 3.4, y = -0.82 + (4.85 - z) * 0.14, l = j === 1 ? 1.35 : 0.8;
      MO.add(tubo([[x, y, z, 0.2], [x, y + l * 0.55, z + 0.08, 0.13], [x * 0.98, y + l, z - 0.05, 0.015]], { lati: 6 }), osso);
    }
    const b = new THREE.Vector3(s * 1.2, -1.4, 3);
    for (let j = 0; j < 3; j++) MO.add(tubo([[s * (0.8 + j * 0.6), -1.35 + j * 0.12, 4 - j * 1.4, 0.26], [s * (0.95 + j * 0.75), -2.3 + j * 0.1, 3.9 - j * 1.4, 0.02]], { lati: 6 }), corno(b));
  }
  mascella.add(M.mesh(pelle), MO.mesh(duro));
  const gola = new THREE.Mesh(palla(1.5, 0.75, 1.5, 12, 8), glow); gola.position.set(0, -1.35, 0.2); testa.add(gola);

  // ---------- braccia (sx = lato sinistro dello schermo) ----------
  const bracciK = {};
  for (const [lato, s] of [['sx', -1], ['dx', 1]]) {
    const spalla = new THREE.Group(); spalla.position.set(s * 7.5, 13, 1); k.add(spalla);
    const B = new Fusione(), BO = new Fusione(), A = new Fusione(), AO = new Fusione();
    B.add(tubo([[-s * 1.4, 1.2, -1.2, 2], [s * 0.4, 0.4, -0.6, 2.7, 2.6], [s * 1.5, -2.2, -0.6, 2.1, 2.2], [s * 1.9, -4.5, -0.6, 1.45, 1.5], [s * 1.7, -6, 0.3, 1.95, 1.9], [s * 1, -8, 1.4, 1.5, 1.5], [s * 0.5, -9.2, 2, 1]],
      { lati: 20, passi: 24, ripeti: [3, 3], deforma: gobbe(0.28) }), manto);
    B.add(palla(2.7, 1.7, 2.7, 16, 10), manto, s * 0.6, 1.1, -0.5, 0, 0, -s * 0.45);
    const eb = new THREE.Vector3(s * 2.4, -5, -1.4);
    BO.add(tubo([[s * 1.9, -4.8, -1.2, 0.8], [s * 2.9, -4, -2.6, 0.45], [s * 3.3, -2.6, -3.6, 0.03]], { lati: 7, passi: 5 }), corno(eb));
    for (let j = 0; j < 3; j++) BO.add(tubo([[s * (2.6 - j * 0.3), -5.6 - j * 1.05, 0.4 + j * 0.45, 0.5], [s * (3.9 - j * 0.35), -5.5 - j * 1.05, 0.2 + j * 0.4, 0.03]], { lati: 6 }), corno(eb));
    spalla.add(B.mesh(pelle), BO.mesh(duro));
    // moncone luminoso: si scopre quando l'artiglio si spezza
    const ferita = new THREE.Mesh(palla(0.95, 0.6, 0.95, 10, 7), glow); ferita.position.set(s * 0.45, -9.35, 2.05); spalla.add(ferita);
    const artiglio = new THREE.Group(); artiglio.position.set(s * 0.4, -9.3, 2.2); spalla.add(artiglio);
    A.add(palla(1.55, 1.25, 1.35, 14, 10), manto, 0, -0.35, 0.1);
    const cb = new THREE.Vector3(0, -1, 0.5);
    for (let i = 0; i < 4; i++) {
      const x = i === 3 ? -s * 1.35 : (i - 1) * 0.95, z = i === 3 ? 0.2 : 0.75, a = i === 3 ? -s * 0.5 : (i - 1) * 0.25;
      A.add(tubo([[x * 0.8, -0.5, z * 0.6, 0.62], [x + a * 0.6, -1.5, z + 0.55, 0.55], [x + a, -2.1, z + 0.65, 0.42]], { lati: 9, passi: 5 }), manto);
      AO.add(tubo([[x + a * 0.9, -1.85, z + 0.65, 0.44, 0.5], [x + a * 1.5, -3.1, z + 0.85, 0.34, 0.42], [x + a * 1.6, -4.3, z + 0.35, 0.18, 0.22], [x + a * 1.2, -5.1, z - 0.5, 0.015]], { lati: 8, passi: 9 }), corno(cb));
    }
    artiglio.add(A.mesh(pelle), AO.mesh(duro));
    spalla.rotation.z = s * 0.25;
    bracciK[lato] = { spalla, artiglio, s, rotto: false };
  }

  // ---------- coda ----------
  const coda = new THREE.Group(); coda.position.set(0, 3, -5); k.add(coda);
  const Q = new Fusione(), QO = new Fusione(), lin = [[0, 0, 1, 2.7], [0, -0.4, -3, 2.3], [0, 0.2, -7, 1.8], [0, 1.6, -11, 1.3], [0, 3.8, -15, 0.85], [0, 6.2, -18, 0.3]];
  Q.add(tubo(lin, { lati: 16, passi: 24, ripeti: [3, 5], deforma: p => { p.y += rumore(p.x, p.y, p.z * 0.6) * 0.2; } }), manto);
  for (let j = 0; j < 7; j++) { const z = -1 - j * 2.4, y = [2.4, 1.9, 1.7, 2.1, 2.9, 3.8, 5][j], l = 2.4 - j * 0.2, b = new THREE.Vector3(0, y, z); QO.add(tubo([[0, y - 0.6, z + 0.3, 0.3, 0.8], [0, y + l, z - l * 0.6, 0.03]], { lati: 6 }), corno(b)); }
  for (const s of [-1, 1]) QO.add(tubo([[s * 0.2, 5.6, -17, 0.5], [s * 1.6, 7.4, -18.6, 0.35], [s * 1.9, 9.4, -20.6, 0.03]], { lati: 7, passi: 6 }), osso); // punta a tenaglia
  coda.add(Q.mesh(pelle), QO.mesh(duro));

  return { gruppo: k, testa, mascella, bracciK, coda, glow, pelle, colore };
}

// ============================================================
//  ROBOT: vernice consumata, acciaio, luci
// ============================================================
const ACC = '#8a95a3', ACCS = '#454e5a', ARA = '#d2691e', NERO = '#15181e';
const texLamiera = () => texture('lamiera', 256, 256, (g, w) => {
  g.fillStyle = '#d9d9d9'; g.fillRect(0, 0, w, w);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${Math.random() < 0.6 ? '30,30,34' : '255,255,255'},${Math.random() * 0.1})`; g.fillRect(Math.random() * w, Math.random() * w, Math.random() * 26 + 1, Math.random() * 2 + 1); }
  for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(60,42,30,${Math.random() * 0.2})`; g.fillRect(Math.random() * w, Math.random() * w, 2, Math.random() * 50); }
  g.strokeStyle = 'rgba(20,22,28,0.75)'; g.lineWidth = 2;
  for (const [x, y, a, b] of [[8, 8, 112, 70], [128, 8, 120, 110], [8, 86, 112, 160], [128, 126, 120, 60], [128, 194, 120, 52]]) g.strokeRect(x, y, a, b);
  g.fillStyle = 'rgba(20,22,28,0.8)'; for (const [x, y] of [[16, 16], [112, 16], [136, 16], [240, 16], [16, 94], [112, 238], [240, 178], [136, 202]]) { g.beginPath(); g.arc(x, y, 2.4, 0, 7); g.fill(); }
});
export const matRobot = () => new THREE.MeshStandardMaterial({ vertexColors: true, map: texLamiera(), metalness: 0.3, roughness: 0.46 });

// uv a "proiezione": la lamiera ha la stessa scala su tutti i pezzi
function proietta(g, scala) {
  const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv;
  for (let i = 0; i < P.count; i++) {
    const ax = Math.abs(N.getX(i)), ay = Math.abs(N.getY(i)), az = Math.abs(N.getZ(i));
    const u = ax > ay && ax > az ? P.getZ(i) : P.getX(i), v = ay > ax && ay > az ? P.getZ(i) : P.getY(i);
    U.setXY(i, u * scala, v * scala);
  }
  return g;
}

// Pugno di Martello visto dalla cabina. z negativo = avanti
export function creaPugno(s, materiale, luce) {
  const g = new THREE.Group(), F = new Fusione(), L = new Fusione();
  const b = (w, h, d, c, x, y, z, rx = 0, ry = 0, rz = 0, sm = 0.06) => F.add(proietta(scatola(w, h, d, sm), 0.6), c, x, y, z, rx, ry, rz);
  const cil = (r1, r2, h, c, x, y, z, n = 14) => F.add(proietta(cilindro(r1, r2, h, n), 0.6), c, x, y, z, Math.PI / 2);
  // avambraccio: nucleo, corazza, pistoni
  cil(0.3, 0.36, 3.4, ACCS, 0, 0, 1.6, 10);
  b(0.92, 0.42, 1.9, ACC, 0, 0.24, 1.35, 0.04, 0, 0, 0.13);
  b(0.62, 0.14, 1.5, ARA, 0, 0.47, 1.25, 0.04, 0, 0, 0.05);
  b(0.2, 0.6, 1.7, ACC, 0.45, -0.02, 1.4, 0, 0, 0, 0.07); b(0.2, 0.6, 1.7, ACC, -0.45, -0.02, 1.4, 0, 0, 0, 0.07);
  b(0.7, 0.3, 1.4, ACCS, 0, -0.32, 1.4);
  for (const x of [-0.42, 0.42]) { cil(0.055, 0.055, 1.1, '#b9c2cc', x, 0.3, 0.2, 8); cil(0.09, 0.09, 0.5, NERO, x, 0.3, 0.62, 8); }
  for (let i = 0; i < 3; i++) b(0.36, 0.05, 0.07, NERO, 0, 0.55, 0.85 + i * 0.16, 0, 0, 0, 0.01);
  // polso
  cil(0.4, 0.4, 0.16, ACCS, 0, 0, 0.18); cil(0.46, 0.46, 0.1, ARA, 0, 0, 0.04); cil(0.36, 0.4, 0.3, NERO, 0, 0, -0.08);
  // dorso della mano
  b(1.06, 0.74, 0.62, ACC, 0, 0, -0.42, 0, 0, 0, 0.13);
  b(0.72, 0.12, 0.44, ARA, 0, 0.4, -0.4, 0, 0, 0, 0.04);
  // quattro dita chiuse a pugno: nocca, falange, punta
  for (let i = 0; i < 4; i++) {
    const x = -0.405 + i * 0.27, k = i === 0 || i === 3 ? 0.92 : 1;
    b(0.24, 0.3 * k, 0.3, ACC, x, 0.23, -0.82, -0.25, 0, 0, 0.06);
    b(0.22, 0.13, 0.2, ARA, x, 0.36 * k, -0.87, -0.3, 0, 0, 0.04);
    b(0.235, 0.42 * k, 0.26, ACC, x, -0.06, -1.0, 0.08, 0, 0, 0.06);
    F.add(proietta(cilindro(0.1, 0.1, 0.25, 8), 0.6), NERO, x, 0.11, -0.95, 0, 0, Math.PI / 2);
    b(0.225, 0.2, 0.36, ACCS, x, -0.32, -0.84, 0, 0, 0, 0.05);
  }
  // pollice, verso l'interno
  b(0.26, 0.28, 0.5, ACC, -s * 0.55, -0.12, -0.62, 0, s * 0.3, 0, 0.07); b(0.24, 0.24, 0.42, ACCS, -s * 0.42, -0.2, -1.02, 0, s * 0.95, 0, 0.06);
  // luci di servizio
  for (const x of [-0.34, 0.34]) L.add(scatola(0.035, 0.03, 1.2, 0.008), '#fff', x, 0.47, 1.25, 0.04);
  L.add(new THREE.TorusGeometry(0.405, 0.022, 5, 20), '#fff', 0, 0, -0.03);
  g.add(F.mesh(materiale), L.mesh(luce));
  return g;
}

// Martello intero, in piedi nell'hangar (alto circa 24)
export function creaMartello() {
  const g = new THREE.Group(), F = new Fusione(), L = new Fusione();
  const b = (w, h, d, c, x, y, z, rx = 0, ry = 0, rz = 0, sm = 0.3) => F.add(proietta(scatola(w, h, d, sm), 0.13), c, x, y, z, rx, ry, rz);
  const cil = (r1, r2, h, c, x, y, z, rx = 0, rz = 0, n = 16) => F.add(proietta(cilindro(r1, r2, h, n), 0.13), c, x, y, z, rx, 0, rz);
  const lu = (w, h, d, x, y, z, rz = 0, rx = 0) => L.add(scatola(w, h, d, 0.05), '#fff', x, y, z, rx, 0, rz);
  for (const s of [-1, 1]) {
    // piede, stinco, ginocchio, coscia
    b(3.6, 1.1, 5.2, ACCS, s * 3, 0.55, 0.6, 0, 0, 0, 0.35); b(3, 0.9, 2, ARA, s * 3, 1.3, 2, 0.35, 0, 0, 0.25);
    cil(0.9, 1.1, 1.6, NERO, s * 3, 1.7, 0);
    b(3, 4.6, 3.3, ACC, s * 3, 4.3, 0, 0, 0, 0, 0.6); b(1.8, 3.6, 0.6, ACCS, s * 3, 4.3, 1.65, 0, 0, 0, 0.2); lu(0.24, 2.4, 0.14, s * 3, 4.3, 1.98);
    b(2.5, 1.7, 1.6, ARA, s * 3, 7.1, 1.1, -0.15, 0, 0, 0.4); cil(1.1, 1.1, 2.9, NERO, s * 3, 7, 0, 0, Math.PI / 2);
    b(2.6, 3.2, 2.8, ACC, s * 2.8, 9, 0, 0, 0, s * 0.05, 0.5);
    for (const x of [-1, 1]) cil(0.17, 0.17, 3.2, '#b9c2cc', s * 3 + x * 1.45, 7.3, -0.7, 0, 0, 8);
    // spallone, braccio, gomito, avambraccio, pugno
    cil(1.5, 1.5, 3, NERO, s * 6.6, 18.6, 0, 0, Math.PI / 2);
    b(4.4, 3.6, 5, ACC, s * 8.2, 19.2, 0, 0, 0, -s * 0.16, 0.9); b(3.6, 0.7, 4, ARA, s * 8.4, 21, 0, 0, 0, -s * 0.16, 0.25); b(0.5, 2, 3.4, ACCS, s * 10.4, 18.8, 0, 0, 0, -s * 0.16, 0.2);
    b(2, 3.4, 2.2, ACCS, s * 8.4, 16, 0, 0, 0, 0, 0.4); cil(1.15, 1.15, 2.6, ARA, s * 8.5, 14.2, 0, 0, Math.PI / 2);
    b(3.3, 4.6, 3.6, ACC, s * 8.6, 11.4, 0.5, -0.1, 0, 0, 0.7); b(2, 3.4, 0.6, ARA, s * 8.6, 11.6, 2.35, -0.1, 0, 0, 0.2); lu(0.2, 2.2, 0.16, s * 8.6 - 0.6, 11.6, 2.72, 0, -0.1); lu(0.2, 2.2, 0.16, s * 8.6 + 0.6, 11.6, 2.72, 0, -0.1);
    cil(1.3, 1.3, 0.6, NERO, s * 8.6, 8.8, 0.7);
    b(2.9, 2.2, 2.6, ACC, s * 8.6, 7.6, 0.8, 0, 0, 0, 0.5);
    for (let i = 0; i < 4; i++) { b(0.66, 1.4, 1, ACCS, s * 8.6 - 1.08 + i * 0.72, 6.5, 1.4, 0, 0, 0, 0.18); b(0.6, 0.6, 0.5, ARA, s * 8.6 - 1.08 + i * 0.72, 7.6, 2.15, 0, 0, 0, 0.14); }
    // piastre del petto e prese d'aria
    b(5.4, 4.2, 2.4, ACC, s * 3, 18.4, 2.3, -0.12, s * 0.28, s * 0.06, 0.7); b(3.8, 0.7, 0.5, ARA, s * 3.3, 20, 3.3, -0.12, s * 0.28, s * 0.06, 0.18);
    for (let i = 0; i < 4; i++) b(2.2, 0.24, 0.5, NERO, s * 3.6, 16.9 + i * 0.45, 3.55, -0.12, s * 0.28, 0, 0.06);
    b(1.6, 4, 1.6, ACCS, s * 2.4, 13.6, 0.8, 0, 0, s * 0.14, 0.4);
    cil(0.7, 0.9, 3.4, ACCS, s * 3.4, 23, -2.4); lu(0.8, 0.2, 0.8, s * 3.4, 24.8, -2.4);
    lu(0.95, 0.26, 0.2, s * 0.62, 22.95, 1.95, s * 0.16);
  }
  // bacino, addome, dorso
  b(6, 2.6, 3.6, ACCS, 0, 11, 0, 0, 0, 0, 0.6); b(2.6, 2.6, 1.2, ARA, 0, 10.8, 1.7, 0, 0, 0, 0.5);
  for (let i = 0; i < 3; i++) b(4.4 - i * 0.2, 1, 3.2, i % 2 ? NERO : ACCS, 0, 12.7 + i * 1.05, 0, 0, 0, 0, 0.3);
  b(10.5, 6, 4.6, ACCS, 0, 18.2, -0.4, 0, 0, 0, 0.9);
  // collare e testa
  b(4.6, 1.4, 3.6, ACC, 0, 21.4, 0, 0, 0, 0, 0.4); cil(1, 1.2, 1, NERO, 0, 22, 0);
  b(2.6, 2.2, 2.9, ACC, 0, 23.2, 0.2, 0, 0, 0, 0.5); b(3, 0.7, 2.4, ARA, 0, 24.1, 0, -0.1, 0, 0, 0.25); b(1.5, 0.9, 0.7, ACCS, 0, 22.3, 1.6, 0, 0, 0, 0.2); b(0.4, 1.8, 2.2, ARA, 0, 24.8, -0.3, -0.2, 0, 0, 0.12);
  // alloggio del reattore
  F.add(new THREE.TorusGeometry(1.6, 0.42, 10, 28), ACCS, 0, 17.6, 3.5); F.add(new THREE.TorusGeometry(1.15, 0.16, 8, 24), ARA, 0, 17.6, 3.75);
  const visore = new THREE.MeshBasicMaterial({ color: '#7fe3ff' });
  g.add(F.mesh(matRobot()), L.mesh(visore));
  const reattore = new THREE.MeshStandardMaterial({ color: '#ffb066', emissive: '#ff7a1a', emissiveIntensity: 2 });
  const r = new THREE.Mesh(palla(1.1, 1.1, 0.35, 20, 10), reattore); r.position.set(0, 17.6, 3.6); g.add(r);
  return { gruppo: g, reattore };
}
