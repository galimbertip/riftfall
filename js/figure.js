// ============================================================
//  RIFTFALL — figure 3D parametriche (giocatore e personaggi)
// ============================================================
import * as THREE from 'three';
import { tubo, scatola, palla, cilindro, Fusione, ombra, rumore } from './forme.js';

// un solo materiale per tutte le figure: i colori stanno nei vertici
const materiale = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72, metalness: 0.05 });

const tinta = (hex, k) => { const c = new THREE.Color(hex); if (k < 0) c.lerp(new THREE.Color('#05070c'), -k); else c.lerp(new THREE.Color('#ffffff'), k); return '#' + c.getHexString(); };
const ARANCIO = '#e07a2c', CUOIO = '#14161b', METALLO = '#8d97a5';

// a = { sesso, altezza (0.85-1.15), corporatura (0.75-1.4), eta, pelle, capelli, coloreCapelli }
// coloreDivisa: colore della tuta · extra: segni particolari presi dai ritratti
// { barba, baffi, occhiali, cuffie, camice, cappuccio, visiera, pilota }
export function creaFigura(a, coloreDivisa = '#24365a', extra = {}) {
  const g = new THREE.Group();
  const f = a.sesso === 'f', L = a.corporatura;
  const w = 0.62 + L * 0.38;                       // larghezza generale
  const w2 = 0.72 + L * 0.28;                      // arti
  const pancia = Math.max(0, L - 1.12) * 0.32;
  const capelli = a.eta >= 55 ? mixGrigio(a.coloreCapelli, 0.75) : a.eta >= 42 ? mixGrigio(a.coloreCapelli, 0.35) : a.coloreCapelli;
  const pilota = (extra.pilota ?? true) && !extra.camice && !extra.cappuccio;
  const D = coloreDivisa, Dscuro = tinta(D, -0.45), Dchiaro = tinta(D, 0.12);
  const spalla = (f ? 0.205 : 0.24) * w, vita = (f ? 0.128 : 0.15) * w, fianco = (f ? 0.172 : 0.158) * w, petto = (f ? 0.17 : 0.198) * w;

  // ---------- busto ----------
  const c = new Fusione();
  c.add(tubo([
    [0, 0.8, 0, fianco * 0.75, 0.09], [0, 0.88, 0, fianco, 0.12 * w], [0, 0.98, 0.004, fianco * 0.96, 0.118 * w + pancia * 0.5],
    [0, 1.08, 0.01 + pancia * 0.5, vita + pancia * 0.35, 0.1 * w + pancia], [0, 1.2, 0.012 + pancia * 0.3, petto * 0.93, 0.118 * w + pancia * 0.4 + (f ? 0.012 : 0)],
    [0, 1.31, 0.01, petto * 1.04, 0.125 * w + (f ? 0.014 : 0)], [0, 1.4, 0, spalla * 0.92, 0.1 * w], [0, 1.45, -0.004, spalla * 0.6, 0.075], [0, 1.49, -0.008, 0.066, 0.06]
  ], { lati: 16, passi: 18, quadro: 0.88 }), p => new THREE.Color(p.y > 1.335 ? Dscuro : D));
  // fascia arancione, cintura, chiusura, colletto
  c.add(tubo([[0, 1.312, 0.01, petto * 1.075, 0.133 * w + (f ? 0.014 : 0)], [0, 1.338, 0.008, petto * 1.075, 0.13 * w + (f ? 0.012 : 0)]], { lati: 16, quadro: 0.88 }), ARANCIO);
  c.add(tubo([[0, 0.94, 0.003, fianco * 1.05, 0.13 * w + pancia * 0.4], [0, 0.985, 0.004, fianco * 1.03, 0.13 * w + pancia * 0.55]], { lati: 16, quadro: 0.88 }), CUOIO);
  c.add(scatola(0.06, 0.05, 0.02, 0.006), METALLO, 0, 0.962, 0.132 * w + pancia * 0.5);
  c.add(tubo([[0, 1.45, 0, 0.09, 0.085], [0, 1.515, 0.004, 0.078, 0.078]], { lati: 12 }), Dscuro);
  c.add(tubo([[0, 1.46, -0.004, 0.06, 0.058], [0, 1.56, 0.004, 0.056, 0.056]], { lati: 10 }), a.pelle);
  for (const s of [-1, 1]) { // spalline e tasche
    c.add(palla(0.074 * w2, 0.052, 0.078 * w2, 12, 8), Dscuro, s * spalla * 0.98, 1.405, 0);
    c.add(scatola(0.07, 0.016, 0.075, 0.006), ARANCIO, s * spalla * 0.93, 1.452, 0, 0, 0, -s * 0.3);
    c.add(scatola(0.07, 0.06, 0.018, 0.006), Dchiaro, s * petto * 0.5, 1.245, 0.123 * w + pancia * 0.4);
    if (!extra.camice) c.add(scatola(0.05, 0.075, 0.07, 0.012), CUOIO, s * fianco * 1.05, 0.915, 0.01);
  }
  if (pilota) { // presa neurale lungo la schiena: il segno di chi entra nel Drift
    for (let i = 0; i < 5; i++) c.add(scatola(0.072 - i * 0.006, 0.05, 0.035, 0.01), '#1a1e26', 0, 1.385 - i * 0.072, -0.118 * w + (i > 2 ? 0.012 : 0));
    for (let i = 0; i < 5; i++) c.add(scatola(0.024, 0.016, 0.014, 0.004), '#5fe6ff', 0, 1.385 - i * 0.072, -0.137 * w + (i > 2 ? 0.012 : 0));
  }
  if (extra.camice) {
    const cam = extra.camice;
    c.add(tubo([[0, 0.52, -0.02, fianco * 1.3, 0.17], [0, 0.8, -0.015, fianco * 1.16, 0.15], [0, 1.08, -0.012, vita * 1.16, 0.115 * w], [0, 1.3, -0.008, petto * 1.12, 0.132 * w], [0, 1.42, -0.01, spalla * 0.92, 0.105 * w], [0, 1.475, -0.012, 0.1, 0.085]],
      { lati: 20, passi: 12, quadro: 0.9, deforma: (p, u) => { const d = Math.abs(u - 0.5); if (d < 0.11) { p.z -= 0.09; p.x *= 1.25; } } }), cam);
  }
  if (extra.cappuccio) {
    c.add(tubo([[0, 0.06, -0.01, 0.3, 0.26], [0, 0.5, -0.01, 0.25, 0.2], [0, 1.0, 0, 0.21, 0.16], [0, 1.35, 0, spalla * 1.16, 0.15], [0, 1.47, -0.01, 0.13, 0.12]],
      { lati: 20, passi: 12, deforma: (p, u, v) => { p.x += Math.sin(u * 44) * 0.012 * (1 - v); p.z += Math.cos(u * 44) * 0.012 * (1 - v); } }), D);
  }

  // ---------- testa ----------
  const T = new Fusione();
  testa(T, a, f, capelli, extra);
  const curva = a.eta >= 58 ? 0.035 : 0;
  const tg = T.geometria(); tg.scale(1.06, 1.06, 1.06); tg.translate(0, 1.66, 0.012 + curva);
  c.add(tg, null);
  const corpo = c.mesh(materiale);
  if (curva) corpo.rotation.x = 0.03;
  g.add(corpo);

  // ---------- gambe (con ginocchio) ----------
  for (const s of [-1, 1]) {
    const anca = new THREE.Group();
    anca.position.set(s * fianco * 0.52, 0.88, 0); anca.name = s < 0 ? 'gambaSx' : 'gambaDx'; g.add(anca);
    const co = new Fusione();
    co.add(tubo([[0, 0.05, 0, 0.07 * w2, 0.085 * w2], [0, -0.03, 0, 0.088 * w2, 0.1 * w2], [0, -0.2, 0.006, 0.078 * w2, 0.088 * w2], [0, -0.42, 0.006, 0.056 * w2, 0.062 * w2]], { lati: 10, passi: 6 }), D);
    co.add(tubo([[0, -0.15, 0.004, 0.088 * w2, 0.098 * w2], [0, -0.185, 0.004, 0.086 * w2, 0.095 * w2]], { lati: 10 }), CUOIO);
    anca.add(co.mesh(materiale));
    const gin = new THREE.Group(); gin.position.y = -0.42; gin.name = 'ginocchio'; anca.add(gin);
    const sg = new Fusione();
    sg.add(tubo([[0, 0.03, 0.004, 0.054 * w2, 0.058 * w2], [0, -0.09, -0.008, 0.06 * w2, 0.066 * w2], [0, -0.24, -0.004, 0.046 * w2, 0.05 * w2]], { lati: 10, passi: 5 }), D);
    sg.add(palla(0.05 * w2, 0.058, 0.034, 10, 7), Dscuro, 0, 0.005, 0.046 * w2);
    sg.add(tubo([[0, -0.17, -0.004, 0.066 * w2, 0.07 * w2], [0, -0.3, -0.002, 0.054, 0.06], [0, -0.4, 0.004, 0.052, 0.066]], { lati: 10, passi: 5 }), CUOIO);
    sg.add(tubo([[0, -0.42, -0.07, 0.046, 0.04], [0, -0.415, 0.0, 0.054, 0.052], [0, -0.425, 0.09, 0.056, 0.04], [0, -0.435, 0.15, 0.04, 0.026]], { lati: 10, passi: 6 }), CUOIO);
    sg.add(scatola(0.115, 0.026, 0.25, 0.01), '#34383f', 0, -0.452, 0.036);
    sg.add(tubo([[0, -0.175, -0.004, 0.071 * w2, 0.075 * w2], [0, -0.195, -0.004, 0.069 * w2, 0.073 * w2]], { lati: 10 }), ARANCIO);
    gin.add(sg.mesh(materiale));
  }

  // ---------- braccia ----------
  const manica = extra.camice || (extra.cappuccio ? D : null);
  for (const s of [-1, 1]) {
    const sp = new THREE.Group();
    sp.position.set(s * spalla * 1.05, 1.395, 0); sp.rotation.z = s * 0.1; sp.name = s < 0 ? 'braccioSx' : 'braccioDx'; g.add(sp);
    const b = new Fusione();
    const M = manica || D;
    b.add(tubo([[0, 0.03, 0, 0.052 * w2, 0.056 * w2], [0, -0.05, 0, 0.062 * w2, 0.066 * w2], [0, -0.17, -0.004, 0.052 * w2, 0.056 * w2], [0, -0.28, -0.008, 0.044 * w2, 0.047 * w2], [0, -0.36, 0.008, 0.047 * w2, 0.049 * w2], [0, -0.5, 0.045, 0.036 * w2, 0.037 * w2]], { lati: 10, passi: 11 }), M);
    if (!manica) {
      b.add(tubo([[0, -0.1, 0, 0.063 * w2, 0.067 * w2], [0, -0.125, 0, 0.061 * w2, 0.065 * w2]], { lati: 10 }), ARANCIO);
      b.add(tubo([[0, -0.44, 0.03, 0.045 * w2, 0.046 * w2], [0, -0.52, 0.05, 0.043, 0.044]], { lati: 10 }), CUOIO);
    }
    const guanto = pilota && !manica ? '#23262d' : a.pelle;
    b.add(palla(0.028, 0.05, 0.042, 9, 7), guanto, 0, -0.56, 0.06, 0.15);
    for (let i = 0; i < 4; i++) b.add(tubo([[0, -0.59, 0.032 + i * 0.018, 0.0105], [-s * 0.004, -0.628, 0.038 + i * 0.018, 0.0105], [-s * 0.016, -0.655, 0.042 + i * 0.017, 0.007]], { lati: 5 }), guanto);
    b.add(tubo([[-s * 0.006, -0.54, 0.09, 0.013], [-s * 0.016, -0.575, 0.112, 0.012], [-s * 0.02, -0.605, 0.112, 0.008]], { lati: 5 }), guanto);
    sp.add(b.mesh(materiale));
  }

  const om = ombra(0.42 * w); om.position.y = 0.025; g.add(om);
  const h = a.altezza;
  g.scale.set(h * (0.98 + (L - 1) * 0.05), h, h);
  g.userData.altezza = 1.85 * h;
  return g;
}

