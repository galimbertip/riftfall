// ============================================================
//  RIFTFALL — figure 3D parametriche (giocatore e personaggi)
// ============================================================
import * as THREE from 'three';

const mat = (c, extra = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, metalness: 0.1, ...extra });

// a = { sesso, altezza (0.85-1.15), corporatura (0.75-1.4), eta, pelle, capelli, coloreCapelli }
// coloreDivisa: colore della tuta
export function creaFigura(a, coloreDivisa = '#24365a') {
  const g = new THREE.Group();
  const f = a.sesso === 'f';
  const larg = a.corporatura;
  const spalle = (f ? 0.42 : 0.5) * (0.85 + larg * 0.25);
  const fianchi = (f ? 0.42 : 0.38) * (0.8 + larg * 0.3);
  const capelliColore = a.eta >= 55 ? mixGrigio(a.coloreCapelli, 0.75) : a.eta >= 42 ? mixGrigio(a.coloreCapelli, 0.35) : a.coloreCapelli;

  const divisa = mat(coloreDivisa);
  const accento = mat('#d9772b', { emissive: '#3a1a05' });
  const pelle = mat(a.pelle, { roughness: 0.6 });
  const capelli = mat(capelliColore, { roughness: 0.9 });
  const scarpe = mat('#151515');

  // gambe
  for (const s of [-1, 1]) {
    const anca = new THREE.Group();
    anca.position.set(s * fianchi * 0.45, 0.82, 0);
    anca.name = s < 0 ? 'gambaSx' : 'gambaDx';
    g.add(anca);
    const gamba = new THREE.Mesh(new THREE.CapsuleGeometry(0.1 * (0.8 + larg * 0.25), 0.62, 4, 8), divisa);
    gamba.position.y = -0.37;
    anca.add(gamba);
    const piede = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.28), scarpe);
    piede.position.set(0, -0.77, 0.05);
    anca.add(piede);
  }
  // busto
  const busto = new THREE.Mesh(new THREE.BoxGeometry(spalle * 2, 0.62, 0.26 * (0.8 + larg * 0.35)), divisa);
  busto.position.y = 1.12;
  g.add(busto);
  if (larg > 1.15) { // pancia
    const pancia = new THREE.Mesh(new THREE.SphereGeometry(0.2 * larg, 12, 10), divisa);
    pancia.scale.set(1.2, 0.85, 0.55); pancia.position.set(0, 1.0, 0.06 + (larg - 1.15) * 0.25); g.add(pancia);
  }
  const bacino = new THREE.Mesh(new THREE.BoxGeometry(fianchi * 2, 0.2, 0.25 * (0.8 + larg * 0.3)), divisa);
  bacino.position.y = 0.8; g.add(bacino);
  // striscia arancione
  const striscia = new THREE.Mesh(new THREE.BoxGeometry(spalle * 2 + 0.01, 0.05, 0.27 * (0.8 + larg * 0.35)), accento);
  striscia.position.y = 1.3; g.add(striscia);
  // braccia
  for (const s of [-1, 1]) {
    const spalla = new THREE.Group();
    spalla.position.set(s * (spalle + 0.08), 1.38, 0);
    spalla.rotation.z = s * 0.08;
    spalla.name = s < 0 ? 'braccioSx' : 'braccioDx';
    g.add(spalla);
    const braccio = new THREE.Mesh(new THREE.CapsuleGeometry(0.075 * (0.8 + larg * 0.25), 0.55, 4, 8), divisa);
    braccio.position.y = -0.3;
    spalla.add(braccio);
    const mano = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), pelle);
    mano.position.y = -0.66;
    spalla.add(mano);
  }
  // collo e testa
  const collo = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.12, 8), pelle);
  collo.position.y = 1.48; g.add(collo);
  const testa = new THREE.Group();
  testa.position.y = 1.66;
  g.add(testa);
  const viso = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 14), pelle);
  viso.scale.set(f ? 0.92 : 1, 1.12, 0.98);
  testa.add(viso);
  const occhioMat = mat('#101010');
  for (const s of [-1, 1]) {
    const o = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), occhioMat);
    o.position.set(s * 0.05, 0.02, 0.135); testa.add(o);
  }
  aggiungiCapelli(testa, a.capelli, capelli, f);

  // età: un po' curvi gli anziani
  if (a.eta >= 58) { busto.rotation.x = 0.08; testa.position.z = 0.05; }

  const h = a.altezza;
  g.scale.set(h * (0.95 + (larg - 1) * 0.05), h, h);
  g.userData.altezza = 1.85 * h;
  return g;
}

function aggiungiCapelli(testa, stile, m, f) {
  if (stile === 'rasati') {
    const c = new THREE.Mesh(new THREE.SphereGeometry(0.153, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.45), m);
    c.scale.set(1, 1.12, 1); testa.add(c); return;
  }
  const calotta = new THREE.Mesh(new THREE.SphereGeometry(0.162, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), m);
  calotta.scale.set(1, 1.15, 1.05); calotta.position.set(0, 0.01, -0.01); testa.add(calotta);
  if (stile === 'lunghi') {
    const l = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.38, 0.12), m);
    l.position.set(0, -0.14, -0.1); testa.add(l);
  } else if (stile === 'raccolti') {
    const chignon = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), m);
    chignon.position.set(0, 0.1, -0.16); testa.add(chignon);
  } else if (stile === 'treccia') {
    for (let i = 0; i < 5; i++) {
      const t = new THREE.Mesh(new THREE.SphereGeometry(0.05 - i * 0.004, 8, 6), m);
      t.position.set(0, -0.05 - i * 0.09, -0.17 - i * 0.01); testa.add(t);
    }
  } else if (stile === 'cresta') {
    const cr = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.1, 0.3), m);
    cr.position.set(0, 0.17, 0); testa.add(cr);
  }
}

function mixGrigio(hex, t) {
  const c = new THREE.Color(hex);
  c.lerp(new THREE.Color('#c8c8c8'), t);
  return '#' + c.getHexString();
}

// Animazione camminata semplice
export function animaCamminata(fig, t, velocita) {
  const amp = Math.min(1, velocita) * 0.6;
  const s = Math.sin(t * 9) * amp;
  for (const c of fig.children) {
    if (c.name === 'gambaSx') c.rotation.x = s;
    if (c.name === 'gambaDx') c.rotation.x = -s;
    if (c.name === 'braccioSx') c.rotation.x = -s * 0.8;
    if (c.name === 'braccioDx') c.rotation.x = s * 0.8;
  }
}
