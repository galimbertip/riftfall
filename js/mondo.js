// ============================================================
//  RIFTFALL — il mondo dello scontro: cielo, mare, città, effetti
//  e l'interno della cabina
// ============================================================
import * as THREE from 'three';
import { scatola, cilindro, Fusione, texture, texAlone } from './forme.js';

const rand = (a, b) => a + Math.random() * (b - a);

// ---------- cielo: nubi, luna e bagliore all'orizzonte ----------
const TINTE = {
  notte: { alto: [5, 9, 18], mezzo: [15, 27, 43], basso: [44, 66, 84], calore: [96, 62, 40], nube: [58, 78, 102], luna: [205, 226, 255] },
  faglia: { alto: [8, 3, 16], mezzo: [32, 10, 42], basso: [96, 24, 92], calore: [140, 30, 90], nube: [96, 42, 110], luna: [255, 170, 240] }
};
export const DIR_LUNA = new THREE.Vector3(-0.42, 0.4, -1).normalize();
export function creaCielo(faglia) {
  const T = TINTE[faglia ? 'faglia' : 'notte'];
  const tex = texture('cielo-' + (faglia ? 'f' : 'n'), 512, 256, (g, W, H) => {
    const reti = [4, 8, 16, 32, 64].map(n => ({ n, v: Float32Array.from({ length: n * n }, Math.random) }));
    const nub = (u, v) => { // rumore a strati che si richiude in orizzontale
      let s = 0, a = 0.5;
      for (const { n, v: r } of reti) {
        const x = u * n, y = v * n, i = Math.floor(x), j = Math.floor(y); let fx = x - i, fy = y - j; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
        const q = (p, o) => r[((o % n + n) % n) * n + ((p % n + n) % n)];
        s += a * ((q(i, j) * (1 - fx) + q(i + 1, j) * fx) * (1 - fy) + (q(i, j + 1) * (1 - fx) + q(i + 1, j + 1) * fx) * fy); a *= 0.5;
      }
      return s;
    };
    const im = g.createImageData(W, H);
    // direzione della luna nella mappa
    const lu = 0.5 + Math.atan2(DIR_LUNA.z, -DIR_LUNA.x) / (2 * Math.PI), lv = 0.5 - Math.asin(DIR_LUNA.y) / Math.PI;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const u = x / W, v = y / H, alt = Math.max(0, 1 - v * 2); // 0 orizzonte, 1 zenit
      const k = Math.min(1, alt * 2.4), base = [0, 1, 2].map(i => T.basso[i] + (T.mezzo[i] - T.basso[i]) * Math.min(1, k * 1.6) + (T.alto[i] - T.mezzo[i]) * Math.max(0, k * 1.6 - 0.6));
      const n = nub(u, v * 3.2 + nub(u, v * 2) * 0.35), nu = Math.max(0, Math.min(1, (n - 0.4) * 4.2));
      let du = u - ((lu % 1) + 1) % 1; du -= Math.round(du);
      const d = Math.hypot(du * 2 * Math.cos((0.5 - v) * Math.PI), v - lv), alone = Math.exp(-d * 9), disco = Math.max(0, Math.min(1, (0.026 - d) * 260));
      const cal = Math.exp(-alt * 13) * 0.75;
      const o = (y * W + x) * 4;
      for (let i = 0; i < 3; i++) {
        let c = base[i] + T.calore[i] * cal;
        c += (T.nube[i] * (0.35 + alone * 1.6) - c * 0.55) * nu * (0.25 + 0.75 * Math.min(1, alt * 5));
        c += T.luna[i] * (alone * 0.42 * (1 - nu * 0.35) + disco * (1 - nu * 0.75));
        im.data[o + i] = c;
      }
      im.data[o + 3] = 255;
    }
    g.putImageData(im, 0, 0);
  }, { ripeti: false });
  tex.wrapS = THREE.RepeatWrapping;
  const m = new THREE.Mesh(new THREE.SphereGeometry(520, 32, 20), new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false, depthWrite: false }));
  m.renderOrder = 2; // dopo il resto: si disegna solo dove si vede
  return m;
}

const texGrana = () => texture('grana', 128, 128, (g, w, h) => {
  const im = g.createImageData(w, h); for (let i = 0; i < w * h; i++) im.data.set([Math.random() * 256, Math.random() * 256, 0, 255], i * 4); g.putImageData(im, 0, 0);
}, { srgb: false });