// testa centrata nell'origine, raggio circa 0.12
function testa(T, a, f, capelli, x) {
  const pelle = a.pelle, scura = tinta(pelle, -0.28), labbra = '#' + new THREE.Color(pelle).lerp(new THREE.Color('#8a2f2f'), f ? 0.5 : 0.28).getHexString();
  const m = f ? 0.9 : 1; // mascella
  T.add(tubo([
    [0, -0.146, 0.05, 0.02 * m, 0.022], [0, -0.132, 0.036, 0.046 * m, 0.052], [0, -0.09, 0.014, 0.077 * m, 0.082], [0, -0.03, 0.004, 0.094, 0.1],
    [0, 0.03, -0.002, 0.1, 0.109], [0, 0.08, -0.008, 0.096, 0.108], [0, 0.12, -0.012, 0.074, 0.084], [0, 0.142, -0.014, 0.03, 0.036]
  ], { lati: 16, passi: 14, deforma: p => { // orbite appena incavate
    const e = Math.hypot((Math.abs(p.x) - 0.04) / 0.028, (p.y - 0.012) / 0.02); if (p.z > 0.05 && e < 1.4) p.z -= 0.007 * (1.4 - e);
  } }), p => new THREE.Color(pelle));
  T.add(tubo([[0, 0.022, 0.1, 0.009, 0.008], [0, -0.012, 0.114, 0.011, 0.012], [0, -0.034, 0.12, 0.018, 0.014], [0, -0.045, 0.108, 0.013, 0.01]], { lati: 8, passi: 5 }), pelle);
  const spento = x.cappuccio;
  for (const s of [-1, 1]) {
    T.add(palla(0.0185, 0.0115, 0.01, 10, 7), spento ? '#0c0f14' : '#f1efe9', s * 0.039, 0.012, 0.093, 0, s * 0.25);
    T.add(palla(0.0088, 0.0098, 0.005, 8, 6), spento ? '#6fe0ff' : '#1d1410', s * 0.038, 0.012, 0.1025);
    T.add(scatola(0.044, f ? 0.0065 : 0.01, 0.01, 0.003), tinta(capelli, a.eta > 50 ? 0 : -0.3), s * 0.041, 0.037, 0.1, 0, s * 0.3, s * (f ? 0.02 : 0.08));
    T.add(palla(0.011, 0.027, 0.019, 8, 7), scura, s * 0.1, -0.004, -0.004, 0, 0, -s * 0.12);
  }
  const l = 0.029 * m;
  T.add(tubo([[-l, -0.0745, 0.081, 0.002], [-l * 0.5, -0.079, 0.0945, 0.005], [0, -0.0785, 0.099, 0.0052], [l * 0.5, -0.079, 0.0945, 0.005], [l, -0.0745, 0.081, 0.002]], { lati: 6, passi: 8 }), tinta(labbra, -0.35));
  T.add(tubo([[-l * 0.8, -0.0805, 0.084, 0.002], [0, -0.0885, 0.098, 0.0068], [l * 0.8, -0.0805, 0.084, 0.002]], { lati: 6, passi: 8 }), labbra);

  if (x.barba) T.add(guscio(1.09, (d) => d.z > 0.75 && d.y > -0.72 && Math.abs(d.x) < 0.34 ? -1 : (d.z > -0.1 ? (d.y < -0.32 ? 1 : -1) : -1)), mixGrigio(capelli, 0));
  if (x.baffi) for (const s of [-1, 1]) T.add(palla(0.026, 0.0105, 0.012, 8, 6), capelli, s * 0.02, -0.062, 0.106, 0, s * 0.35, -s * 0.28);
  if (x.occhiali) {
    for (const s of [-1, 1]) {
      T.add(new THREE.TorusGeometry(0.024, 0.0028, 5, 16), '#20242b', s * 0.04, 0.008, 0.113);
      T.add(cilindro(0.0025, 0.0025, 0.11, 5), '#20242b', s * 0.084, 0.014, 0.056, Math.PI / 2, 0, s * 0.3);
    }
    T.add(cilindro(0.0025, 0.0025, 0.03, 5), '#20242b', 0, 0.012, 0.116, 0, 0, Math.PI / 2);
  }
  if (x.visiera) { // occhialoni da officina sulla fronte
    T.add(tubo([[0, 0.066, -0.004, 0.111, 0.121], [0, 0.088, -0.006, 0.108, 0.119]], { lati: 16 }), '#2a1c12');
    for (const s of [-1, 1]) { T.add(cilindro(0.026, 0.028, 0.024, 12), METALLO, s * 0.034, 0.082, 0.116, Math.PI / 2 - 0.2); T.add(cilindro(0.02, 0.02, 0.026, 12), '#e0a050', s * 0.034, 0.083, 0.118, Math.PI / 2 - 0.2); }
  }
  if (x.cappuccio) {
    T.add(tubo([[0, -0.2, -0.03, 0.15, 0.13], [0, -0.08, -0.02, 0.138, 0.14], [0, 0.05, -0.015, 0.135, 0.148], [0, 0.14, -0.02, 0.1, 0.12], [0, 0.19, -0.05, 0.03, 0.04]],
      { lati: 20, passi: 14, deforma: (p, u, v) => { const d = Math.abs(u - 0.5); if (d < 0.14 && v < 0.72) { p.z -= 0.13 * (1 - d / 0.2); p.x *= 1.3; } } }), '#15181d');
    return;
  }
  aggiungiCapelli(T, a.capelli, capelli, f);
  if (x.cuffie) {
    T.add(new THREE.TorusGeometry(0.122, 0.009, 6, 18, Math.PI), '#15181d', 0, 0.022, -0.005);
    for (const s of [-1, 1]) { T.add(cilindro(0.036, 0.036, 0.03, 12), '#1b1f26', s * 0.116, 0.002, -0.004, 0, 0, Math.PI / 2); T.add(cilindro(0.02, 0.02, 0.034, 10), ARANCIO, s * 0.118, 0.002, -0.004, 0, 0, Math.PI / 2); }
    T.add(tubo([[0.112, -0.03, 0.02, 0.004], [0.1, -0.075, 0.075, 0.004], [0.045, -0.085, 0.118, 0.006]], { lati: 5, passi: 6 }), '#15181d');
  }
}

