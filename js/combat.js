// ============================================================
//  RIFTFALL — combattimento in cabina (prima persona)
// ============================================================
import * as THREE from 'three';
import { Audio } from './audio.js';
import { ICONE } from './icone.js';
import { creaKaiju, creaPugno, matRobot } from './colossi.js';
import { creaCielo, creaMare, creaPalazzo, creaOrizzonte, creaIncendio, creaCabina, Scintille, alone, DIR_LUNA } from './mondo.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rand = (a, b) => a + Math.random() * (b - a);

// Attacchi del kaiju: da dove arriva e come ci si difende
const ATTACCHI = {
  sx:    { nome: 'Artiglio da sinistra', icona: ICONE.artiglioSx, danno: 14, schiva: ['dx'],        para: true,  carica: 0.95 },
  dx:    { nome: 'Artiglio da destra',   icona: ICONE.artiglioDx, danno: 14, schiva: ['sx'],        para: true,  carica: 0.95 },
  morso: { nome: 'Morso',                icona: ICONE.morso, danno: 20, schiva: [],            para: true,  carica: 1.15 },
  coda:  { nome: 'Colpo di coda',        icona: ICONE.coda, danno: 16, schiva: ['sx', 'dx'],  para: false, carica: 1.05 },
  acido: { nome: 'Sputo acido',          icona: ICONE.acido, danno: 18, schiva: ['sx', 'dx'],  para: false, carica: 1.0 }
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
    const f = !!this.o.finale;
    s.background = new THREE.Color('#05080f');
    s.fog = new THREE.FogExp2(f ? '#2a0f33' : '#152736', f ? 0.011 : 0.0105);
    s.add(new THREE.HemisphereLight(f ? '#a07cc4' : '#86a8d6', '#3a2a1e', 1.6));
    const chiave = new THREE.DirectionalLight('#d6e4ff', 2.3); chiave.position.set(-26, 46, 44); s.add(chiave);
    // controluce della luna: stacca il kaiju dallo sfondo
    this.controluce = new THREE.DirectionalLight(f ? '#ff8cf0' : '#7fd8ff', 3.4); this.controluce.position.copy(DIR_LUNA).multiplyScalar(80).setY(46); s.add(this.controluce);
    this.luceArancio = new THREE.PointLight('#ff8a3c', 0, 160, 1);
    this.luceArancio.position.set(0, 12, -5); s.add(this.luceArancio);
    this.cielo = creaCielo(f); s.add(this.cielo);
    this.lampo = 0; this.prossimoLampo = rand(5, 11);

    // oceano
    this.oceano = creaMare(f);
    s.add(this.oceano);

    // città ai lati della baia
    this.palazzi = []; this.incendi = [];
    if (this.o.finale) this.costruisciFaglia();
    for (let i = 0; i < (this.o.finale ? 0 : 46); i++) {
      const lato = i % 2 ? 1 : -1;
      const w = rand(5, 11), h = rand(14, 55), d = rand(5, 11);
      const b = creaPalazzo(w, h, d);
      const x = lato * rand(26, 70), z = rand(-120, 10);
      b.position.set(x, -1, z);
      b.userData = { h, d, crollo: 0, distrutto: false };
      s.add(b); this.palazzi.push(b);
    }
    // skyline lontano
    if (!f) s.add(creaOrizzonte());

    // pioggia
    const N = 2200, pos = new Float32Array(N * 6);
    for (let i = 0; i < N; i++) {
      const x = rand(-60, 60), y = rand(0, 60), z = rand(-80, 20);
      pos.set([x, y, z, x + 0.15, y + 1.6, z], i * 6);
    }
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.pioggia = new THREE.LineSegments(pg, new THREE.LineBasicMaterial({ color: '#a9c2e0', transparent: true, opacity: 0.3 }));
    s.add(this.pioggia);
  }

  costruisciKaiju() {
    const K = creaKaiju(this.cat || 1), k = K.gruppo;
    this.glowMat = K.glow; this.pelleMat = K.pelle; this.coloreKaiju = K.colore;
    this.testa = K.testa; this.mascella = K.mascella; this.bracciK = K.bracciK; this.coda = K.coda;
    this.oceano.material.uniforms.bagliore.value.set(K.colore);
    const zBase = -24 - 4 * ((this.cat || 1) - 1);
    k.position.set(0, -2, zBase);
    k.scale.setScalar(1 + 0.12 * ((this.cat || 1) - 1));
    this.kaiju = k; this.kaijuBaseZ = zBase;
    this.scene.add(k);
  }

  costruisciBracci() {
    const lamiera = matRobot();
    this.luciPugni = new THREE.MeshBasicMaterial({ color: '#1f7f9c' });
    this.pugni = {};
    for (const [lato, s] of [['sx', -1], ['dx', 1]]) {
      const g = creaPugno(s, lamiera, this.luciPugni);
      const base = new THREE.Vector3(s * 1.7, -1.12, -3.6);
      g.rotation.set(0.3, -s * 0.2, 0);
      this.camera.add(g);
      this.pugni[lato] = { g, base, anim: 0 };
    }
    this.adattaCabina();
    // effetti: scintille, raggio al plasma, sputo acido
    this.scintille = new Scintille(this.scene);
    this.raggioMesh = new THREE.Group(); this.raggioMesh.visible = false;
    for (const [rg, col, op] of [[0.22, '#d8fbff', 0.9], [0.55, '#29c8ff', 0.45], [1.2, '#1478e6', 0.22]]) {
      const c = new THREE.Mesh(new THREE.CylinderGeometry(rg, rg * 0.4, 1, 16, 1, true).translate(0, 0.5, 0).rotateX(Math.PI / 2),
        new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide }));
      this.raggioMesh.add(c);
    }
    this.bagliorePlasma = alone('#4fc8ff', 13); this.bagliorePlasma.material.depthTest = false; this.bagliorePlasma.visible = false; this.scene.add(this.raggioMesh, this.bagliorePlasma);
    this.acido = new THREE.Group(); this.acido.visible = false;
    for (let i = 0; i < 6; i++) { const b = alone(i % 2 ? '#4fd62a' : '#b6ff4a', 3.6 - i * 0.4, 0.95, i > 3); b.position.set(Math.sin(i * 2) * 0.7, Math.cos(i * 3) * 0.6, -i * 1.3); this.acido.add(b); }
    this.scene.add(this.acido);
  }

  // la cabina e la posizione dei pugni seguono il formato dello schermo
  adattaCabina() {
    if (this.cabina) { this.camera.remove(this.cabina); this.cabina.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); }
    this.cabina = creaCabina(this.camera); this.camera.add(this.cabina);
    const mezza = 3.6 * Math.tan(this.camera.fov * Math.PI / 360) * this.camera.aspect;
    for (const [lato, p] of Object.entries(this.pugni)) { p.base.x = (lato === 'sx' ? -1 : 1) * Math.min(1.75, mezza * 0.66); p.g.scale.setScalar(Math.min(0.88, mezza * 0.55)); }
  }

  // la Faglia sotto il mare: una lunga ferita luminosa
  costruisciFaglia() {
    const s = this.scene;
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
          <button data-az="schivaSx" class="btn-schiva">${ICONE.schivaSx}<small>schiva · Q</small></button>
          <button data-az="pugnoSx" class="btn-pugno">SX<small>pugno · A</small></button>
        </div>
        <div class="gruppo centro">
          <button data-az="plasma" id="btn-plasma" class="btn-plasma" disabled>PLASMA<small>spazio</small></button>
          <button data-az="para" class="btn-para">PARA<small>tieni · S</small></button>
          <button data-az="sgancia" class="btn-sgancia">sgancia Drift · X</button>
          ${this.o.reale ? '<button data-az="espelli" id="btn-espelli" class="btn-espelli" hidden>ESPULSIONE · P</button>' : ''}
        </div>
        <div class="gruppo">
          <button data-az="schivaDx" class="btn-schiva">${ICONE.schivaDx}<small>schiva · E</small></button>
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
    this.scintille.scoppio(new THREE.Vector3((lato === 'sx' ? -1 : 1) * rand(2, 5), rand(9, 14), this.kaijuBaseZ + 7), st.stordito > 0 || st.contro > 0 ? '#ffb45a' : '#ff8a3c', st.stordito > 0 ? 1.5 : 1);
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
      p.material.emissive = new THREE.Color('#ff6a24'); p.material.emissiveIntensity = 1.1; p.material.color.set('#6a5148');
      const fuoco = creaIncendio(p.userData.h); fuoco.position.set(p.position.x, -1, p.position.z + p.userData.d / 2 + 2); this.scene.add(fuoco); this.incendi.push(fuoco);
    }
    this.luceArancio.intensity = 45;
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
    const U = this.oceano.material.uniforms;
    U.t.value = this.t; U.fuoco.value = this.luceArancio.intensity; U.kaiju.value.copy(this.kaiju.position);
    this.cielo.rotation.y = Math.sin(this.t * 0.01) * 0.05;
    // lampi lontani tra le nubi: rari e brevi
    this.prossimoLampo -= dt; if (this.prossimoLampo <= 0) { this.lampo = 1; this.prossimoLampo = rand(8, 17); }
    this.lampo = Math.max(0, this.lampo - dt * 1.8);
    U.lampo.value = this.lampo; this.cielo.material.color.setScalar(1 + this.lampo * 1.3); this.controluce.intensity = 3.4 + this.lampo * 5;
    for (const f of this.incendi) f.userData.anima(this.t);
    if (this.scintille) this.animaEffetti(dt);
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
    this.glowMat.emissiveIntensity = 1.05 + Math.sin(this.t * 3) * 0.3;
    this.pelleMat.emissiveIntensity = 0.55 + Math.sin(this.t * 3) * 0.25;
    if (this.luceFaglia) { this.luceFaglia.intensity = 100 + Math.sin(this.t * 1.7) * 40; this.faglia.material.opacity = 0.7 + Math.sin(this.t * 2.3) * 0.2; }
  }

  animaEffetti(dt) {
    this.scintille.anima(dt);
    const st = this.stato, k = this.kaiju.position, piena = st.sincronia >= 100;
    this.luciPugni.color.set(piena ? '#bff4ff' : '#1f7f9c').lerp(new THREE.Color('#5fe6ff'), piena ? 0.5 + 0.5 * Math.sin(this.t * 10) : st.sincronia / 100);
    this.cabina.userData.anima(this.t, st.sincronia, st.kaijuHp, this.coloreKaiju);
    const acceso = this.raggio > 0;
    this.raggioMesh.visible = this.bagliorePlasma.visible = acceso;
    if (acceso) {
      const da = this.camera.localToWorld(new THREE.Vector3(0, -2.4, -2.5)), a = new THREE.Vector3(k.x, 10, k.z + 4.5);
      this.raggioMesh.position.copy(da); this.raggioMesh.lookAt(a);
      const g = Math.min(1, this.raggio * 4) * (0.85 + 0.15 * Math.sin(this.t * 60)); this.raggioMesh.scale.set(g, g, da.distanceTo(a));
      this.bagliorePlasma.position.copy(a); this.bagliorePlasma.scale.setScalar(12 * g);
    }
    const at = st.attacco, vola = !st.finito && at && at.tipo === 'acido' && at.t < -90;
    this.acido.visible = !!vola;
    if (vola) this.acido.position.set(k.x, 15, k.z + 8).lerp(this.camera.position, clamp(1 - at.colpo / 0.35, 0, 0.93));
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
    if (this.raggio > 0) { this.raggio -= dt; this.luceArancio.intensity = 60; }
    this.luceArancio.color.set(this.raggio > 0 ? '#58c8ff' : '#ff8a3c');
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
    this.camera.position.set(ritratto ? -5 : -9, ritratto ? 7 : 6, ritratto ? 9 : 4);
    this.camera.lookAt(ritratto ? 0 : -11, ritratto ? 4 : 9, -24);
  }

  resize() {
    this.camera.aspect = innerWidth / innerHeight;
    this.camera.fov = innerWidth < innerHeight ? 92 : 68;
    this.camera.updateProjectionMatrix();
    if (this.demo) this.posDemo(); else this.adattaCabina();
  }

  dispose() {
    removeEventListener('keydown', this._kd); removeEventListener('keyup', this._ku);
    if (this.hud) this.hud.remove();
    Audio.musica(false); Audio.pioggia(false);
    this.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); });
  }

  render() { this.renderer.render(this.scene, this.camera); }
}
