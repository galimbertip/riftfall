// ============================================================
//  RIFTFALL — attrezzi per modellare: forme morbide, smussate e fuse
//  (tutto generato da codice, nessun modello esterno)
// ============================================================
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

// Superficie che segue un percorso.
// anelli: [[x, y, z, raggioLargo, raggioProfondo], ...]
// deforma(p, u, v) può spostare ogni vertice (u = giro 0-1 con 0 sul retro, v = lunghezza 0-1)
export function tubo(anelli, { lati = 12, passi = 0, deforma = null, ripeti = [2, 2], quadro = 1 } = {}) {
  let ring = anelli.map(a => ({ p: V(a[0], a[1], a[2]), a: a[3], b: a[4] ?? a[3] }));
  if (passi) { // ammorbidisce il profilo passando per i punti dati
    const curva = new THREE.CatmullRomCurve3(ring.map(r => r.p), false, 'centripetal');
    const liscio = (arr, t) => {
      const f = t * (arr.length - 1), i = Math.min(arr.length - 2, Math.floor(f)), k = f - i;
      const p0 = arr[Math.max(0, i - 1)], p1 = arr[i], p2 = arr[i + 1], p3 = arr[Math.min(arr.length - 1, i + 2)];
      return Math.max(0.001, 0.5 * (2 * p1 + (p2 - p0) * k + (2 * p0 - 5 * p1 + 4 * p2 - p3) * k * k + (3 * p1 - p0 - 3 * p2 + p3) * k * k * k));
    };
    const ra = ring.map(r => r.a), rb = ring.map(r => r.b), n = passi;
    ring = Array.from({ length: n + 1 }, (_, i) => ({ p: curva.getPoint(i / n), a: liscio(ra, i / n), b: liscio(rb, i / n) }));
  }
  const pos = [], uv = [], idx = [];
  const n = ring.length, X = V(1, 0, 0);
  ring.forEach((r, i) => {
    const t = ring[Math.min(n - 1, i + 1)].p.clone().sub(ring[Math.max(0, i - 1)].p).normalize();
    const lato = X.clone().addScaledVector(t, -X.dot(t));
    if (lato.lengthSq() < 0.01) lato.set(0, 0, 1);
    lato.normalize();
    const fronte = lato.clone().cross(t).normalize(); // con t verso l'alto guarda +z
    for (let j = 0; j <= lati; j++) {
      const u = j / lati, ang = u * Math.PI * 2 - Math.PI / 2;
      let c = Math.cos(ang), s = Math.sin(ang);
      if (quadro !== 1) { c = Math.sign(c) * Math.abs(c) ** quadro; s = Math.sign(s) * Math.abs(s) ** quadro; }
      const p = r.p.clone().addScaledVector(lato, c * r.a).addScaledVector(fronte, s * r.b);
      if (deforma) deforma(p, u % 1, i / (n - 1));
      pos.push(p.x, p.y, p.z); uv.push(u * ripeti[0], i / (n - 1) * ripeti[1]);
    }
  });
  const w = lati + 1;
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < lati; j++) {
    const a = i * w + j, b = a + 1, c = a + w, d = c + 1;
    idx.push(a, d, b, a, c, d);
  }
  // chiusure alle due estremità
  for (const [i, verso] of [[0, 1], [n - 1, -1]]) {
    const k = pos.length / 3, m = V(0, 0, 0);
    for (let j = 0; j < lati; j++) m.add(V(pos[(i * w + j) * 3], pos[(i * w + j) * 3 + 1], pos[(i * w + j) * 3 + 2]));
    m.divideScalar(lati); pos.push(m.x, m.y, m.z); uv.push(0.5, i ? ripeti[1] : 0);
    for (let j = 0; j < lati; j++) verso > 0 ? idx.push(k, i * w + j, i * w + j + 1) : idx.push(k, i * w + j + 1, i * w + j);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  // niente cucitura visibile dove il giro si chiude
  const nn = g.attributes.normal;
  for (let i = 0; i < n; i++) {
    const a = i * w, b = a + lati, m = V(nn.getX(a) + nn.getX(b), nn.getY(a) + nn.getY(b), nn.getZ(a) + nn.getZ(b)).normalize();
    nn.setXYZ(a, m.x, m.y, m.z); nn.setXYZ(b, m.x, m.y, m.z);
  }
  return g;
}

