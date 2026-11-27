// ============================================================
//  RIFTFALL — combattimento in cabina (prima persona)
// ============================================================
import * as THREE from 'three';
import { Audio } from './audio.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rand = (a, b) => a + Math.random() * (b - a);

// Attacchi del kaiju: da dove arriva e come ci si difende
const ATTACCHI = {
  sx:    { nome: 'Artiglio da sinistra', icona: '⟸', danno: 14, schiva: ['dx'],        para: true,  carica: 0.95 },
  dx:    { nome: 'Artiglio da destra',   icona: '⟹', danno: 14, schiva: ['sx'],        para: true,  carica: 0.95 },
  morso: { nome: 'Morso',                icona: '▼', danno: 20, schiva: [],            para: true,  carica: 1.15 },
  coda:  { nome: 'Colpo di coda',        icona: '≋', danno: 16, schiva: ['sx', 'dx'],  para: false, carica: 1.05 },
  acido: { nome: 'Sputo acido',          icona: '☣', danno: 18, schiva: ['sx', 'dx'],  para: false, carica: 1.0 }
};

export class Combattimento {
  // opzioni: { demo, copilota: {id,nome,connessione,simpatia}, simulazione, onFine(risultato) }
  constructor(renderer, opzioni = {}) {
    this.renderer = renderer;
    this.o = opzioni;
    this.cat = opzioni.categoria || 1;
    this.pot = Object.assign({ pugni: 0, corazza: 0, reattore: 0 }, opzioni.potenziamenti || {});
    this.tough = 1 + 0.4 * (this.cat - 1);                                   // il kaiju incassa di più
    this.forza = (1 + 0.25 * (this.cat - 1)) * (1 - 0.12 * this.pot.corazza); // e colpisce più forte
    this.rapid = Math.max(0.7, 1 - 0.1 * (this.cat - 1));                                 // e più spesso
    this.demo = !!opzioni.demo;
    this.t = 0;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(innerWidth < innerHeight ? 92 : 68, innerWidth / innerHeight, 0.1, 900);
    this.camBase = new THREE.Vector3(0, 10, 6);
    this.camera.position.copy(this.camBase);
    this.camera.lookAt(0, 9, -20);
    this.scene.add(this.camera);
    this.costruisciMondo();
    this.costruisciKaiju();
    if (!this.demo) {
      this.costruisciBracci();
      this.stato = {
        hp: opzioni.hp ?? 100, kaijuHp: 100, equilibrio: 0, sincronia: 0, sincroniaMax: 0,
        citta: 0, artigli: { sx: 30, dx: 30 }, stordito: 0,
        attacco: null, prossimo: 2.2, schiva: null, schivaT: 0, para: false,
        cd: { sx: 0, dx: 0 }, ultimoPugno: null, ultimoT: -9, contro: 0,
        sganciato: 0, sganciatoVolte: 0, plasmaUsati: 0, finito: false, tempo: 0,
        colpiSubiti: 0, schivatePerfette: 0
      };
      const c = this.o.copilota;
      this.conn = clamp(c.connessione, 5, 100);
      this.stato.sincronia = this.conn * 0.35;
      this.creaHud();
      Audio.pioggia(true); Audio.musica(true);
      this.bindInput();
    } else {
      this.posDemo();
    }
  }

  // ---------- MONDO ----------
  costruisciMondo() {
    const s = this.scene;
    s.background = new THREE.Color('#05080f');
    s.fog = new THREE.FogExp2('#0a1220', 0.012);
    s.add(new THREE.HemisphereLight('#6d8fc4', '#10141c', 1.6));
    const luna = new THREE.DirectionalLight('#b8d4ff', 2.6);
    luna.position.set(-30, 60, 40); s.add(luna);
    this.luceArancio = new THREE.PointLight('#ff8a3c', 0, 160, 1);
    const riempi = new THREE.PointLight('#5fd0ff', 60, 90, 1); riempi.position.set(0, 22, -8); s.add(riempi);
    this.luceArancio.position.set(0, 12, -5); s.add(this.luceArancio);

    // oceano
    const geo = new THREE.PlaneGeometry(420, 420, 90, 90);
    geo.rotateX(-Math.PI / 2);
    this.oceano = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#0b2236', roughness: 0.35, metalness: 0.6, flatShading: true }));
    this.oceanoBase = geo.attributes.position.array.slice();
    s.add(this.oceano);

    // città ai lati della baia
    this.palazzi = [];
    const texFinestre = creaTexFinestre();
    if (this.o.finale) this.costruisciFaglia();
    for (let i = 0; i < (this.o.finale ? 0 : 46); i++) {
      const lato = i % 2 ? 1 : -1;
      const w = rand(5, 11), h = rand(14, 55), d = rand(5, 11);
      const m = new THREE.MeshStandardMaterial({ color: '#1a2130', map: texFinestre, emissive: '#ffffff', emissiveMap: texFinestre, emissiveIntensity: 0.55, roughness: 0.8 });
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
      const x = lato * rand(26, 70), z = rand(-120, 10);
      b.geometry.translate(0, h / 2, 0);
      b.position.set(x, -1, z);
      b.userData = { h, crollo: 0, distrutto: false };
      s.add(b); this.palazzi.push(b);
    }
    // skyline lontano
    for (let i = 0; i < 40; i++) {
      const h = rand(20, 80);
      const b = new THREE.Mesh(new THREE.BoxGeometry(rand(6, 14), h, 8), new THREE.MeshBasicMaterial({ color: '#0d1422' }));
      b.position.set(rand(-200, 200), h / 2 - 2, rand(-260, -200)); s.add(b);
    }

    // pioggia
    const N = 2200, pos = new Float32Array(N * 6);
    for (let i = 0; i < N; i++) {
      const x = rand(-60, 60), y = rand(0, 60), z = rand(-80, 20);
      pos.set([x, y, z, x + 0.15, y + 1.6, z], i * 6);
    }
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.pioggia = new THREE.LineSegments(pg, new THREE.LineBasicMaterial({ color: '#7f9cc4', transparent: true, opacity: 0.35 }));
    s.add(this.pioggia);
  }