// guscio attorno alla testa: resta fuori dove pieno(d) è positivo, rientra nel cranio altrove (attaccatura naturale)
function guscio(scala, pieno, ciuffi = 0, sfuma = 0.16) {
  const g = new THREE.SphereGeometry(1, 24, 18), P = g.attributes.position, d = new THREE.Vector3();
  for (let i = 0; i < P.count; i++) {
    d.fromBufferAttribute(P, i);
    const k = Math.max(-1, Math.min(1, pieno(d) / sfuma)), t = k * 0.5 + 0.5;
    const r = 0.86 + (scala - 0.86) * Math.sqrt(t) + (t > 0.5 ? ciuffi * rumore(d.x * 7, d.y * 5, d.z * 7) : 0);
    // stessa sagoma del cranio, con la mascella più stretta
    const j = d.y < -0.2 ? 1 + (d.y + 0.2) * 0.42 : 1;
    P.setXYZ(i, d.x * 0.101 * r * j, d.y * 0.142 * r, d.z * 0.11 * r * (0.5 + j * 0.5) + (d.y < -0.2 ? -(d.y + 0.2) * 0.036 : -0.004));
  }
  g.computeVertexNormals();
  return g;
}

function aggiungiCapelli(T, stile, col, f) {
  const scuro = tinta(col, -0.3);
  const ciocche = (p) => new THREE.Color(col).lerp(new THREE.Color(scuro), 0.5 + 0.5 * Math.sin(Math.atan2(p.x, p.z) * 22 + p.y * 30));
  // linea dell'attaccatura: alta sulla fronte, più bassa su tempie e nuca
  const linea = (fronte, tempie, nuca) => d => {
    const h = Math.hypot(d.x, d.z) || 1, z = d.z / h;
    const y = z > 0 ? tempie + (fronte - tempie) * Math.min(1, z * 1.5) : tempie + (nuca - tempie) * Math.min(1, -z * 1.4);
    return d.y - y;
  };
  if (stile === 'rasati') { T.add(guscio(1.1, linea(0.5, 0.12, -0.42)), p => new THREE.Color(col).lerp(new THREE.Color(scuro), 0.3)); return; }
  if (stile === 'cresta') {
    T.add(guscio(1.1, linea(0.5, 0.12, -0.42)), scuro);
    for (let i = 0; i < 9; i++) { const t = i / 8, ang = -0.75 + t * 2.7; T.add(new THREE.ConeGeometry(0.026, 0.1 - Math.abs(t - 0.35) * 0.05, 5), ciocche, 0, Math.cos(ang) * 0.165, -Math.sin(ang) * 0.135 - 0.005, -ang); }
    return;
  }
  T.add(guscio(stile === 'corti' ? 1.21 : 1.18, linea(0.46, stile === 'corti' ? 0.02 : -0.12, stile === 'corti' ? -0.5 : -0.6), stile === 'corti' ? 0.07 : 0.025), ciocche);
  // ciuffo sulla fronte
  if (stile === 'corti') for (let i = 0; i < 6; i++) { const k = i - 2.5; T.add(tubo([[k * 0.022, 0.125, 0.05, 0.024, 0.02], [k * 0.027 + 0.008, 0.112, 0.105, 0.019, 0.015], [k * 0.029 + 0.018, 0.07 + Math.abs(k) * 0.004, 0.121, 0.004]], { lati: 6, passi: 4 }), ciocche); }
  else for (const s of [-1, 1]) T.add(tubo([[s * 0.012, 0.13, 0.05, 0.03, 0.02], [s * 0.06, 0.1, 0.09, 0.024, 0.016], [s * 0.1, 0.03, 0.058, 0.014, 0.014], [s * 0.106, -0.04, 0.03, 0.005]], { lati: 7, passi: 7 }), ciocche);
  if (stile === 'lunghi') {
    T.add(tubo([[0, 0.08, -0.045, 0.1, 0.075], [0, -0.05, -0.062, 0.118, 0.07], [0, -0.17, -0.075, 0.125, 0.056], [0, -0.28, -0.085, 0.1, 0.035], [0, -0.33, -0.088, 0.05, 0.015]], { lati: 16, passi: 12, deforma: (p, u) => { p.x += Math.sin(p.y * 38 + u * 9) * 0.006; } }), ciocche);
    for (const s of [-1, 1]) T.add(tubo([[s * 0.088, 0.06, 0.03, 0.022], [s * 0.112, -0.05, 0.03, 0.024], [s * 0.118, -0.16, 0.03, 0.02], [s * 0.105, -0.25, 0.035, 0.005]], { lati: 7, passi: 8 }), ciocche);
  } else if (stile === 'raccolti') {
    T.add(palla(0.056, 0.052, 0.05, 12, 9), ciocche, 0, 0.05, -0.145);
    T.add(new THREE.TorusGeometry(0.036, 0.009, 6, 14), ARANCIO, 0, 0.04, -0.112, 0.2);
  } else if (stile === 'treccia') {
    for (let i = 0; i < 8; i++) T.add(palla(0.031 - i * 0.0016, 0.032, 0.026 - i * 0.0012, 8, 6), ciocche, (i % 2 ? 0.008 : -0.008), -0.055 - i * 0.041, -0.112 - Math.sin(i / 7 * 2) * 0.03, 0, 0, i % 2 ? 0.5 : -0.5);
    T.add(cilindro(0.017, 0.017, 0.022, 8), ARANCIO, 0, -0.385, -0.136);
    T.add(palla(0.015, 0.03, 0.013, 7, 6), ciocche, 0, -0.418, -0.136);
  }
}

function mixGrigio(hex, t) {
  const c = new THREE.Color(hex);
  c.lerp(new THREE.Color('#c8c8c8'), t);
  return '#' + c.getHexString();
}

// Animazione camminata semplice (con ginocchia)
export function animaCamminata(fig, t, velocita) {
  const amp = Math.min(1, velocita) * 0.6;
  const fase = Math.sin(t * 9), s = fase * amp, c = Math.cos(t * 9) * amp;
  for (const n of fig.children) {
    if (n.name === 'gambaSx') { n.rotation.x = s; n.children[1].rotation.x = amp * 0.25 + Math.max(0, -c) * 1.5; }
    if (n.name === 'gambaDx') { n.rotation.x = -s; n.children[1].rotation.x = amp * 0.25 + Math.max(0, c) * 1.5; }
    if (n.name === 'braccioSx') n.rotation.x = -s * 0.8 - amp * 0.2;
    if (n.name === 'braccioDx') n.rotation.x = s * 0.8 - amp * 0.2;
  }
}