// ---------- mare: onde calcolate dalla scheda grafica, riflessi e schiuma ----------
export function creaMare(faglia) {
  const g = new THREE.PlaneGeometry(520, 520, 80, 80); g.rotateX(-Math.PI / 2);
  const c = h => ({ value: new THREE.Color(h) });
  return new THREE.Mesh(g, new THREE.ShaderMaterial({
    transparent: !!faglia,
    uniforms: {
      t: { value: 0 }, fondo: c(faglia ? '#170a24' : '#061521'), cielo: c(faglia ? '#4a1650' : '#24435a'), luna: c(faglia ? '#ffb0f0' : '#cfe4ff'), dirLuna: { value: DIR_LUNA },
      nebbia: c(faglia ? '#2a0f33' : '#152736'), dens: { value: faglia ? 0.011 : 0.0105 }, citta: { value: faglia ? 0 : 1 }, alfa: { value: faglia ? 0.68 : 1 },
      kaiju: { value: new THREE.Vector3(0, 0, -24) }, bagliore: c('#22d3ff'), fuoco: { value: 0 }, lampo: { value: 0 }, grana: { value: texGrana() }
    },
    vertexShader: `uniform float t; varying vec3 vP;
      void main(){ vec3 p = position;
        p.y += sin(p.x*.08+t*1.3)*.7 + cos(p.z*.11+t*.9)*.6 + sin((p.x+p.z)*.2+t*2.)*.2;
        vec4 w = modelMatrix * vec4(p,1.); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform float t, dens, citta, alfa, fuoco, lampo; uniform vec3 fondo, cielo, luna, dirLuna, nebbia, kaiju, bagliore; varying vec3 vP;
      uniform sampler2D grana;
      vec2 n2(vec2 p){ return texture2D(grana, p/128.).rg; } // rumore pronto in una piccola immagine: leggero anche sul telefono
      float n(vec2 p){ return n2(p).r; }
      void main(){
        vec3 V = cameraPosition - vP; float d = length(V); V /= d;
        vec2 q = vP.xz; float vic = 1./(1.+d*.02);
        vec2 r1 = n2(q*.8+vec2(t*.8,t*.4)) - .5;
        vec2 r2 = n2(vec2(q.x*2.6-q.y*.9,q.y*2.6+q.x*.9)-vec2(t*1.4,t*.5)) - .5;
        vec3 N = normalize(vec3(-cos(q.x*.08+t*1.3)*.056 - cos((q.x+q.y)*.2+t*2.)*.04 + (r1.x*.42+r2.x*.5)*vic, 1., sin(q.y*.11+t*.9)*.066 - cos((q.x+q.y)*.2+t*2.)*.04 + (r1.y*.42+r2.y*.5)*vic));
        float fr = .04 + .7*pow(1.-max(dot(N,V),0.),4.);
        vec3 R = reflect(-V,N); R.y = abs(R.y);
        vec3 col = mix(fondo, cielo*(1.2-.7*R.y), fr);
        // scia della luna
        float ml = max(dot(R,dirLuna),0.); col += luna * (pow(ml, 150.)*1.3 + pow(ml, 14.)*.07);
        // luci della città che si allungano sull'acqua
        float riva = smoothstep(5.,24.,abs(q.x)) * citta;
        if (riva > 0.) {
          vec2 l = n2(vec2(q.x*.9 + r1.x*3., q.y*.05)); float st = l.r*l.r*l.r*l.r*l.r;
          col += mix(vec3(1.,.66,.3), vec3(.35,.75,1.), step(.6,l.g)) * st * riva * (.6+r2.y) * 1.5;
        }
        // bagliore e schiuma attorno al kaiju
        float k = length(q-kaiju.xz), sch = 0.;
        col += bagliore * exp(-k*.13) * (.16+.5*max(r2.x,0.));
        if (k < 18.) sch = smoothstep(.5,.85, n(q*.9+t*.5)*.65 + n(q*2.6-t*.6)*.45) * smoothstep(4.,7.,k)*(1.-smoothstep(8.5,15.+3.*sin(t*.9),k)) * .75;
        float cresta = smoothstep(.6,1.5,vP.y) * smoothstep(.06,.3,r1.y);
        col = mix(col, vec3(.62,.74,.8)*(.55+lampo*.6), clamp(sch + cresta*.14*vic, 0., 1.));
        col += vec3(1.,.42,.12) * fuoco * .0035 * (.4+r1.x) ;
        col += luna * lampo * fr * .35;
        float f = 1.-exp(-dens*dens*d*d);
        gl_FragColor = vec4(mix(col, nebbia*(1.+lampo*.6), f), alfa);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }));
}

// ---------- città ----------
const facciata = k => {
  const disegna = luci => (g, w, h) => {
    let s = 11 + k * 977; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    g.fillStyle = luci ? '#000' : '#3d4854'; g.fillRect(0, 0, w, h);
    const col = [8, 6, 10][k], righe = 16, cw = w / col, ch = h / righe;
    for (let y = 0; y < righe; y++) {
      const piano = r(); // interi piani accesi o spenti
      if (!luci) { g.fillStyle = 'rgba(12,16,22,0.65)'; g.fillRect(0, y * ch, w, 2); }
      for (let x = 0; x < col; x++) {
        const acc = r() < (piano > 0.86 ? 0.85 : piano < 0.25 ? 0.05 : 0.26), t = r(), l = 0.35 + r() * 0.65;
        const X = x * cw + cw * 0.17, Y = y * ch + ch * 0.26, W = cw * (k === 1 ? 0.76 : 0.6), H = ch * 0.56;
        if (luci) { if (acc) { g.globalAlpha = l; g.fillStyle = t < 0.62 ? '#ffc98a' : t < 0.88 ? '#ffe9c8' : '#8fd0ff'; g.fillRect(X, Y, W, H); g.globalAlpha = l * 0.55; g.fillStyle = '#3a1c08'; g.fillRect(X, Y + H * 0.62, W, H * 0.38); g.globalAlpha = 1; } }
        else { g.fillStyle = '#141b25'; g.fillRect(X, Y, W, H); g.fillStyle = 'rgba(120,150,180,0.35)'; g.fillRect(X, Y, W, 1.5); }
      }
    }
  };
  return { map: texture('muro' + k, 128, 256, disegna(false)), emissiveMap: texture('finestre' + k, 128, 256, disegna(true)) };
};

function torre(F, w, h, d, x, y, z, tinta) { // blocco con finestre in scala giusta e tetto cieco
  const g = new THREE.BoxGeometry(w, h, d).toNonIndexed(), P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv;
  for (let i = 0; i < P.count; i++) {
    if (Math.abs(N.getY(i)) > 0.5) U.setXY(i, 0.01, 0.002);
    else U.setXY(i, Math.round((Math.abs(N.getX(i)) > 0.5 ? P.getZ(i) / d + 0.5 : P.getX(i) / w + 0.5) * Math.max(4, Math.round(w / 0.95))) / 8, (P.getY(i) + h / 2) / 19);
  }
  F.add(g, tinta, x, y + h / 2, z);
}
let materialiCitta;
export function creaPalazzo(w, h, d) {
  materialiCitta = materialiCitta || [0, 1, 2].map(k => new THREE.MeshLambertMaterial({ vertexColors: true, ...facciata(k), emissive: '#ffffff', emissiveIntensity: 0.85 }));
  const F = new Fusione(), tinta = ['#8fa0b4', '#a39a90', '#7f92a6', '#9a8f9c'][Math.floor(rand(0, 4))], tipo = Math.random(), scuro = '#39424e';
  const pieno = (W, H, D, x, y, z) => { const g = scatola(W, H, D, 0.12), U = g.attributes.uv; for (let i = 0; i < U.count; i++) U.setXY(i, 0.01, 0.002); F.add(g, scuro, x, y, z); };
  if (tipo < 0.45 && h > 22) { torre(F, w, h * 0.62, d, 0, 0, 0, tinta); torre(F, w * 0.74, h * 0.26, d * 0.74, 0, h * 0.62, 0, tinta); torre(F, w * 0.46, h * 0.12, d * 0.46, 0, h * 0.88, 0, tinta); pieno(w * 1.05, 0.5, d * 1.05, 0, h * 0.62, 0); pieno(w * 0.8, 0.4, d * 0.8, 0, h * 0.88, 0); }
  else if (tipo < 0.7) { torre(F, w * 0.55, h, d, -w * 0.225, 0, 0, tinta); torre(F, w * 0.5, h * 0.8, d * 0.86, w * 0.25, 0, 0, tinta); pieno(w * 0.6, 0.5, d * 1.05, -w * 0.225, h, 0); }
  else { torre(F, w, h, d, 0, 0, 0, tinta); pieno(w * 1.06, 0.7, d * 1.06, 0, h, 0); pieno(w * 0.4, 1.6, d * 0.4, w * 0.15, h + 1, 0); pieno(w * 0.18, 1, d * 0.3, -w * 0.25, h + 0.7, d * 0.2); }
  pieno(0.22, h * 0.14 + 2, 0.22, 0, h * 1.05 + 1, 0);
  const m = F.mesh(materialiCitta[Math.floor(rand(0, 3))]);
  m.userData.h = h;
  if (h > 28) { const l = alone('#ff3b30', 2.2, 0.9); l.position.y = h * 1.12 + 2; m.add(l); } // luce di segnalazione
  return m;
}

// profilo della città lontana, tutto in un pezzo
export function creaOrizzonte() {
  const F = new Fusione();
  for (let i = 0; i < 90; i++) {
    const a = -Math.PI / 2 + (i / 89 - 0.5) * 2.7, r = rand(190, 250), h = rand(14, 62) * (0.6 + 0.6 * Math.abs(Math.sin(i * 0.7))), w = rand(8, 18);
    torre(F, w, h, 6, Math.cos(a) * r, -2, Math.sin(a) * r, new THREE.Color().setScalar(rand(0.5, 1)));
  }
  const f = facciata(2);
  return new THREE.Mesh(F.geometria(), new THREE.MeshLambertMaterial({ color: '#20303e', vertexColors: true, emissive: '#c9a27a', emissiveMap: f.emissiveMap, emissiveIntensity: 0.42, fog: false }));
}

// ---------- luci morbide ed effetti ----------
export function alone(colore, dim, opacita = 1, additivo = true) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texAlone(), color: colore, transparent: true, opacity: opacita, depthWrite: false, fog: false, blending: additivo ? THREE.AdditiveBlending : THREE.NormalBlending }));
  s.scale.setScalar(dim); return s;
}

// fiamme e fumo su un palazzo colpito
export function creaIncendio(h) {
  const g = new THREE.Group();
  for (let i = 0; i < 3; i++) { const s = alone('#26282d', 9 + i * 5, 0.55 - i * 0.1, false); s.position.set(rand(-1, 1) + i * 1.6, h * 0.5 + 3 + i * 6, 0); s.userData = { y: s.position.y, f: i * 2, fumo: true }; g.add(s); }
  for (let i = 0; i < 4; i++) { const s = alone(i % 2 ? '#ff8a2a' : '#ff4a12', rand(5, 9), 0.75); s.position.set(rand(-3, 3), h * rand(0.15, 0.45), rand(3, 6)); s.userData = { d: s.scale.x, f: i * 1.7 }; g.add(s); }
  g.userData.anima = t => { for (const s of g.children) if (s.userData.fumo) { s.position.y = s.userData.y + (t * 1.2 + s.userData.f) % 4; } else { const k = s.userData.d * (0.8 + 0.25 * Math.sin(t * 9 + s.userData.f) + 0.12 * Math.sin(t * 23 + s.userData.f)); s.scale.set(k * 0.8, k * 1.25, 1); } };
  return g;
}

// scintille riutilizzabili: lampo d'impatto, schegge
export class Scintille {
  constructor(scena, n = 26) {
    this.p = Array.from({ length: n }, () => { const s = alone('#ffffff', 1); s.visible = false; s.userData = { v: new THREE.Vector3(), vita: 0, max: 1, dim: 1 }; scena.add(s); return s; }); this.i = 0;
  }
  una(pos, colore, dim, vita, vel) { const s = this.p[this.i = (this.i + 1) % this.p.length]; s.position.copy(pos); s.material.color.set(colore); s.userData.v.copy(vel); s.userData.vita = s.userData.max = vita; s.userData.dim = dim; s.visible = true; }
  scoppio(pos, colore, forza = 1) {
    this.una(pos, colore, 9 * forza, 0.22, new THREE.Vector3()); this.una(pos, '#ffffff', 4 * forza, 0.14, new THREE.Vector3());
    for (let i = 0; i < 8; i++) this.una(pos, colore, rand(0.6, 1.3) * forza, rand(0.3, 0.6), new THREE.Vector3(rand(-14, 14), rand(-3, 16), rand(2, 12)));
  }
  anima(dt) {
    for (const s of this.p) { const u = s.userData; if (u.vita <= 0) continue; u.vita -= dt; if (u.vita <= 0) { s.visible = false; continue; } if (u.v.lengthSq()) u.v.y -= 26 * dt; s.position.addScaledVector(u.v, dt); s.material.opacity = u.vita / u.max; s.scale.setScalar(u.dim * (0.5 + 0.5 * u.vita / u.max)); }
  }
}

// ---------- cabina: montanti, cruscotto e schermi, attaccati alla visuale ----------
export function creaCabina(camera) {
  const g = new THREE.Group(), vert = camera.aspect < 1, D = 1.15;
  const H = Math.tan(camera.fov * Math.PI / 360) * D, W = H * camera.aspect;
  const meta = vert ? [[0, -0.63], [0.5, -0.63], [0.95, -0.5], [0.965, 0.8], [0.78, 0.965], [0, 0.965]]
    : [[0, -0.75], [0.4, -0.75], [0.7, -0.66], [0.96, -0.42], [0.972, 0.66], [0.84, 0.945], [0, 0.945]];
  const giro = k => { const p = meta.map(([x, y]) => [x * W * k, y * H * k]); return [...p, ...p.slice(1, -1).reverse().map(([x, y]) => [-x, y])]; };
  const forma = pts => { const s = new THREE.Path(); s.moveTo(...pts[0]); pts.slice(1).forEach(p => s.lineTo(...p)); s.closePath(); return s; };
  // colori "cotti": la cabina è in ombra, la luce arriva da fuori e dai comandi
  const luce = (base) => (p, n) => new THREE.Color(base).multiplyScalar(0.55 + 0.35 * Math.max(0, n.y) + 0.55 * Math.max(0, -n.z) * 0 + 0.25 * n.z + 0.25 * Math.max(0, -n.x * Math.sign(p.x)));
  const F = new Fusione(), tm = (geo, col, ...r) => F.add(geo, luce(col), ...r);
  const anello = (kFuori, kDentro, depth, bev, z, col) => {
    const s = new THREE.Shape(); const e = kFuori ? giro(kFuori) : [[-W * 1.5, -H * 1.5], [W * 1.5, -H * 1.5], [W * 1.5, H * 1.5], [-W * 1.5, H * 1.5]];
    s.moveTo(...e[0]); e.slice(1).forEach(p => s.lineTo(...p)); s.closePath(); s.holes.push(forma(giro(kDentro)));
    tm(new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelSegments: 1 }), col, 0, 0, z);
  };
  anello(0, 1.03, 0.05, 0.012, -D, '#1b222c');
  anello(1.055, 1.0, 0.02, 0.008, -D - 0.05, '#39434f');
  // bulloni e segni arancioni sui montanti
  const u = Math.min(W, H);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) tm(cilindro(0.007, 0.007, 0.01, 8), '#6d7885', s * W * 0.992, H * (0.5 - i * 0.26), -D + 0.068, Math.PI / 2);
  if (!vert) {
    // cruscotto: due pannelli inclinati con gli schermi
    for (const s of [-1, 1]) {
      tm(scatola(W * 0.4, H * 0.24, 0.03, 0.012), '#2a323d', s * W * 0.5, -H * 0.79, -D + 0.09, -0.12, 0, s * 0.07);
      tm(scatola(W * 0.43, 0.014, 0.03, 0.004), '#c2621c', s * W * 0.5, -H * 0.668, -D + 0.08, -0.12, 0, s * 0.07);
    }
  } else tm(scatola(W * 1.6, 0.014, 0.02, 0.004), '#c2621c', 0, -H * 0.665, -D + 0.07);
  // montanti superiori che si incontrano sopra la testa
  for (const s of [-1, 1]) tm(scatola(0.03, H * 0.16, 0.03, 0.008), '#39434f', s * W * (vert ? 0.55 : 0.36), H * 0.99, -D + 0.06, 0, 0, s * 0.5);
  const mat = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
  const telaio = F.mesh(mat); g.add(telaio);
  // filo di luce lungo il bordo del vetro
  const filo = new THREE.Shape(giro(1.004).map(p => new THREE.Vector2(...p))); filo.holes.push(forma(giro(0.996)));
  const bordo = new THREE.Mesh(new THREE.ShapeGeometry(filo), new THREE.MeshBasicMaterial({ color: '#1f7f9c', fog: false, transparent: true, opacity: 0.8 })); bordo.position.z = -D + 0.01; g.add(bordo);
  const schermi = [];
  if (!vert) for (const s of [-1, 1]) {
    const c = document.createElement('canvas'); c.width = 320; c.height = 112;
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.36, H * 0.185), new THREE.MeshBasicMaterial({ map: tex, fog: false, toneMapped: false }));
    m.position.set(s * W * 0.5, -H * 0.79, -D + 0.108); m.rotation.set(-0.12, 0, s * 0.07); g.add(m); schermi.push({ g: c.getContext('2d'), tex, s });
  }
  // la cabina sta sempre davanti a tutto, anche quando i bracci si alzano per parare
  const davanti = sh => { sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n gl_Position.z = gl_Position.z * 0.01 - gl_Position.w * 0.985;'); };
  g.traverse(o => { if (o.isMesh) { o.material.onBeforeCompile = davanti; o.renderOrder = -5; o.frustumCulled = false; } });
  let prossimo = 0;
  // onde dei due piloti: più la sincronia è alta, più coincidono
  g.userData.anima = (t, sinc, kaijuHp, colore) => {
    if (t < prossimo || !schermi.length) return; prossimo = t + 0.09;
    for (const { g: x, tex, s } of schermi) {
      x.fillStyle = '#04121a'; x.fillRect(0, 0, 320, 112); x.strokeStyle = 'rgba(41,212,255,0.13)'; x.lineWidth = 1; x.beginPath();
      for (let i = 0; i <= 320; i += 20) { x.moveTo(i, 0); x.lineTo(i, 112); } for (let i = 16; i < 112; i += 20) { x.moveTo(0, i); x.lineTo(320, i); } x.stroke();
      if (s < 0) {
        const diff = (1 - sinc / 100) * 2.6;
        for (const [col, f, a] of [['#ff8a3c', diff, 1 - diff * 0.12], ['#29d4ff', 0, 1]]) {
          x.strokeStyle = col; x.lineWidth = 3; x.beginPath();
          for (let i = 0; i <= 320; i += 5) { const y = 56 + Math.sin(i * 0.045 + t * 5 + f) * 26 * a * Math.sin(i / 320 * Math.PI) + Math.sin(i * 0.13 + t * 7 + f * 2) * 9; i ? x.lineTo(i, y) : x.moveTo(i, y); }
          x.stroke();
        }
      } else {
        x.strokeStyle = 'rgba(41,212,255,0.55)'; x.lineWidth = 2; for (const r of [18, 34, 50]) { x.beginPath(); x.arc(62, 56, r, 0, 7); x.stroke(); }
        const a = t * 2.4; x.strokeStyle = '#29d4ff'; x.lineWidth = 3; x.beginPath(); x.moveTo(62, 56); x.lineTo(62 + Math.cos(a) * 50, 56 + Math.sin(a) * 50); x.stroke();
        x.fillStyle = colore; x.beginPath(); x.arc(62, 28, 5 + Math.sin(t * 6) * 1.5, 0, 7); x.fill();
        // sagoma del kaiju che si svuota con i danni
        const sag = () => { x.beginPath(); x.moveTo(190, 104); x.lineTo(186, 62); x.lineTo(172, 90); x.lineTo(164, 84); x.lineTo(180, 40); x.lineTo(202, 30); x.lineTo(196, 8); x.lineTo(212, 18); x.lineTo(228, 18); x.lineTo(244, 8); x.lineTo(238, 30); x.lineTo(260, 40); x.lineTo(276, 84); x.lineTo(268, 90); x.lineTo(254, 62); x.lineTo(250, 104); x.closePath(); };
        x.save(); sag(); x.clip(); x.fillStyle = 'rgba(255,74,74,0.15)'; x.fillRect(150, 0, 150, 112); x.fillStyle = '#ff4a4a'; x.fillRect(150, 8 + 96 * (1 - Math.max(0, kaijuHp) / 100), 150, 112); x.restore();
        x.strokeStyle = '#ff8f8f'; x.lineWidth = 2; sag(); x.stroke();
      }
      tex.needsUpdate = true;
    }
  };
  return g;
}