  costruisciKaiju() {
    const k = new THREE.Group();
    const pelle = new THREE.MeshStandardMaterial({ color: '#3d5a56', roughness: 0.55, metalness: 0.2, flatShading: true });
    const coloreGlow = ['#22d3ff', '#7cff4a', '#ff4a8a', '#ffb02e', '#ff3df0'][Math.min(4, (this.cat || 1) - 1)];
    const glow = new THREE.MeshStandardMaterial({ color: '#0a3d52', emissive: coloreGlow, emissiveIntensity: 2.2 });
    this.glowMat = glow;
    const corpo = new THREE.Mesh(new THREE.IcosahedronGeometry(7, 1), pelle);
    corpo.scale.set(1.15, 1.5, 0.9); corpo.position.y = 8; k.add(corpo);
    // spine dorsali luminose
    for (let i = 0; i < 6; i++) {
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.9, 4 - i * 0.3, 5), glow);
      sp.position.set(0, 16 - i * 2.2, -4.5 - i * 0.3); sp.rotation.x = -0.6; k.add(sp);
    }
    // testa
    const testa = new THREE.Group(); testa.position.set(0, 18, 2); k.add(testa); this.testa = testa;
    const cranio = new THREE.Mesh(new THREE.IcosahedronGeometry(3.4, 1), pelle);
    cranio.scale.set(1.3, 0.85, 1.4); testa.add(cranio);
    for (const s of [-1, 1]) {
      const occhio = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 8), glow);
      occhio.scale.set(1.4, 0.6, 0.6); occhio.position.set(s * 2, 0.6, 3.6); testa.add(occhio);
    }
    const mascella = new THREE.Mesh(new THREE.BoxGeometry(5, 1.2, 4.5), pelle);
    mascella.position.set(0, -2, 2.2); testa.add(mascella); this.mascella = mascella;
    for (let i = -2; i <= 2; i++) {
      const dente = new THREE.Mesh(new THREE.ConeGeometry(0.25, 1, 4), new THREE.MeshStandardMaterial({ color: '#d8d4c0' }));
      dente.position.set(i * 0.9, -1.1, 4.3); dente.rotation.x = Math.PI; testa.add(dente);
    }
    // braccia (sx = lato sinistro dello schermo)
    this.bracciK = {};
    for (const [lato, s] of [['sx', -1], ['dx', 1]]) {
      const spalla = new THREE.Group(); spalla.position.set(s * 7.5, 13, 1); k.add(spalla);
      const omero = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.1, 8, 7), pelle);
      omero.position.y = -4; spalla.add(omero);
      const artiglio = new THREE.Group(); artiglio.position.y = -8.5; spalla.add(artiglio);
      for (let i = -1; i <= 1; i++) {
        const u = new THREE.Mesh(new THREE.ConeGeometry(0.45, 3.2, 5), glow);
        u.position.set(i * 0.9, -1.4, 0.6); u.rotation.x = Math.PI + 0.3; artiglio.add(u);
      }
      spalla.rotation.z = s * 0.25;
      this.bracciK[lato] = { spalla, artiglio, s, rotto: false };
    }
    // coda
    const coda = new THREE.Group(); coda.position.set(0, 3, -5); k.add(coda); this.coda = coda;
    for (let i = 0; i < 7; i++) {
      const seg = new THREE.Mesh(new THREE.SphereGeometry(2.2 - i * 0.25, 8, 6), pelle);
      seg.position.set(0, -i * 0.2, -i * 2.6); coda.add(seg);
    }
    const zBase = -24 - 4 * ((this.cat || 1) - 1);
    k.position.set(0, -2, zBase);
    k.scale.setScalar(1 + 0.12 * ((this.cat || 1) - 1));
    this.kaiju = k; this.kaijuBaseZ = zBase;
    this.scene.add(k);
  }

  costruisciBracci() {
    const acciaio = new THREE.MeshStandardMaterial({ color: '#5d6672', metalness: 0.8, roughness: 0.35 });
    const arancio = new THREE.MeshStandardMaterial({ color: '#c2621c', metalness: 0.5, roughness: 0.4, emissive: '#2a0e00' });
    this.pugni = {};
    for (const [lato, s] of [['sx', -1], ['dx', 1]]) {
      const g = new THREE.Group();
      const avambraccio = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 3.2), acciaio);
      avambraccio.position.z = 1.4; g.add(avambraccio);
      const fascia = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.3, 0.8), arancio);
      fascia.position.z = 0.6; g.add(fascia);
      const pugno = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.1, 1.1), acciaio);
      pugno.position.z = -0.6; g.add(pugno);
      for (let i = 0; i < 4; i++) {
        const nocca = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, 0.2), arancio);
        nocca.position.set(-0.42 + i * 0.28, 0.25, -1.2); g.add(nocca);
      }
      const base = new THREE.Vector3(s * 1.7, -1.3, -3.6);
      g.position.copy(base);
      g.rotation.y = -s * 0.12;
      this.camera.add(g);
      this.pugni[lato] = { g, base, anim: 0 };
    }
    const luce = new THREE.PointLight('#ffd2a0', 6, 12, 1); luce.position.set(0, 0.5, -1); this.camera.add(luce);
  }

  // la Faglia sotto il mare: una lunga ferita luminosa
  costruisciFaglia() {
    const s = this.scene;
    s.background = new THREE.Color('#0a0410');
    s.fog = new THREE.FogExp2('#1a0820', 0.011);
    this.oceano.material.transparent = true; this.oceano.material.opacity = 0.82;
    const forma = new THREE.Shape();
    forma.moveTo(-3, 0);
    const pts = [[-1.5, -40], [-4, -80], [-1, -140], [-3, -220], [3, -220], [1, -140], [4, -80], [1.5, -40], [3, 0]];
    for (const [x, z] of pts) forma.lineTo(x, z);
    const geo = new THREE.ShapeGeometry(forma); geo.rotateX(Math.PI / 2);
    this.faglia = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#ff3df0', transparent: true, opacity: 0.9, side: THREE.DoubleSide }));
    this.faglia.position.set(0, -2.5, -10); this.faglia.scale.set(4, 1, 1);
    s.add(this.faglia);
    const luce = new THREE.PointLight('#ff3df0', 120, 200, 1); luce.position.set(0, -1, -40); s.add(luce);
    this.luceFaglia = luce;
    // rovine di vecchie piattaforme
    const ruggine = new THREE.MeshStandardMaterial({ color: '#3a2a22', roughness: 0.9 });
    for (let i = 0; i < 10; i++) {
      const lato = i % 2 ? 1 : -1, h = rand(6, 20);
      const r = new THREE.Mesh(new THREE.BoxGeometry(rand(3, 6), h, rand(3, 6)), ruggine);
      r.position.set(lato * rand(28, 60), h / 2 - 3, rand(-110, 0)); r.rotation.z = rand(-0.3, 0.3); s.add(r);
    }
  }

  // ---------- HUD ----------
  creaHud() {
    const c = this.o.copilota;
    const h = document.createElement('div');
    h.id = 'hud-combat';
    h.innerHTML = `
      <div class="hud-top">
        ${this.o.simulazione ? '<div class="tag-sim">SIMULAZIONE</div>' : ''}
        <div class="barra-wrap"><span>${this.o.nomeKaiju ? this.o.nomeKaiju.toUpperCase() + ' · ' : 'KAIJU · '}CAT. ${['I', 'II', 'III', 'IV', 'V'][Math.min(4, this.cat - 1)]}</span><div class="barra"><i id="b-kaiju"></i></div>
          <div class="barra sottile"><i id="b-equil"></i></div><small>equilibrio</small></div>
      </div>
      <div id="avviso" class="avviso"></div>
      <div id="messaggio" class="messaggio"></div>
      <div class="hud-left">
        <span>ROBOT</span><div class="barra"><i id="b-robot"></i></div>
        <span>SINCRONIA · ${c.nome}</span><div class="barra sync"><i id="b-sync"></i></div>
        <span>DANNI ALLA CITTÀ</span><div class="barra citta"><i id="b-citta"></i></div>
      </div>
      <div class="comandi">
        <div class="gruppo">
          <button data-az="schivaSx" class="btn-schiva">⟸<small>schiva · Q</small></button>
          <button data-az="pugnoSx" class="btn-pugno">SX<small>pugno · A</small></button>
        </div>
        <div class="gruppo centro">
          <button data-az="plasma" id="btn-plasma" class="btn-plasma" disabled>PLASMA<small>spazio</small></button>
          <button data-az="para" class="btn-para">PARA<small>tieni · S</small></button>
          <button data-az="sgancia" class="btn-sgancia">sgancia Drift · X</button>
          ${this.o.reale ? '<button data-az="espelli" id="btn-espelli" class="btn-espelli" hidden>ESPULSIONE · P</button>' : ''}
        </div>
        <div class="gruppo">
          <button data-az="schivaDx" class="btn-schiva">⟹<small>schiva · E</small></button>
          <button data-az="pugnoDx" class="btn-pugno">DX<small>pugno · D</small></button>
        </div>
      </div>
      <div id="flash" class="flash"></div>`;
    document.body.appendChild(h);
    this.hud = h;
    this.el = id => h.querySelector('#' + id);
    this.messaggio('Alterna i pugni SX e DX a tempo per alzare la sincronia. Schiva dal lato opposto all\'attacco o para.', 4);
  }

  messaggio(t, dur = 1.6) {
    const m = this.el('messaggio'); if (!m) return;
    m.textContent = t; m.classList.add('vis');
    clearTimeout(this._mt); this._mt = setTimeout(() => m.classList.remove('vis'), dur * 1000);
  }

  bindInput() {
    const tasti = { a: 'pugnoSx', d: 'pugnoDx', q: 'schivaSx', e: 'schivaDx', ' ': 'plasma', x: 'sgancia', p: 'espelli', arrowleft: 'schivaSx', arrowright: 'schivaDx' };
    this._kd = ev => {
      const k = ev.key.toLowerCase();
      if (k === 's' || k === 'w' || k === 'arrowdown') { this.stato.para = true; return; }
      if (tasti[k] && !ev.repeat) { ev.preventDefault(); this.azione(tasti[k]); }
    };
    this._ku = ev => { const k = ev.key.toLowerCase(); if (k === 's' || k === 'w' || k === 'arrowdown') this.stato.para = false; };
    addEventListener('keydown', this._kd); addEventListener('keyup', this._ku);
    this.hud.querySelectorAll('button[data-az]').forEach(b => {
      const az = b.dataset.az;
      if (az === 'para') {
        const on = e => { e.preventDefault(); this.stato.para = true; b.classList.add('premuto'); };
        const off = e => { e.preventDefault(); this.stato.para = false; b.classList.remove('premuto'); };
        b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off);
      } else {
        b.addEventListener('pointerdown', e => { e.preventDefault(); this.azione(az); });
      }
    });
  }

  // ---------- AZIONI ----------
  azione(az) {
    const st = this.stato; if (st.finito) return;
    if (az === 'pugnoSx') this.pugno('sx');
    else if (az === 'pugnoDx') this.pugno('dx');
    else if (az === 'schivaSx') this.schiva('sx');
    else if (az === 'schivaDx') this.schiva('dx');
    else if (az === 'plasma') this.plasma();
    else if (az === 'sgancia') this.sgancia();
    else if (az === 'espelli') this.espelli();
  }

  pugno(lato) {
    const st = this.stato;
    if (st.cd[lato] > 0 || st.schivaT > 0) return;
    const lento = st.sganciato > 0 ? 2 : 1;
    st.cd[lato] = 0.32 * lento;
    // Il copilota guida il braccio destro: con connessione bassa a volte è in ritardo
    let ritardo = 0;
    if (lato === 'dx' && Math.random() < (1 - this.conn / 100) * 0.4) {
      ritardo = 0.28; this.messaggio(`${this.o.copilota.nome.split(' ')[0]} è fuori tempo!`, 0.9);
    }
    // ritmo del Drift
    const dt = this.t - st.ultimoT;
    if (st.ultimoPugno && st.ultimoPugno !== lato && dt > 0.15 && dt < 0.75 && ritardo === 0) {
      st.sincronia += 5 * (0.35 + this.conn / 100) * (1 + 0.15 * this.pot.reattore);
    } else if (st.ultimoPugno === lato && dt < 0.9) {
      st.sincronia -= 3;
    }
    st.ultimoPugno = lato; st.ultimoT = this.t;
    setTimeout(() => this.colpisci(lato), ritardo * 1000);
  }

  colpisci(lato) {
    const st = this.stato; if (st.finito) return;
    this.pugni[lato].anim = 1;
    Audio.pugno();
    const k = this.kaiju;
    // il kaiju si difende: i pugni fanno male davvero solo in contrattacco o quando è sbilanciato
    let molt = 1 + st.sincronia / 100;
    if (st.stordito > 0) molt *= 2.2;
    else if (st.contro > 0) molt *= 1.6;
    else molt *= 0.45;
    const danno = 1.5 * molt * (1 + 0.15 * this.pot.pugni) / this.tough;
    st.kaijuHp -= danno;
    st.equilibrio += st.stordito > 0 ? 0 : (st.contro > 0 ? 7 : 3) + st.sincronia * 0.03;
    // il pugno sinistro colpisce l'artiglio sul lato sinistro dello schermo
    const br = this.bracciK[lato];
    if (!br.rotto) {
      st.artigli[lato] -= danno * 0.7;
      if (st.artigli[lato] <= 0) this.rompiArtiglio(lato);
    }
    k.position.z = this.kaijuBaseZ - 0.6;
    this.shake = Math.max(this.shake || 0, 0.15);
    if (st.equilibrio >= 100) {
      st.equilibrio = 0; st.stordito = 2.6;
      this.messaggio('KAIJU SBILANCIATO! Colpisci adesso!', 1.6);
      if (st.attacco) st.attacco = null;
    }
  }

  rompiArtiglio(lato) {
    const br = this.bracciK[lato];
    br.rotto = true; br.artiglio.visible = false;
    this.stato.artigli[lato] = 0;
    this.messaggio(`Artiglio ${lato === 'sx' ? 'sinistro' : 'destro'} spezzato! Quell'attacco è finito.`, 2);
  }

  schiva(dir) {
    const st = this.stato;
    if (st.schivaT > 0) return;
    st.schiva = dir; st.schivaT = 0.5;
    Audio.schiva();
  }

  plasma() {
    const st = this.stato;
    if (st.sincronia < 100) return;
    st.sincronia = 40; st.plasmaUsati++;
    const danno = (st.stordito > 0 ? 34 : 20) * (1 + 0.1 * this.pot.reattore) / this.tough;
    st.kaijuHp -= danno;
    st.citta = clamp(st.citta + 12, 0, 100);
    this.danneggiaCitta(2);
    this.raggio = 0.6;
    Audio.plasma();
    this.shake = 0.6;
    this.messaggio('COLPO AL PLASMA! Il quartiere dietro al kaiju brucia.', 2);
  }

  sgancia() {
    const st = this.stato;
    if (st.sganciato > 0) return;
    st.sganciato = 4; st.sganciatoVolte++;
    st.sincronia = 0;
    this.messaggio('Hai sganciato il Drift di proposito. Il copilota se ne accorgerà...', 2.2);
  }

  danneggiaCitta(n) {
    const sani = this.palazzi.filter(p => !p.userData.distrutto && Math.abs(p.position.z) < 80);
    for (let i = 0; i < n && sani.length; i++) {
      const p = sani.splice(Math.floor(Math.random() * sani.length), 1)[0];
      p.userData.distrutto = true;
      p.material = p.material.clone();
      p.material.emissive = new THREE.Color('#ff5a1a'); p.material.emissiveMap = null; p.material.emissiveIntensity = 0.6;
    }
    this.luceArancio.intensity = 80;
  }

  // ---------- LOGICA ----------
  scegliAttacco() {
    const st = this.stato;
    const possibili = ['morso', 'coda'];
    if (!this.bracciK.sx.rotto) possibili.push('sx', 'sx');
    if (!this.bracciK.dx.rotto) possibili.push('dx', 'dx');
    if (this.cat >= 3) possibili.push('acido', 'acido');
    let tipo = possibili[Math.floor(Math.random() * possibili.length)];
    // combo: dalla categoria IV dopo un artiglio può arrivare subito l'altro
    if (this.prossimaCombo) { tipo = this.prossimaCombo; this.prossimaCombo = null; }
    else if (this.cat >= 4 && (tipo === 'sx' || tipo === 'dx') && Math.random() < 0.45) {
      const altro = tipo === 'sx' ? 'dx' : 'sx';
      if (!this.bracciK[altro].rotto) this.prossimaCombo = altro;
    }
    if (tipo === 'morso') Audio.ruggito();
    if (tipo === 'acido') Audio.acido();
    const furia = st.kaijuHp < 40 ? 0.8 : 1;
    st.attacco = { tipo, t: 0, carica: ATTACCHI[tipo].carica * furia * (1 - 0.06 * (this.cat - 1)) };
    const av = this.el('avviso');
    av.innerHTML = `<b>${ATTACCHI[tipo].icona}</b><span>${ATTACCHI[tipo].nome}</span>`;
    av.className = 'avviso vis ' + tipo;
  }

  risolviAttacco() {
    const st = this.stato, a = ATTACCHI[st.attacco.tipo];
    this.el('avviso').className = 'avviso';
    const schivato = st.schivaT > 0 && a.schiva.includes(st.schiva);
    if (schivato) {
      st.schivatePerfette++;
      st.contro = 1.2;
      st.equilibrio += 14;
      // il colpo a vuoto finisce sulla città
      if (Math.random() < 0.55) { st.citta = clamp(st.citta + 5, 0, 100); this.danneggiaCitta(1); this.messaggio('Schivato! Ma il colpo ha preso un palazzo.', 1.4); }
      else this.messaggio('Schivata perfetta! Contrattacca!', 1.2);
      if (this.prossimaCombo) this.messaggio('COMBO! Arriva l\'altro artiglio!', 1);
      return;
    }
    if (st.para && a.para) {
      const d = a.danno * this.forza * (0.35 - st.sincronia * 0.0015);
      st.hp -= Math.max(2, d); st.equilibrio += 8; st.contro = 0.6;
      this.shake = 0.3;
      this.messaggio('Parato! La città è salva.', 1);
      Audio.parata();
      return;
    }
    st.hp -= a.danno * this.forza; st.colpiSubiti++;
    st.sincronia -= 12;
    this.shake = 0.8;
    Audio.colpoSubito();
    const f = this.el('flash'); f.className = 'flash' + (st.attacco.tipo === 'acido' ? ' verde' : ''); void f.offsetWidth; f.classList.add('on');
    if (st.para && !a.para) this.messaggio(st.attacco.tipo === 'acido' ? "L'acido non si para: schiva!" : 'La coda non si para: schiva!', 1.4);
  }

  update(dt) {
    this.t += dt;
    this.animaMondo(dt);
    if (this.demo) { this.animaKaijuIdle(); return; }
    const st = this.stato; if (st.finito) { this.animaBracci(dt); this.animaFine(dt); return; }
    st.tempo += dt;
    st.cd.sx -= dt; st.cd.dx -= dt;
    st.schivaT -= dt; st.contro -= dt; st.stordito -= dt; st.sganciato -= dt;
    const attrito = (this.o.copilota.simpatia < 30 ? 2.5 : 0);
    st.sincronia -= (2 + attrito) * dt;
    st.sincronia = clamp(st.sincronia, 0, 100);
    st.sincroniaMax = Math.max(st.sincroniaMax, st.sincronia);
    st.equilibrio = clamp(st.equilibrio - 3 * dt, 0, 100);

    // attacchi
    if (st.attacco) {
      st.attacco.t += dt;
      if (st.attacco.t >= st.attacco.carica) { this.risolviAttacco(); st.attacco.colpo = 0.35; st.attacco.t = -99; }
      if (st.attacco.t < -90) { st.attacco.colpo -= dt; if (st.attacco.colpo <= 0) { st.attacco = null; st.prossimo = this.prossimaCombo ? 0.15 : rand(1.3, 2.4) * (st.kaijuHp < 40 ? 0.75 : 1) * this.rapid; } }
    } else if (st.stordito <= 0) {
      st.prossimo -= dt;
      if (st.prossimo <= 0) this.scegliAttacco();
    }

    this.animaKaiju(dt);
    this.animaBracci(dt);
    this.animaCamera(dt);
    this.aggiornaHud();

    const be = this.el('btn-espelli'); if (be) be.hidden = st.hp > 30;
    if (st.kaijuHp <= 0) this.fine(true);
    else if (st.hp <= 0) this.fine(false);
  }

  animaMondo(dt) {
    const p = this.oceano.geometry.attributes.position, b = this.oceanoBase, t = this.t;
    for (let i = 0; i < p.count; i++) {
      const x = b[i * 3], z = b[i * 3 + 2];
      p.array[i * 3 + 1] = Math.sin(x * 0.08 + t * 1.3) * 0.7 + Math.cos(z * 0.11 + t * 0.9) * 0.6 + Math.sin((x + z) * 0.2 + t * 2) * 0.2;
    }
    p.needsUpdate = true;
    this.oceano.geometry.computeVertexNormals();
    const r = this.pioggia.geometry.attributes.position;
    for (let i = 0; i < r.count; i += 2) {
      let y = r.array[i * 3 + 1] - dt * 45;
      if (y < 0) y += 60;
      r.array[i * 3 + 1] = y; r.array[(i + 1) * 3 + 1] = y + 1.6;
    }
    r.needsUpdate = true;
    for (const p2 of this.palazzi) {
      if (p2.userData.distrutto && p2.userData.crollo < 1) {
        p2.userData.crollo = Math.min(1, p2.userData.crollo + dt * 0.8);
        p2.scale.y = 1 - p2.userData.crollo * 0.6;
        p2.rotation.z = p2.userData.crollo * 0.12;
      }
    }
    this.luceArancio.intensity = Math.max(0, this.luceArancio.intensity - dt * 50);
    this.glowMat.emissiveIntensity = 1.8 + Math.sin(this.t * 3) * 0.5;
    if (this.luceFaglia) { this.luceFaglia.intensity = 100 + Math.sin(this.t * 1.7) * 40; this.faglia.material.opacity = 0.7 + Math.sin(this.t * 2.3) * 0.2; }
  }

  animaKaijuIdle() {
    const k = this.kaiju, t = this.t;
    k.position.y = -2 + Math.sin(t * 0.8) * 0.4;
    k.rotation.y = Math.sin(t * 0.3) * 0.15;
    this.testa.rotation.x = Math.sin(t * 0.6) * 0.08;
    for (const br of Object.values(this.bracciK)) br.spalla.rotation.x = Math.sin(t * 0.7 + br.s) * 0.12;
    this.coda.rotation.y = Math.sin(t * 0.5) * 0.4;
  }

  animaKaiju(dt) {
    const st = this.stato, k = this.kaiju, t = this.t;
    k.position.z += (this.kaijuBaseZ - k.position.z) * Math.min(1, dt * 4);
    k.position.y = -2 + Math.sin(t * 1.1) * 0.35 - (st.stordito > 0 ? 1.5 : 0);
    k.rotation.z = st.stordito > 0 ? Math.sin(t * 6) * 0.06 : 0;
    let tTesta = Math.sin(t * 0.8) * 0.06, mand = 0, codaY = Math.sin(t * 0.6) * 0.3, rotY = Math.sin(t * 0.4) * 0.08;
    const pose = { sx: Math.sin(t * 0.9) * 0.1, dx: Math.sin(t * 0.9 + 1) * 0.1 };
    const a = st.attacco;
    if (a) {
      const carica = a.t >= 0 ? clamp(a.t / a.carica, 0, 1) : 1;
      const colpo = a.t < -90;
      if (a.tipo === 'sx' || a.tipo === 'dx') pose[a.tipo] = colpo ? -1.3 : 1.4 * carica;
      if (a.tipo === 'morso') { tTesta = colpo ? 0.4 : -0.35 * carica; mand = colpo ? 0.1 : 0.7 * carica; if (colpo) k.position.z = this.kaijuBaseZ + 6; }
      if (a.tipo === 'acido') { tTesta = colpo ? 0.3 : -0.5 * carica; mand = colpo ? 0.8 : 0.4 * carica; }
      if (a.tipo === 'coda') { rotY = colpo ? -Math.PI * 0.9 : -0.5 * carica; codaY = colpo ? 1.2 : -0.4; }
    }
    for (const [lato, br] of Object.entries(this.bracciK)) {
      br.spalla.rotation.x += (-pose[lato] - br.spalla.rotation.x) * Math.min(1, dt * 10);
    }
    this.testa.rotation.x += (tTesta - this.testa.rotation.x) * Math.min(1, dt * 10);
    this.mascella.rotation.x = mand;
    this.coda.rotation.y += (codaY - this.coda.rotation.y) * Math.min(1, dt * 6);
    k.rotation.y += (rotY - k.rotation.y) * Math.min(1, dt * 7);
  }

  animaBracci(dt) {
    const st = this.stato;
    for (const [lato, p] of Object.entries(this.pugni)) {
      p.anim = Math.max(0, p.anim - dt * 5);
      const s = lato === 'sx' ? -1 : 1;
      const e = Math.sin(p.anim * Math.PI);
      const target = p.base.clone();
      target.z -= e * 3.2; target.x -= s * e * 1.1; target.y += e * 0.6;
      if (st && st.para) { target.set(s * 0.7, -0.6, -2.8); }
      p.g.position.lerp(target, Math.min(1, dt * 18));
      p.g.rotation.z = st && st.para ? s * 0.9 : 0;
    }
  }

  animaCamera(dt) {
    const st = this.stato;
    const off = st.schivaT > 0 ? (st.schiva === 'sx' ? -3.2 : 3.2) : 0;
    const tgt = this.camBase.clone(); tgt.x += off;
    this.camera.position.lerp(tgt, Math.min(1, dt * 12));
    this.shake = Math.max(0, (this.shake || 0) - dt * 2);
    const sh = this.shake;
    this.camera.position.x += rand(-sh, sh); this.camera.position.y += rand(-sh, sh) * 0.6;
    this.camera.rotation.set(-0.05, 0, -off * 0.03);
    if (this.raggio > 0) { this.raggio -= dt; this.luceArancio.intensity = 140; }
  }

  aggiornaHud() {
    const st = this.stato;
    const w = (id, v) => { const e = this.el(id); if (e) e.style.width = clamp(v, 0, 100) + '%'; };
    w('b-robot', st.hp); w('b-kaiju', st.kaijuHp); w('b-equil', st.equilibrio); w('b-sync', st.sincronia); w('b-citta', st.citta);
    const bp = this.el('btn-plasma'); bp.disabled = st.sincronia < 100;
    this.el('b-sync').parentElement.classList.toggle('piena', st.sincronia >= 100);
  }

  fine(vittoria) {
    const st = this.stato; st.finito = true; st.vittoria = vittoria;
    this.el('avviso').className = 'avviso';
    if (vittoria) { Audio.ruggito(true); setTimeout(() => Audio.vittoria(), 1200); } else Audio.sconfitta();
    Audio.musica(false);
    this.messaggio(vittoria ? 'KAIJU ABBATTUTO' : this.o.reale ? 'ROBOT DISTRUTTO' : 'SIMULAZIONE FALLITA: robot distrutto', 3);
    setTimeout(() => this.o.onFine && this.o.onFine(this.risultato()), 2600);
  }

  espelli() {
    const st = this.stato; if (st.finito || !this.o.reale || st.hp > 30) return;
    st.finito = true; st.vittoria = false; st.espulso = true;
    // il copilota si salva se la sincronia regge, altrimenti è questione di fortuna
    st.copilotaSalvo = st.sincronia >= 25 || Math.random() < 0.5;
    this.el('avviso').className = 'avviso';
    this.messaggio(st.copilotaSalvo ? 'ESPULSIONE! Due capsule in volo.' : 'ESPULSIONE! ...una sola capsula in volo.', 3);
    setTimeout(() => this.o.onFine && this.o.onFine(this.risultato()), 2600);
  }

  animaFine(dt) {
    if (this.stato.vittoria) { this.kaiju.position.y -= dt * 3; this.kaiju.rotation.z += dt * 0.1; }
    else { this.camera.position.y -= dt * 2; this.camera.rotation.z += dt * 0.2; }
  }

  risultato() {
    const st = this.stato;
    const carriera = { eroe: 0, gloria: 0, traditore: 0 };
    if (st.vittoria) {
      if (st.citta < 25) carriera.eroe += 3; else if (st.citta > 60) carriera.eroe -= 2;
      if (st.tempo < 70) carriera.gloria += 2;
      carriera.gloria += st.plasmaUsati;
    }
    carriera.traditore += st.sganciatoVolte * 3;
    const copilota = {
      sim: (st.vittoria ? 3 : -2) - st.sganciatoVolte * 8,
      con: (st.vittoria ? 3 : 1) + (st.sincroniaMax >= 100 ? 2 : 0),
      sospetto: st.sganciatoVolte * (this.conn > 60 ? 25 : 10)
    };
    return { reale: !!this.o.reale, categoria: this.cat, hpFinale: Math.max(0, Math.round(st.hp)), espulso: !!st.espulso,
      copilotaSalvo: st.espulso ? st.copilotaSalvo : st.vittoria || !this.o.reale, morto: !!this.o.reale && !st.vittoria && !st.espulso,
      vittoria: st.vittoria, tempo: Math.round(st.tempo), citta: Math.round(st.citta), sincroniaMax: Math.round(st.sincroniaMax),
      artigliRotti: ['sx', 'dx'].filter(l => this.bracciK[l].rotto).length, plasma: st.plasmaUsati,
      schivate: st.schivatePerfette, colpiSubiti: st.colpiSubiti, sganciato: st.sganciatoVolte, carriera, copilota };
  }

  posDemo() {
    const ritratto = innerWidth < innerHeight;
    this.camera.position.set(ritratto ? -4 : -6, ritratto ? 12 : 9, ritratto ? 34 : 10);
    this.camera.lookAt(0, ritratto ? 14 : 10, -20);
  }

  resize() {
    this.camera.aspect = innerWidth / innerHeight;
    this.camera.fov = innerWidth < innerHeight ? 92 : 68;
    this.camera.updateProjectionMatrix();
    if (this.demo) this.posDemo();
  }

  dispose() {
    removeEventListener('keydown', this._kd); removeEventListener('keyup', this._ku);
    if (this.hud) this.hud.remove();
    Audio.musica(false); Audio.pioggia(false);
    this.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); });
  }

  render() { this.renderer.render(this.scene, this.camera); }
}

function creaTexFinestre() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, 64, 128);
  for (let y = 4; y < 128; y += 8) for (let x = 4; x < 64; x += 8) {
    if (Math.random() < 0.38) { g.fillStyle = Math.random() < 0.7 ? '#ffd9a0' : '#9fd8ff'; g.fillRect(x, y, 4, 4); }
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 2);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
