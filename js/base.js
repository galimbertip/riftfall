// ============================================================
//  RIFTFALL — la base (accademia): hangar in 3D, terza persona
// ============================================================
import * as THREE from 'three';
import { creaFigura, animaCamminata } from './figure.js';
import { PERSONAGGI } from './data.js';

const LIMITE = { x: 22, zMin: -20, zMax: 16 };

export class Base {
  // cb: { onParla(id), onPunto(id), visibile(id), info(), statoGioco }
  constructor(renderer, giocatore, cb) {
    this.renderer = renderer; this.cb = cb; this.t = 0;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#0b0f16');
    this.scene.fog = new THREE.Fog('#0b0f16', 30, 90);
    this.camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 300);
    this.costruisciHangar();
    this.npc = {};
    for (const [id, p] of Object.entries(PERSONAGGI)) {
      if (cb.visibile && !cb.visibile(id)) continue;
      const f = creaFigura(p.aspetto, p.colore);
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
    s.add(new THREE.HemisphereLight('#9fc0e8', '#3a2c20', 2.0));
    const sole = new THREE.DirectionalLight('#ffe2b8', 2.4); sole.position.set(10, 30, 15); s.add(sole);
    // pavimento con griglia
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#2a2e35'; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = '#3a404a'; g.lineWidth = 3; g.strokeRect(0, 0, 256, 256);
    g.fillStyle = '#d9a12b'; g.fillRect(0, 120, 256, 6);
    const tex = new THREE.CanvasTexture(c); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(12, 12);
    tex.colorSpace = THREE.SRGBColorSpace;
    const pav = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }));
    pav.rotation.x = -Math.PI / 2; s.add(pav);
    // pareti
    const muro = new THREE.MeshStandardMaterial({ color: '#1b2029', roughness: 0.9 });
    const m1 = new THREE.Mesh(new THREE.BoxGeometry(70, 30, 1), muro); m1.position.set(0, 15, -42); s.add(m1);
    for (const x of [-30, 30]) { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 30, 90), muro); m.position.set(x, 15, -5); s.add(m); }
    // travi e strisce di luce
    const luceMat = new THREE.MeshBasicMaterial({ color: '#ffe7c2' });
    for (let z = -38; z <= 20; z += 8) {
      const t = new THREE.Mesh(new THREE.BoxGeometry(60, 0.6, 0.6), new THREE.MeshStandardMaterial({ color: '#2d333d' }));
      t.position.set(0, 26, z); s.add(t);
      const l = new THREE.Mesh(new THREE.BoxGeometry(14, 0.15, 0.6), luceMat); l.position.set(0, 25.6, z); s.add(l);
    }
    // il robot nell'alloggiamento: Martello
    const robot = new THREE.Group();
    const acc = new THREE.MeshStandardMaterial({ color: '#59616d', metalness: 0.75, roughness: 0.35 });
    const ara = new THREE.MeshStandardMaterial({ color: '#c2621c', metalness: 0.5, roughness: 0.4 });
    const reattore = new THREE.MeshStandardMaterial({ color: '#ffb066', emissive: '#ff7a1a', emissiveIntensity: 2 });
    const box = (w, h, d, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); robot.add(b); return b; };
    box(3, 9, 3, acc, -3, 4.5, 0); box(3, 9, 3, acc, 3, 4.5, 0);   // gambe
    box(9, 3, 5, acc, 0, 10, 0);                                     // bacino
    box(12, 9, 6, acc, 0, 16, 0);                                    // busto
    box(12.2, 1, 6.2, ara, 0, 19.5, 0);
    const r = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.6, 20), reattore); r.rotation.x = Math.PI / 2; r.position.set(0, 16, 3.1); robot.add(r);
    this.reattore = reattore;
    box(3, 11, 3, acc, -8, 15, 0); box(3, 11, 3, acc, 8, 15, 0);    // braccia
    box(3.4, 3, 3.4, ara, -8, 9, 0); box(3.4, 3, 3.4, ara, 8, 9, 0); // pugni
    box(4, 3, 4, acc, 0, 22, 0);                                     // testa
    box(3, 0.8, 0.3, new THREE.MeshBasicMaterial({ color: '#7fe3ff' }), 0, 22.4, 2.05);
    robot.position.set(0, 0, -33);
    s.add(robot);
    // impalcature
    for (const x of [-11, 11]) { const p = new THREE.Mesh(new THREE.BoxGeometry(1, 24, 1), ara); p.position.set(x, 12, -33); s.add(p); }
    // capsula del simulatore
    const caps = new THREE.Group();
    const vetro = new THREE.MeshStandardMaterial({ color: '#1e3a4a', metalness: 0.4, roughness: 0.2, transparent: true, opacity: 0.75 });
    const corpo = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.8, 3.4, 24), vetro); corpo.position.y = 1.7; caps.add(corpo);
    this.anello = new THREE.Mesh(new THREE.TorusGeometry(2, 0.12, 8, 32), new THREE.MeshBasicMaterial({ color: '#29d4ff' }));
    this.anello.rotation.x = Math.PI / 2; this.anello.position.y = 0.2; caps.add(this.anello);
    caps.position.set(14, 0, 8);
    s.add(caps); this.capsula = caps;
    // tappeto della sala sparring
    const tap = new THREE.Group();
    const tappeto = new THREE.Mesh(new THREE.BoxGeometry(5, 0.1, 5), new THREE.MeshStandardMaterial({ color: '#5a1f1f', roughness: 0.95 }));
    tappeto.position.y = 0.05; tap.add(tappeto);
    const bordo = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.08, 5.2), new THREE.MeshStandardMaterial({ color: '#d9a12b' }));
    bordo.position.y = 0.02; tap.add(bordo);
    for (const [x, z] of [[-2.4, -2.4], [2.4, -2.4], [-2.4, 2.4], [2.4, 2.4]]) {
      const palo = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.4, 8), new THREE.MeshStandardMaterial({ color: '#aaa', metalness: 0.8 }));
      palo.position.set(x, 0.7, z); tap.add(palo);
    }
    tap.position.set(7, 0, 12); s.add(tap);
    // console della sala comando
    const cons = new THREE.Group();
    const banco = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.1, 1.4), new THREE.MeshStandardMaterial({ color: '#1f252e', metalness: 0.6, roughness: 0.4 }));
    banco.position.y = 0.55; cons.add(banco);
    const schermo = new THREE.Mesh(new THREE.BoxGeometry(3, 1.6, 0.1), new THREE.MeshBasicMaterial({ color: '#0f5a73' }));
    schermo.position.set(0, 1.9, -0.5); cons.add(schermo);
    this.schermoMat = schermo.material;
    cons.position.set(-20, 0, -8); cons.rotation.y = Math.PI / 2; s.add(cons);
    // brande del dormitorio
    const dorm = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      const br = new THREE.Mesh(new THREE.BoxGeometry(1, 0.5, 2.2), new THREE.MeshStandardMaterial({ color: '#3a4250' }));
      br.position.set(i * 1.5, 0.25, 0); dorm.add(br);
      const cus = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.15, 0.5), new THREE.MeshStandardMaterial({ color: '#c9c3b5' }));
      cus.position.set(i * 1.5, 0.55, -0.75); dorm.add(cus);
    }
    dorm.position.set(-5, 0, 14.5); s.add(dorm);
    this.punti = [
      { id: '_sim', obj: caps, nome: 'Simulatore', azione: 'Entra nel simulatore', r: 3.6, blocco: 2.2, h: 4.2 },
      { id: '_sparring', obj: tap, nome: 'Sala sparring', azione: 'Allenati in sala sparring', r: 3.4, blocco: 0, h: 2 },
      { id: '_comando', obj: cons, nome: 'Sala comando', azione: 'Sala comando', r: 3, blocco: 1.8, h: 3.4 },
      { id: '_dormitorio', obj: dorm, nome: 'Dormitorio', azione: 'Vai a dormire', r: 3, blocco: 1.4, h: 1.6, off: [1.5, 0] }
    ];
    // casse e banchi
    const cassa = new THREE.MeshStandardMaterial({ color: '#3b4a3a', roughness: 0.8 });
    for (const [x, z] of [[-20, 4], [-21, 7], [-19, 10], [19, -6], [21, -4]]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.2, 2.2), cassa); b.position.set(x, 1.1, z); s.add(b);
    }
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
    this.anello.rotation.z += dt;
    this.anello.position.y = 0.2 + Math.sin(this.t * 2) * 0.15;
    this.reattore.emissiveIntensity = 1.6 + Math.sin(this.t * 2) * 0.5;
    const g0 = this.cb.statoGioco(); if (this.schermoMat) this.schermoMat.color.set(g0.allarme && Math.sin(this.t * 6) > 0 ? '#a31515' : '#0f5a73');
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
      f.position.y = Math.abs(Math.sin(this.t * 1.5 + f.position.x)) * 0.02;
      // si girano verso il giocatore se vicino
      const d = f.position.distanceTo(g.position);
      if (d < 5) { const ang = Math.atan2(g.position.x - f.position.x, g.position.z - f.position.z); let dA = ang - f.rotation.y; dA = Math.atan2(Math.sin(dA), Math.cos(dA)); f.rotation.y += dA * Math.min(1, dt * 4); }
    }
    // camera
    const tgt = new THREE.Vector3(g.position.x, 7.5, g.position.z + 10);
    this.camera.position.lerp(tgt, Math.min(1, dt * 5));
    this.camera.lookAt(g.position.x, 1.4, g.position.z - 2);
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
      el.style.display = vis ? '' : 'none';
      el.style.transform = `translate(-50%,-100%) translate(${(v.x + 1) / 2 * innerWidth}px, ${(1 - v.y) / 2 * innerHeight}px)`;
    };
    for (const [id, f] of Object.entries(this.npc)) metti(this.etichette[id], f.position, f.userData.altezza + 0.45);
    for (const p of this.punti) metti(this.etichette[p.id], this.posPunto(p), p.h);
  }

  posPunto(p) {
    const v = p.obj.position.clone();
    if (p.off) { v.x += p.off[0]; v.z += p.off[1]; }
    return v;
  }

  aggiornaInfo() { const e = this.hud && this.hud.querySelector('#base-info'); if (e) e.innerHTML = this.cb.info(); }

  resize() { this.camera.aspect = innerWidth / innerHeight; this.camera.updateProjectionMatrix(); }
  dispose() { removeEventListener('keydown', this._kd); removeEventListener('keyup', this._ku); this.hud.remove(); }
  render() { this.renderer.render(this.scene, this.camera); }
}
