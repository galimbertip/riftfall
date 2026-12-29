// ============================================================
//  RIFTFALL — la base (accademia): hangar in 3D, terza persona
// ============================================================
import * as THREE from 'three';
import { creaFigura, animaCamminata } from './figure.js';
import { PERSONAGGI } from './data.js';
import { scatola, cilindro, palla, tubo, Fusione, texture, texAlone, ombra } from './forme.js';
import { creaMartello, creaPugno, matRobot } from './colossi.js';

// segni particolari ripresi dai ritratti
const SEGNI = {
  kaito: {}, sofia: {}, rhea: {}, priya: {}, tommaso: {},
  malik: { barba: true }, dmitri: { barba: true }, lena: { occhiali: true },
  marisol: { pilota: false }, victoria: { pilota: false }, okonkwo: { barba: true, pilota: false },
  gus: { baffi: true, visiera: true, pilota: false }, hana: { camice: '#dfe5ea' },
  yusuf: { barba: true, occhiali: true, camice: '#b9c6cb' }, junho: { cuffie: true, pilota: false }, predicatore: { cappuccio: true }
};

const LIMITE = { x: 22, zMin: -20, zMax: 16 };

export class Base {
  // cb: { onParla(id), onPunto(id), visibile(id), info(), statoGioco }
  constructor(renderer, giocatore, cb) {
    this.renderer = renderer; this.cb = cb; this.t = 0;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#16202b');
    this.scene.fog = new THREE.Fog('#1b2733', 22, 105);
    this.camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 300);
    this.costruisciHangar();
    this.npc = {};
    for (const [id, p] of Object.entries(PERSONAGGI)) {
      if (cb.visibile && !cb.visibile(id)) continue;
      const f = creaFigura(p.aspetto, p.colore, SEGNI[id]);
      f.position.set(...p.pos);
      f.rotation.y = Math.atan2(-p.pos[0], -p.pos[2]);
      this.scene.add(f);
      this.npc[id] = f;
    }
    this.gioc = creaFigura(giocatore.aspetto, '#24365a');
    this.gioc.position.set(0, 0, 10);
    this.gioc.rotation.y = Math.PI;
    this.scene.add(this.gioc);
    this.vel = 0;
    this.input = { x: 0, z: 0 };
    this.creaHud();
    this.bindInput();
  }

  costruisciHangar() {
    const s = this.scene;
    s.add(new THREE.HemisphereLight('#a9c6e8', '#4a3a2c', 1.55));
    const sole = new THREE.DirectionalLight('#ffe6c4', 2.5); sole.position.set(12, 26, 22); s.add(sole);
    const freddo = new THREE.DirectionalLight('#58c4ff', 1.3); freddo.position.set(-18, 12, -26); s.add(freddo);
    const opaco = new THREE.MeshLambertMaterial({ vertexColors: true });
    const luce = c => new THREE.MeshBasicMaterial({ color: c });
    const F = new Fusione(), L = new Fusione(), C = new Fusione(); // struttura, luci calde, luci fredde
    const b = (w, h, d, c, x, y, z, rx = 0, ry = 0, rz = 0, sm = 0.08) => F.add(scatola(w, h, d, sm), c, x, y, z, rx, ry, rz);

    // pavimento: lastre di cemento consumate
    const tex = texture('cemento', 512, 512, (g, w) => {
      g.fillStyle = '#444b55'; g.fillRect(0, 0, w, w);
      for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '20,24,30' : '190,200,212'},${Math.random() * 0.07})`; const d = Math.random() * 16; g.fillRect(Math.random() * w, Math.random() * w, d, d * Math.random()); }
      for (let i = 0; i < 14; i++) { const x = Math.random() * w, y = Math.random() * w, r = 20 + Math.random() * 60, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(14,17,22,0.35)'); q.addColorStop(1, 'rgba(14,17,22,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
      for (let k = 0; k < 2; k++) for (let j = 0; j < 2; j++) { g.fillStyle = `rgba(${(k + j) % 2 ? '255,255,255' : '0,0,0'},0.045)`; g.fillRect(k * 256, j * 256, 256, 256); }
      g.strokeStyle = 'rgba(16,19,24,0.8)'; g.lineWidth = 3; for (const q of [0, 256]) { g.beginPath(); g.moveTo(q + 1, 0); g.lineTo(q + 1, w); g.moveTo(0, q + 1); g.lineTo(w, q + 1); g.stroke(); }
      g.fillStyle = 'rgba(16,19,24,0.7)'; for (const x of [14, 242, 270, 498]) for (const y of [14, 242, 270, 498]) { g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); }
    }, { nitida: 4 });
    tex.repeat.set(12, 12);
    const pav = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshLambertMaterial({ map: tex }));
    pav.rotation.x = -Math.PI / 2; s.add(pav);
    // segni dipinti a terra
    const dip = (nome, w, h, lx, lz, x, z, disegna, op = 0.9) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(lx, lz), new THREE.MeshLambertMaterial({ map: texture(nome, w, h, disegna, { ripeti: false, nitida: 4 }), transparent: true, opacity: op, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
      m.rotation.x = -Math.PI / 2; m.position.set(x, 0.012, z); s.add(m); return m;
    };
    const consuma = (g, w, h, n) => { g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < n; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * 0.5})`; g.fillRect(Math.random() * w, Math.random() * h, Math.random() * 14, Math.random() * 4); } g.globalCompositeOperation = 'source-over'; };
    const scritta = (t, x, z, l = 7) => dip('terra-' + t, 512, 96, l, l * 96 / 512, x, z, (g, w, h) => { g.fillStyle = '#e8edf2'; g.font = '800 66px "Segoe UI", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, w / 2, h / 2, w - 20); consuma(g, w, h, 260); }, 0.62);
    const corsia = (g, w, h) => { g.fillStyle = '#e2a62c'; g.fillRect(0, 0, 9, h); g.fillRect(w - 9, 0, 9, h); consuma(g, w, h, 160); };
    dip('corsia', 128, 512, 5, 34, 0, -4, corsia, 0.8);
    dip('piazzola', 512, 512, 30, 30, 0, -33, (g, w) => {
      g.translate(w / 2, w / 2); g.lineWidth = 26; for (let i = 0; i < 48; i++) { g.strokeStyle = i % 2 ? '#e2a62c' : '#14171c'; g.beginPath(); g.arc(0, 0, 232, i * Math.PI / 24, (i + 1) * Math.PI / 24); g.stroke(); }
      g.lineWidth = 5; g.strokeStyle = '#e8edf2'; g.beginPath(); g.arc(0, 0, 200, 0, 7); g.stroke(); g.setTransform(1, 0, 0, 1, 0, 0); consuma(g, w, w, 500);
    });
    scritta('SIMULATORE', 14, 11.6, 6); scritta('SALA COMANDO', -15.4, -8, 6).rotation.z = Math.PI / 2; scritta('MARTELLO 01', 0, -22.4, 10);

    // pareti a pannelli
    const lam = (nome, rx, ry) => { const t = texture('parete' + nome, 256, 256, (g, w) => {
      g.fillStyle = '#3c4856'; g.fillRect(0, 0, w, w);
      for (let x = 0; x < w; x += 16) { g.fillStyle = 'rgba(255,255,255,0.07)'; g.fillRect(x, 0, 5, w); g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(x + 11, 0, 5, w); }
      for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(10,13,18,${Math.random() * 0.22})`; g.fillRect(Math.random() * w, Math.random() * w, 3 + Math.random() * 10, 40 + Math.random() * 90); }
      g.fillStyle = 'rgba(8,11,15,0.85)'; g.fillRect(0, 0, w, 5); g.fillStyle = 'rgba(255,255,255,0.1)'; g.fillRect(0, 5, w, 3);
    }); t.repeat.set(rx, ry); return t; };
    const muro = (w, h, d, x, y, z, t) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ map: t })); m.position.set(x, y, z); s.add(m); };
    muro(62, 34, 1, 0, 17, -46, lam('f', 9, 4));
    for (const x of [-30, 30]) muro(1, 34, 80, x, 17, -8, lam('l', 11, 4));
    for (const x of [-1, 1]) {
      for (let z = -42; z <= 26; z += 11) { // pilastri con luce
        b(1.4, 34, 1.6, '#2c3642', x * 29, 17, z, 0, 0, 0, 0.2); b(1.5, 2.6, 1.7, '#d28f24', x * 29, 1.3, z, 0, 0, 0, 0.2);
        b(0.5, 0.5, 2.2, '#171c23', x * 28.1, 7.6, z); L.add(scatola(0.24, 0.24, 1.9, 0.05), '#fff', x * 27.8, 7.5, z);
      }
      // passerella con ringhiera, tubi e quadri lungo le pareti
      b(3, 0.35, 68, '#39434f', x * 27.6, 9.6, -9); for (const y of [10.4, 11.1]) b(0.09, 0.09, 68, '#d28f24', x * 26.2, y, -9, 0, 0, 0, 0.02);
      for (let z = -42; z <= 24; z += 3) b(0.08, 1.5, 0.08, '#8a95a3', x * 26.2, 10.4, z, 0, 0, 0, 0.02);
      for (const [y, r, c] of [[4.6, 0.26, '#7a4a2a'], [5.3, 0.18, '#5d6a78'], [5.8, 0.12, '#5d6a78']]) F.add(cilindro(r, r, 68, 8), c, x * 29.1, y, -9, Math.PI / 2);
      for (const z of [-25, -3, 19]) { b(0.5, 2.6, 2, '#46525f', x * 28.7, 2, z + 5, 0, 0, 0, 0.1); C.add(scatola(0.1, 0.3, 1.3, 0.03), '#fff', x * 28.4, 2.7, z + 5); }
    }
    // sala vetrata sopra la parete di fondo
    b(34, 5, 2, '#27303b', 0, 28, -45); 
    // capriate e plafoniere
    for (let z = -38; z <= 20; z += 8) { b(60, 0.6, 0.6, '#2d3743', 0, 26, z); b(60, 0.3, 0.3, '#2d3743', 0, 28, z); L.add(scatola(14, 0.2, 0.7, 0.05), '#fff', 0, 25.6, z); }

    // torri di servizio attorno al robot
    for (const x of [-1, 1]) {
      for (const [dx, dz] of [[0, 0], [4, 0], [0, 5], [4, 5]]) b(0.45, 27, 0.45, '#b85a18', x * (13.4 + dx), 13.5, -36 + dz, 0, 0, 0, 0.08);
      for (const y of [5, 10.5, 16, 21.5]) {
        b(5.4, 0.3, 6.2, '#39434f', x * 15.4, y, -33.5); b(5.2, 0.1, 0.1, '#e2a62c', x * 15.4, y + 1.2, -30.4, 0, 0, 0, 0.02);
        b(3.4, 0.24, 1.6, '#4d5966', x * 11.6, y, -33.5); L.add(scatola(1.4, 0.2, 0.2, 0.04), '#fff', x * 15.4, y - 0.3, -30.4);
        F.add(cilindro(0.09, 0.09, 6.6, 6), '#b85a18', x * 15.4, y - 2.7, -30.9, 0, 0, x * 0.72);
      }
      // fari puntati su Martello
      b(0.3, 3, 0.3, '#2c3642', x * 9, 1.5, -24.5); b(1.7, 1, 0.8, '#1c2229', x * 9, 3.2, -24.7, -0.5, -x * 0.5); C.add(scatola(1.4, 0.7, 0.1, 0.03), '#fff', x * 8.85, 3.45, -25.1, -0.5, -x * 0.5);
      // tubi di alimentazione
      F.add(tubo([[x * 13.5, 16, -35, 0.28], [x * 11, 12.5, -35, 0.28], [x * 6, 11.5, -34.5, 0.28], [x * 3, 13, -34.5, 0.28]], { lati: 7, passi: 14 }), '#171b21');
    }
    const M = creaMartello(); M.gruppo.position.set(0, 0, -33); M.gruppo.scale.setScalar(0.84); s.add(M.gruppo); this.reattore = M.reattore;
    const ga = (c, d, op, x, y, z) => { const q = new THREE.Sprite(new THREE.SpriteMaterial({ map: texAlone(), color: c, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); q.scale.setScalar(d); q.position.set(x, y, z); s.add(q); return q; };
    this.aloneReattore = ga('#ff8a2a', 9, 0.55, 0, 14.8, -29.3); ga('#7fe3ff', 3.6, 0.4, 0, 19.3, -31);
    ga('#2f7fb0', 60, 0.42, 0, 14, -44); // luce fredda dietro il robot
    // pozze di luce sul pavimento
    const pozza = (x, z, r, c, op) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: texAlone(), color: c, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.015, z); s.add(m); };
    for (const z of [-30, -14, 2]) pozza(0, z, 15, '#ffdca8', 0.2);
    for (const x of [-1, 1]) for (const z of [-31, -9, 13]) pozza(x * 25, z, 8, '#ffb86a', 0.3);
    pozza(14, 8, 6, '#29d4ff', 0.4); pozza(-19, -8, 5, '#29a4ff', 0.3);

    // capsula del simulatore: si vede il sedile dentro il vetro
    const caps = new THREE.Group(), S = new Fusione(), SL = new Fusione(), sb = (w, h, d, c, ...q) => S.add(scatola(w, h, d, 0.06), c, ...q);
    S.add(cilindro(1.95, 2.15, 0.45, 28), '#2f3945', 0, 0.22, 0); S.add(cilindro(1.8, 1.8, 0.14, 28), '#d2691e', 0, 0.5, 0);
    S.add(cilindro(1.35, 1.8, 0.55, 28), '#2f3945', 0, 3.75, 0); S.add(cilindro(0.7, 0.9, 0.4, 20), '#171c23', 0, 4.15, 0);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; sb(0.2, 3.2, 0.26, '#8a95a3', Math.cos(a) * 1.72, 2.05, Math.sin(a) * 1.72, 0, -a); }
    sb(1, 0.22, 1, '#1b2027', 0, 1.15, 0); sb(1, 1.5, 0.24, '#1b2027', 0, 1.95, -0.5, -0.16); sb(0.55, 0.34, 0.2, '#d2691e', 0, 2.78, -0.62, -0.16); S.add(cilindro(0.28, 0.42, 0.6, 12), '#5d6a78', 0, 0.8, 0);
    for (const x of [-1, 1]) { sb(0.16, 0.14, 0.9, '#5d6a78', x * 0.62, 1.5, 0.1); S.add(cilindro(0.04, 0.05, 0.4, 8), '#14171c', x * 0.62, 1.75, 0.5, 0.2); S.add(palla(0.08), '#ff7a2a', x * 0.62, 1.97, 0.54); }
    SL.add(new THREE.TorusGeometry(1.74, 0.045, 6, 32), '#fff', 0, 3.42, 0, Math.PI / 2); SL.add(new THREE.TorusGeometry(1.74, 0.045, 6, 32), '#fff', 0, 0.62, 0, Math.PI / 2); SL.add(scatola(0.9, 0.5, 0.05, 0.02), '#fff', 0, 2.2, 1.15, -0.4);
    const vetro = new THREE.Mesh(new THREE.CylinderGeometry(1.72, 1.72, 2.8, 28, 1, true), new THREE.MeshPhongMaterial({ color: '#4fc4e6', transparent: true, opacity: 0.2, shininess: 90, specular: '#ffffff', depthWrite: false })); vetro.position.y = 2.02;
    caps.add(S.mesh(opaco), SL.mesh(luce('#5fe0ff')), vetro);
    this.anello = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.07, 8, 40), luce('#29d4ff'));
    this.anello.rotation.x = Math.PI / 2; this.anello.position.y = 0.2; caps.add(this.anello, ombra(3));
    caps.position.set(14, 0, 8);
    s.add(caps); this.capsula = caps;

    // tappeto della sala sparring
    const tap = new THREE.Group(), TP = new Fusione();
    TP.add(scatola(5.3, 0.12, 5.3, 0.05), '#d28f24', 0, 0.05, 0);
    const tappeto = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), new THREE.MeshLambertMaterial({ map: texture('tappeto', 512, 512, (g, w) => {
      g.fillStyle = '#7c2622'; g.fillRect(0, 0, w, w); g.strokeStyle = 'rgba(30,8,8,0.5)'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, w); g.moveTo(0, i * 128); g.lineTo(w, i * 128); g.stroke(); }
      g.strokeStyle = '#f0e6d8'; g.lineWidth = 9; g.beginPath(); g.arc(256, 256, 186, 0, 7); g.stroke(); g.lineWidth = 5; g.beginPath(); g.arc(256, 256, 70, 0, 7); g.stroke(); g.fillStyle = '#f0e6d8'; g.fillRect(150, 215, 9, 82); g.fillRect(353, 215, 9, 82);
      for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(20,6,6,${Math.random() * 0.12})`; g.fillRect(Math.random() * w, Math.random() * w, Math.random() * 30, 3); }
    }, { ripeti: false, nitida: 4 }) }));
    tappeto.rotation.x = -Math.PI / 2; tappeto.position.y = 0.125; tap.add(tappeto);
    [[-2.5, -2.5], [2.5, -2.5], [-2.5, 2.5], [2.5, 2.5]].forEach(([x, z], i) => { TP.add(cilindro(0.2, 0.26, 0.16, 12), '#1b2027', x, 0.16, z); TP.add(cilindro(0.07, 0.07, 1.3, 8), '#aab4c0', x, 0.8, z); TP.add(cilindro(0.15, 0.15, 0.85, 12), i % 3 ? '#1f5f9c' : '#b0302a', x, 0.85, z); TP.add(palla(0.11), '#aab4c0', x, 1.47, z); });
    tap.add(TP.mesh(opaco)); tap.position.set(7, 0, 12); s.add(tap);

    // console della sala comando: banco, tre schermi, poltrona
    const cons = new THREE.Group(), K = new Fusione(), kb = (w, h, d, c, ...q) => K.add(scatola(w, h, d, 0.06), c, ...q);
    kb(3.8, 0.9, 1.1, '#2c3642', 0, 0.45, 0); kb(3.9, 0.12, 1.4, '#4d5966', 0, 0.98, 0.05, 0.14); kb(3.7, 0.08, 0.1, '#d2691e', 0, 0.8, 0.6);
    for (const [x, y, w, h, ry] of [[0, 2.3, 2.5, 1.55, 0], [-2.05, 2.15, 1.5, 1.2, 0.5], [2.05, 2.15, 1.5, 1.2, -0.5]]) kb(w, h, 0.12, '#171c23', x, y, -0.55 + Math.abs(ry) * 0.55, 0, ry);
    kb(0.2, 1.6, 0.2, '#171c23', 0, 1.5, -0.72);
    for (let i = 0; i < 9; i++) kb(0.24, 0.05, 0.16, ['#5fe0ff', '#ff8a3c', '#4ade80'][i % 3], -1.5 + i * 0.37, 1.06, 0.3, 0.14);
    cons.add(K.mesh(opaco), ombra(2.6, 1.4));
    this.schermoMat = new THREE.MeshBasicMaterial({ map: texture('radar', 512, 256, (g, w, h) => {
      g.fillStyle = '#0b3040'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,0.16)'; g.lineWidth = 2; for (let i = 0; i <= 16; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, h); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke(); }
      g.fillStyle = 'rgba(255,255,255,0.5)'; for (const pt of [[[0, 0], [120, 0], [96, 60], [120, 110], [70, 160], [84, 256], [0, 256]], [[512, 0], [400, 0], [420, 70], [380, 130], [430, 180], [410, 256], [512, 256]]]) { g.beginPath(); pt.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.fill(); }
      g.strokeStyle = '#fff'; g.lineWidth = 3; for (const r of [24, 48, 74]) { g.beginPath(); g.arc(250, 134, r, 0, 7); g.stroke(); } g.lineWidth = 6; g.beginPath(); g.moveTo(232, 60); g.lineTo(256, 110); g.lineTo(240, 150); g.lineTo(262, 214); g.stroke();
    }, { ripeti: false }) });
    for (const [x, y, w, h, ry] of [[0, 2.3, 2.36, 1.4, 0], [-2.05, 2.15, 1.38, 1.06, 0.5], [2.05, 2.15, 1.38, 1.06, -0.5]]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), this.schermoMat); q.position.set(x + Math.sin(ry) * 0.075, y, -0.55 + Math.abs(ry) * 0.55 + Math.cos(ry) * 0.075); q.rotation.y = ry; cons.add(q); }
    cons.position.set(-20, 0, -8); cons.rotation.y = Math.PI / 2; s.add(cons);

    // brande del dormitorio
    const dorm = new THREE.Group(), Dm = new Fusione(), db = (w, h, d, c, ...q) => Dm.add(scatola(w, h, d, 0.07), c, ...q);
    for (let i = 0; i < 3; i++) {
      const x = i * 1.5;
      for (const a of [-1, 1]) for (const z of [-1.08, 1.08]) Dm.add(cilindro(0.045, 0.045, z < 0 ? 1 : 0.7, 7), '#8a95a3', x + a * 0.5, z < 0 ? 0.5 : 0.35, z);
      db(1.06, 0.1, 2.2, '#5d6a78', x, 0.3, 0); db(1, 0.2, 2.1, '#d5d9de', x, 0.44, 0); db(1.05, 0.13, 1.4, '#2f4a78', x, 0.52, 0.36); db(1.06, 0.14, 0.18, '#d2691e', x, 0.525, -0.26); db(0.72, 0.17, 0.42, '#f1efe8', x, 0.61, -0.78, 0.12);
      Dm.add(cilindro(0.03, 0.03, 1, 6), '#8a95a3', x, 0.92, -1.08, 0, 0, Math.PI / 2);
      const o = ombra(0.95, 1.6); o.position.x = x; dorm.add(o);
    }
    dorm.add(Dm.mesh(opaco)); dorm.position.set(-5, 0, 14.5); s.add(dorm);
    this.punti = [
      { id: '_sim', obj: caps, nome: 'Simulatore', azione: 'Entra nel simulatore', r: 3.6, blocco: 2.2, h: 4.2 },
      { id: '_sparring', obj: tap, nome: 'Sala sparring', azione: 'Allenati in sala sparring', r: 3.4, blocco: 0, h: 2 },
      { id: '_comando', obj: cons, nome: 'Sala comando', azione: 'Sala comando', r: 3, blocco: 1.8, h: 3.4 },
      { id: '_dormitorio', obj: dorm, nome: 'Dormitorio', azione: 'Vai a dormire', r: 3, blocco: 1.4, h: 1.6, off: [1.5, 0] }
    ];
    // casse di rifornimento
    [[-20, 4], [-21, 7], [-19, 10], [19, -6], [21, -4]].forEach(([x, z], i) => {
      const c = i % 2 ? '#5b6b4c' : '#4a6076', ry = [0.1, -0.2, 0.3, 0.05, -0.15][i];
      b(2.2, 2.1, 2.2, c, x, 1.08, z, 0, ry, 0, 0.14); b(2.3, 0.2, 2.3, '#2c3642', x, 0.3, z, 0, ry); b(2.3, 0.2, 2.3, '#2c3642', x, 1.9, z, 0, ry); b(0.5, 2.16, 2.28, '#d28f24', x, 1.09, z, 0, ry, 0, 0.05);
      const o = ombra(1.9); o.position.set(x, 0.02, z); s.add(o);
    });
    // officina di Gus: un pugno di Martello sul banco. Laboratorio di Hana: vasche con i campioni
    b(3.2, 0.3, 7, '#5d6a78', -25.6, 1.4, -15); for (const z of [-18, -12]) b(2.8, 1.4, 0.4, '#2c3642', -25.6, 0.7, z); b(1.2, 1.5, 1.6, '#b0302a', -25.6, 0.75, -9.6, 0, 0.2);
    const pu = creaPugno(1, matRobot(), luce('#5fe0ff')); pu.scale.setScalar(1.5); pu.position.set(-25.6, 2.4, -16); pu.rotation.y = 2.8; s.add(pu);
    const verde = luce('#7dffb0');
    for (const [i, z] of [-18, -14.6, -11.2].entries()) {
      F.add(cilindro(1.15, 1.3, 0.6, 18), '#2c3642', 25.4, 0.3, z); F.add(cilindro(1.2, 1.15, 0.5, 18), '#2c3642', 25.4, 3.95, z);
      const v = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 3.2, 20, 1, true), new THREE.MeshPhongMaterial({ color: '#3fe08a', emissive: '#0f6a3a', transparent: true, opacity: 0.38, shininess: 80, depthWrite: false })); v.position.set(25.4, 2.15, z); s.add(v);
      F.add(tubo([[25.4, 1, z, 0.1], [25.3, 1.6, z + 0.2, 0.3], [25.5, 2.4, z - 0.1, 0.42], [25.3, 3, z + 0.1, 0.12]], { lati: 9, passi: 10 }), '#24473c'); const k = new THREE.Mesh(palla(0.09), verde); k.position.set(25.02, 2.45 - i * 0.1, z + 0.12); s.add(k);
      pozza(25.4, z, 3.4, '#4dffa0', 0.3);
    }
    s.add(F.mesh(opaco), L.mesh(luce('#ffe2b4')), C.mesh(luce('#aee6ff')));
  }

  creaHud() {
    const h = document.createElement('div'); h.id = 'hud-base';
    h.innerHTML = `
      <div class="base-info" id="base-info"></div>
      <div id="etichette"></div>
      <button id="btn-interagisci" class="btn-interagisci"></button>
      <button id="btn-ricordi" class="btn-ricordi">Ricordi del Drift</button>
      <div id="joy" class="joy"><div id="joy-pomello"></div></div>`;
    document.body.appendChild(h); this.hud = h;
    this.etichette = {};
    const box = h.querySelector('#etichette');
    for (const [id, p] of Object.entries(PERSONAGGI)) {
      const e = document.createElement('div'); e.className = 'etichetta'; e.textContent = p.nome.split(' ')[0];
      box.appendChild(e); this.etichette[id] = e;
    }
    for (const p of this.punti) {
      const e = document.createElement('div'); e.className = 'etichetta sim'; e.textContent = p.nome;
      box.appendChild(e); this.etichette[p.id] = e;
    }
    this.aggiornaInfo();
    this.btnInt = h.querySelector('#btn-interagisci');
    this.btnInt.addEventListener('click', () => this.interagisci());
    h.querySelector('#btn-ricordi').addEventListener('click', () => { if (!this.pausa && this.cb.onRicordi) this.cb.onRicordi(); });
  }

  bindInput() {
    this.tasti = {};
    this._kd = e => { this.tasti[e.key.toLowerCase()] = true; if (e.key.toLowerCase() === 'e' || e.key === 'Enter') this.interagisci(); };
    this._ku = e => { this.tasti[e.key.toLowerCase()] = false; };
    addEventListener('keydown', this._kd); addEventListener('keyup', this._ku);
    // joystick virtuale
    const joy = this.hud.querySelector('#joy'), pom = this.hud.querySelector('#joy-pomello');
    let attivo = null;
    const muovi = e => {
      const r = joy.getBoundingClientRect();
      let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      const m = Math.hypot(dx, dy), max = r.width / 2;
      if (m > max) { dx *= max / m; dy *= max / m; }
      pom.style.transform = `translate(${dx}px, ${dy}px)`;
      this.input.x = dx / max; this.input.z = dy / max;
    };
    joy.addEventListener('pointerdown', e => { attivo = e.pointerId; joy.setPointerCapture(e.pointerId); muovi(e); });
    joy.addEventListener('pointermove', e => { if (attivo === e.pointerId) muovi(e); });
    const stop = () => { attivo = null; pom.style.transform = ''; this.input.x = this.input.z = 0; };
    joy.addEventListener('pointerup', stop); joy.addEventListener('pointercancel', stop);
  }

  interagisci() {
    if (this.pausa || !this.vicino) return;
    if (this.vicino.startsWith('_')) this.cb.onPunto(this.vicino);
    else this.cb.onParla(this.vicino);
  }

  update(dt) {
    this.t += dt;
    this.anello.position.y = 0.45 + (Math.sin(this.t * 1.4) * 0.5 + 0.5) * 3;
    this.reattore.emissiveIntensity = 1.6 + Math.sin(this.t * 2) * 0.5; this.aloneReattore.material.opacity = 0.45 + Math.sin(this.t * 2) * 0.12;
    const g0 = this.cb.statoGioco(); if (this.schermoMat) this.schermoMat.color.set(g0.allarme && Math.sin(this.t * 6) > 0 ? '#ff4a3a' : '#7fdcff');
    let x = this.input.x, z = this.input.z;
    if (!this.pausa) {
      const k = this.tasti;
      if (k['a'] || k['arrowleft']) x = -1;
      if (k['d'] || k['arrowright']) x = 1;
      if (k['w'] || k['arrowup']) z = -1;
      if (k['s'] || k['arrowdown']) z = 1;
    } else { x = z = 0; }
    const m = Math.hypot(x, z);
    const g = this.gioc;
    if (m > 0.1) {
      const v = 6.5 * Math.min(1, m);
      const nx = g.position.x + (x / Math.max(1, m)) * v * dt;
      const nz = g.position.z + (z / Math.max(1, m)) * v * dt;
      if (this.libero(nx, nz)) { g.position.x = nx; g.position.z = nz; }
      g.rotation.y = Math.atan2(x, z);
      this.vel = Math.min(1, m);
    } else this.vel = Math.max(0, this.vel - dt * 5);
    animaCamminata(g, this.t, this.vel);
    for (const [id, f] of Object.entries(this.npc)) {
      f.position.y = 0;
      const resp = Math.sin(this.t * 1.5 + f.position.x); // respiro: braccia e busto appena mossi
      f.children[0].scale.y = 1 + resp * 0.004;
      for (const n of f.children) if (n.name.startsWith('braccio')) n.rotation.x = -0.06 + resp * 0.035;
      // si girano verso il giocatore se vicino
      const d = f.position.distanceTo(g.position);
      if (d < 5) { const ang = Math.atan2(g.position.x - f.position.x, g.position.z - f.position.z); let dA = ang - f.rotation.y; dA = Math.atan2(Math.sin(dA), Math.cos(dA)); f.rotation.y += dA * Math.min(1, dt * 4); }
    }
    // camera
    const tgt = new THREE.Vector3(g.position.x, 6.4, g.position.z + 10.2);
    this.camera.position.lerp(tgt, Math.min(1, dt * 5));
    this.camera.lookAt(g.position.x, 3.3, g.position.z - 3);
    this.aggiornaVicino();
    this.aggiornaEtichette();
  }

  libero(x, z) {
    if (Math.abs(x) > LIMITE.x || z < LIMITE.zMin || z > LIMITE.zMax) return false;
    for (const f of Object.values(this.npc)) if (Math.hypot(f.position.x - x, f.position.z - z) < 0.9) return false;
    for (const p of this.punti) if (p.blocco && Math.hypot(this.posPunto(p).x - x, this.posPunto(p).z - z) < p.blocco) return false;
    return true;
  }

  aggiornaVicino() {
    const g = this.gioc.position; let best = null, bd = 2.6;
    for (const [id, f] of Object.entries(this.npc)) { const d = f.position.distanceTo(g); if (d < bd) { bd = d; best = id; } }
    for (const p of this.punti) if (Math.hypot(this.posPunto(p).x - g.x, this.posPunto(p).z - g.z) < p.r) best = p.id;
    this.vicino = best;
    if (best && !this.pausa) {
      this.btnInt.textContent = best.startsWith('_') ? `${this.punti.find(p => p.id === best).azione}  (E)` : `Parla con ${PERSONAGGI[best].nome.split(' ')[0]}  (E)`;
      this.btnInt.classList.add('vis');
    } else this.btnInt.classList.remove('vis');
  }

  aggiornaEtichette() {
    const v = new THREE.Vector3();
    const metti = (el, pos, h) => {
      v.set(pos.x, h, pos.z).project(this.camera);
      const vis = v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1 && !this.pausa;
      el.style.display = vis ? 'block' : 'none';
      if (!vis) return;
      const d = this.camera.position.distanceTo(pos); // chi è lontano ha un'etichetta più discreta
      el.style.opacity = d < 18 ? 1 : Math.max(0.35, 1 - (d - 18) / 22); el.style.zIndex = Math.round(200 - d);
      el.style.transform = `translate(-50%,-100%) translate(${(v.x + 1) / 2 * innerWidth}px, ${(1 - v.y) / 2 * innerHeight}px)`;
    };
    for (const [id, f] of Object.entries(this.npc)) metti(this.etichette[id], f.position, f.userData.altezza + 0.45);
    for (const p of this.punti) metti(this.etichette[p.id], this.posPunto(p), p.id === '_sim' ? 4.8 : p.h);
  }

  posPunto(p) {
    const v = p.obj.position.clone();
    if (p.off) { v.x += p.off[0]; v.z += p.off[1]; }
    return v;
  }

  aggiornaInfo() { const e = this.hud && this.hud.querySelector('#base-info'); if (e) e.innerHTML = this.cb.info(); }

  resize() { this.camera.aspect = innerWidth / innerHeight; this.camera.updateProjectionMatrix(); }
  dispose() { removeEventListener('keydown', this._kd); removeEventListener('keyup', this._ku); this.hud.remove(); this.scene.traverse(o => { if (o.geometry && !o.userData.condivisa) o.geometry.dispose(); }); }
  render() { this.renderer.render(this.scene, this.camera); }
}