// Scatola con angoli smussati: prende la luce sugli spigoli
export function scatola(w, h, d, smusso = 0.1) {
  const b = Math.min(smusso, w * 0.45, h * 0.45, d * 0.45), x = w / 2 - b, y = h / 2 - b, c = Math.min(b, x, y);
  const s = new THREE.Shape();
  s.moveTo(-x + c, -y); s.lineTo(x - c, -y); s.lineTo(x, -y + c); s.lineTo(x, y - c); s.lineTo(x - c, y); s.lineTo(-x + c, y); s.lineTo(-x, y - c); s.lineTo(-x, -y + c);
  const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 1, steps: 1 });
  g.translate(0, 0, -d / 2 + b);
  return g;
}

export const palla = (rx, ry = rx, rz = rx, a = 12, b = 9) => new THREE.SphereGeometry(1, a, b).scale(rx, ry, rz);
export const cilindro = (r1, r2, h, n = 12) => new THREE.CylinderGeometry(r1, r2, h, n);

// Unisce molti pezzi colorati in una sola mesh: più dettaglio e meno lavoro per il telefono
export class Fusione {
  constructor() { this.pos = []; this.nor = []; this.uv = []; this.col = []; this.idx = []; }
  // colore: stringa, funzione(posizione, normale) -> THREE.Color, oppure null per tenere i colori già presenti
  add(geo, colore = '#ffffff', x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    const m = new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(1, 1, 1));
    geo.applyMatrix4(m);
    const k = this.pos.length / 3, P = geo.attributes.position, N = geo.attributes.normal, U = geo.attributes.uv;
    const C = colore === null ? geo.attributes.color : null, cc = new THREE.Color();
    const fisso = colore === null || typeof colore === 'function' ? null : new THREE.Color(colore), p = V(0, 0, 0), n = V(0, 0, 0);
    for (let i = 0; i < P.count; i++) {
      p.fromBufferAttribute(P, i); n.fromBufferAttribute(N, i);
      const c = C ? cc.fromBufferAttribute(C, i) : fisso || colore(p, n);
      this.pos.push(p.x, p.y, p.z); this.nor.push(n.x, n.y, n.z); this.uv.push(U ? U.getX(i) : 0, U ? U.getY(i) : 0); this.col.push(c.r, c.g, c.b);
    }
    if (geo.index) for (let i = 0; i < geo.index.count; i++) this.idx.push(k + geo.index.getX(i));
    else for (let i = 0; i < P.count; i++) this.idx.push(k + i);
    geo.dispose();
    return this;
  }
  geometria() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.setIndex(this.idx);
    return g;
  }
  mesh(materiale) { return new THREE.Mesh(this.geometria(), materiale); }
}

// Texture disegnate una volta sola e poi riusate
const memoria = {};
export function texture(nome, w, h, disegna, { srgb = true, ripeti = true, nitida = 1 } = {}) {
  if (memoria[nome]) return memoria[nome];
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  disegna(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (ripeti) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = nitida;
  return memoria[nome] = t;
}

// Alone morbido (luci, scintille, ombre a terra)
export const texAlone = () => texture('alone', 64, 64, (g, w) => {
  const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.3, 'rgba(255,255,255,0.55)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, w, w);
}, { ripeti: false });

// Ombra morbida appoggiata al pavimento
let geoOmbra, matOmbra;
export function ombra(lx, lz = lx, forza = 1) {
  geoOmbra = geoOmbra || new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  matOmbra = matOmbra || new THREE.MeshBasicMaterial({ color: '#000000', map: texAlone(), transparent: true, opacity: 0.75, depthWrite: false });
  const m = new THREE.Mesh(geoOmbra, matOmbra);
  m.scale.set(lx * 2, 1, lz * 2); m.position.y = 0.02; m.renderOrder = 1;
  m.userData.condivisa = true;
  return m;
}

// Rumore semplice e ripetibile
export function rumore(x, y, z) {
  return (Math.sin(x * 1.7 + y * 2.3) + Math.sin(y * 1.9 - z * 2.7 + 1.3) + Math.sin(z * 2.1 + x * 1.3 + 4.1)) / 3;
}
