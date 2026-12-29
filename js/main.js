// ============================================================
//  RIFTFALL — GPverse · avvio e flusso del gioco
// ============================================================
import * as THREE from 'three';
import { VERSIONE, STORIA_VERSIONI } from './version.js';
import { PERSONAGGI, DIALOGHI, BATTUTE_RIPETUTE, PASSATI, ALTRE_CONVERSAZIONI, ALTRE_BATTUTE, NOMI_KAIJU, CITTA, RICORDI } from './data.js';
import { Audio } from './audio.js';
import { creaFigura } from './figure.js';
import { ICONE } from './icone.js';
import { texture } from './forme.js';
import { Base } from './base.js';
import { Combattimento } from './combat.js';

console.log(`%cGPverse · RIFTFALL ${VERSIONE}`, 'color:#ff8a3c;font-weight:bold;font-size:14px');

const $ = s => document.querySelector(s);
const CHIAVE = 'riftfall_salvataggio';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- renderer unico ----------
const renderer = new THREE.WebGLRenderer({ canvas: $('#scena'), antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.45;

let scenaAttiva = null;
function cambiaScena(nuova) { if (scenaAttiva && scenaAttiva.dispose) scenaAttiva.dispose(); scenaAttiva = nuova; }
addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); scenaAttiva && scenaAttiva.resize && scenaAttiva.resize(); });

// se il telefono fatica, abbassa da solo la nitidezza invece di andare a scatti
let nitidezza = Math.min(devicePixelRatio, 2), lenti = 0, contati = 0;
function regolaNitidezza(ms) {
  if (ms > 250) return; // pagina appena riaperta o scena in caricamento
  contati++; if (ms > 26) lenti++;
  if (contati < 90) return;
  if (lenti > 45 && nitidezza > 1) { nitidezza = Math.max(1, nitidezza - 0.35); renderer.setPixelRatio(nitidezza); }
  contati = lenti = 0;
}

let ultimo = performance.now();
function ciclo(t) {
  regolaNitidezza(t - ultimo);
  const dt = Math.min(0.05, (t - ultimo) / 1000); ultimo = t;
  if (scenaAttiva) { scenaAttiva.update(dt); scenaAttiva.render(); }
  requestAnimationFrame(ciclo);
}
requestAnimationFrame(ciclo);

// ---------- salvataggio ----------
let gioco = null;
function salva() { try { localStorage.setItem(CHIAVE, JSON.stringify(gioco)); } catch (e) { /* storage non disponibile */ } }
function carica() { try { const s = localStorage.getItem(CHIAVE); return s ? JSON.parse(s) : null; } catch (e) { return null; } }

function nuovoGioco(giocatore) {
  return aggiornaSalvataggio({ versione: VERSIONE, giocatore, giorno: 1, rapporti: {}, carriera: { eroe: 0, gloria: 0, traditore: 0 }, simulazioni: [], copilota: null });
}

// porta i salvataggi delle versioni precedenti al formato attuale
function aggiornaSalvataggio(g) {
  g.rapporti = g.rapporti || {};
  for (const [id, p] of Object.entries(PERSONAGGI)) {
    const r = g.rapporti[id] = g.rapporti[id] || { sim: p.simpatia ?? 50, con: p.connessione ?? 0, testato: false, sospetto: 0 };
    if (r.conv === undefined) r.conv = r.parlato ? 1 : 0;
    delete r.parlato;
    r.parlatoOggi = r.parlatoOggi || false;
  }
  const def = { fase: 'accademia', azioni: AZIONI_GIORNO, fondi: 0, vittorieSim: 0, missioni: [], morti: [], allarme: false,
    patto: false, complice: null, kaijuAbbattuti: 0, ritirati: [], ferito: false, missioneCorrente: null, robot: { hp: 100, pugni: 0, corazza: 0, reattore: 0 } };
  for (const [k, v] of Object.entries(def)) if (g[k] === undefined) g[k] = v;
  for (const r of Object.values(g.rapporti)) if (r.ricordi === undefined) r.ricordi = 0;
  if (g.vittorieSim === 0 && g.simulazioni.length) g.vittorieSim = g.simulazioni.filter(x => x.vittoria).length;
  g.versione = VERSIONE;
  return g;
}

// testo al maschile/femminile: "{pronto|pronta}"
const genere = t => t.replace(/\{([^|}]*)\|([^}]*)\}/g, (_, m, f) => (gioco && gioco.giocatore.aspetto.sesso === 'f' ? f : m));

// ---------- schermate ----------
function mostra(id) { document.querySelectorAll('.schermata').forEach(s => s.classList.toggle('attiva', s.id === id)); }

function titolo_() { titolo(); }
function titolo() {
  mostra('titolo');
  cambiaScena(new Combattimento(renderer, { demo: true }));
  $('#btn-continua').style.display = carica() ? '' : 'none';
}

$('#btn-nuova').onclick = () => {
  if (carica() && !confirmaSovrascrittura()) return;
  creazione();
};
function confirmaSovrascrittura() {
  return window.confirm('Esiste già una partita salvata. Iniziarne una nuova la cancella. Continuare?');
}
$('#btn-continua').onclick = () => { const g = carica(); if (g) { gioco = aggiornaSalvataggio(g); salva(); vaiBase(); } };
$('#btn-versioni').onclick = () => {
  $('#lista-versioni').innerHTML = STORIA_VERSIONI.map(v =>
    `<div class="voce-versione"><h3>${v.versione} <small>${v.data}</small></h3><ul>${v.note.map(n => `<li>${n}</li>`).join('')}</ul></div>`).join('');
  $('#versioni').classList.add('vis');
};
$('#chiudi-versioni').onclick = () => $('#versioni').classList.remove('vis');
document.querySelectorAll('.versione-label').forEach(e => e.textContent = 'GPverse · ' + VERSIONE);

// ---------- creazione del personaggio ----------
const PELLI = ['#f6d7c3', '#e8b996', '#d29a6e', '#b07a4e', '#8a5634', '#5e3a22', '#3f2716'];
const CAPELLI_COL = ['#111111', '#3b2414', '#6d4527', '#a8743a', '#e0c07a', '#8a3b1e', '#c8c8c8', '#3d5a8a'];
const STILI = { corti: 'Corti', rasati: 'Rasati', lunghi: 'Lunghi', raccolti: 'Raccolti', treccia: 'Treccia', cresta: 'Cresta' };

class ScenaCreazione {
  constructor() {
    this.scene = new THREE.Scene();
    this.scene.background = texture('sfondo-creazione', 512, 512, (g, w) => { // alone freddo e pannelli, come in uno studio dell'accademia
      g.fillStyle = '#0c131d'; g.fillRect(0, 0, w, w); const q = g.createRadialGradient(w * 0.66, w * 0.42, 10, w * 0.6, w * 0.45, w * 0.6); q.addColorStop(0, '#3a5872'); q.addColorStop(0.5, '#1b2b3c'); q.addColorStop(1, '#0a0f17'); g.fillStyle = q; g.fillRect(0, 0, w, w);
      g.strokeStyle = 'rgba(140,190,230,0.07)'; g.lineWidth = 2; for (let i = 0; i < 16; i++) { g.beginPath(); g.moveTo(i * 34, 0); g.lineTo(i * 34, w); g.stroke(); }
    }, { ripeti: false });
    this.camera = new THREE.PerspectiveCamera(35, innerWidth / innerHeight, 0.1, 100);
    this.scene.add(new THREE.HemisphereLight('#a6c4ff', '#3a2a1a', 2.2));
    const k = new THREE.DirectionalLight('#cfe8ff', 3); k.position.set(-3, 4, 4); this.scene.add(k);
    const r = new THREE.DirectionalLight('#ff8a3c', 3); r.position.set(3, 3, -3); this.scene.add(r);
    const piatt = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.2, 0.12, 40), new THREE.MeshPhongMaterial({ color: '#3a4654', shininess: 60 }));
    piatt.position.y = -0.06; this.scene.add(piatt);
    const anello = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.02, 6, 60), new THREE.MeshBasicMaterial({ color: '#29d4ff' }));
    anello.rotation.x = Math.PI / 2; this.scene.add(anello);
    this.rot = 0; this.resize();
  }
  imposta(aspetto) {
    if (this.fig) this.scene.remove(this.fig);
    this.fig = creaFigura(aspetto); this.fig.rotation.y = this.rot; this.scene.add(this.fig);
  }
  resize() {
    this.camera.aspect = innerWidth / innerHeight; this.camera.updateProjectionMatrix();
    const largo = innerWidth > innerHeight;
    this.camera.position.set(largo ? -1.0 : 0, largo ? 1.2 : 1.3, largo ? 5.2 : 9);
    this.camera.lookAt(largo ? -1.0 : 0, largo ? 1.0 : -0.35, 0);
  }
  update(dt) { this.rot += dt * 0.5; if (this.fig) this.fig.rotation.y = this.rot; }
  render() { renderer.render(this.scene, this.camera); }
}

function creazione() {
  mostra('creazione');
  const sc = new ScenaCreazione(); cambiaScena(sc);
  const a = { sesso: 'm', altezza: 1.0, corporatura: 1.0, eta: 24, pelle: PELLI[2], capelli: 'corti', coloreCapelli: CAPELLI_COL[0] };
  let passato = 'militare';
  const aggiorna = () => sc.imposta(a);

  const sw = (box, colori, chiave) => {
    box.innerHTML = '';
    colori.forEach(c => {
      const b = document.createElement('button'); b.className = 'swatch' + (a[chiave] === c ? ' sel' : ''); b.style.background = c;
      b.onclick = () => { a[chiave] = c; box.querySelectorAll('.swatch').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); aggiorna(); };
      box.appendChild(b);
    });
  };
  sw($('#cr-pelle'), PELLI, 'pelle');
  sw($('#cr-colcapelli'), CAPELLI_COL, 'coloreCapelli');
  $('#cr-stile').innerHTML = Object.entries(STILI).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
  $('#cr-stile').onchange = e => { a.capelli = e.target.value; aggiorna(); };
  $('#cr-passato').innerHTML = Object.entries(PASSATI).map(([k, v]) => `<option value="${k}">${v.nome} — ${v.desc}</option>`).join('');
  $('#cr-passato').onchange = e => passato = e.target.value;
  document.querySelectorAll('#cr-sesso button').forEach(b => {
    b.classList.toggle('sel', b.dataset.v === a.sesso);
    b.onclick = () => {
      a.sesso = b.dataset.v;
      document.querySelectorAll('#cr-sesso button').forEach(x => x.classList.toggle('sel', x === b));
      aggiorna();
    };
  });
  const slider = (id, chiave, fmt) => {
    const el = $(id), out = $(id + '-v');
    el.value = a[chiave]; out.textContent = fmt(a[chiave]);
    el.oninput = () => { a[chiave] = parseFloat(el.value); out.textContent = fmt(a[chiave]); aggiorna(); };
  };
  slider('#cr-eta', 'eta', v => v + ' anni');
  slider('#cr-altezza', 'altezza', v => Math.round(175 * v) + ' cm');
  slider('#cr-corpo', 'corporatura', v => v < 0.85 ? 'Magra' : v < 1.1 ? 'Media' : v < 1.25 ? 'Robusta' : 'Massiccia');
  aggiorna();

  $('#cr-conferma').onclick = () => {
    const nome = $('#cr-nome').value.trim();
    if (!nome) { $('#cr-nome').focus(); $('#cr-nome').classList.add('errore'); return; }
    gioco = nuovoGioco({ nome, aspetto: { ...a }, passato });
    salva();
    intro();
  };
  $('#cr-indietro').onclick = titolo;
}

// ---------- intro ----------
const INTRO = [
  "Anno 2041. Sul fondo del Pacifico si è aperta una ferita: la Faglia.",
  "Da lì escono i kaiju. Ogni anno più grandi. Ogni anno più frequenti.",
  "Per fermarli, il Corpo di Difesa della Faglia costruisce robot alti novanta metri, pilotati da due menti collegate: il Drift.",
  "Oggi sei solo un cadetto. Domani, forse, sarai l'ultimo muro tra il mare e la città.",
  "Attenzione: la morte del pilota è definitiva. Fine della partita."
];
function intro() {
  mostra('intro'); let i = 0;
  const testo = $('#intro-testo');
  const avanti = () => {
    if (i >= INTRO.length) { vaiBase(); return; }
    testo.classList.remove('vis'); void testo.offsetWidth;
    testo.textContent = INTRO[i++]; testo.classList.add('vis');
  };
  $('#intro').onclick = avanti; avanti();
}

// ---------- base ----------
let base = null;
const AZIONI_GIORNO = 3;
const VITTORIE_DIPLOMA = 3;
const KAIJU_PER_FINALE = 5;

function vaiBase() {
  mostra('gioco');
  base = new Base(renderer, gioco.giocatore, {
    onParla: parla, onPunto: punto, statoGioco: () => gioco,
    visibile: id => !gioco.morti.includes(id) && !gioco.ritirati.includes(id) && (id !== 'predicatore' || gioco.carriera.traditore >= 3 || gioco.patto),
    info: infoBase, onRicordi: apriRicordi
  });
  cambiaScena(base);
}

function infoBase() {
  const pallini = '●'.repeat(gioco.azioni) + '○'.repeat(Math.max(0, AZIONI_GIORNO - gioco.azioni));
  if (gioco.fase === 'accademia') {
    return `<b>ACCADEMIA · GIORNO ${gioco.giorno} · AZIONI ${pallini}</b><span>${gioco.azioni > 0
      ? `Parla, allenati in sala sparring o entra nel simulatore. Simulazioni vinte: ${gioco.vittorieSim}/${VITTORIE_DIPLOMA} per il diploma.`
      : 'Azioni finite per oggi: entra nel simulatore o vai a dormire.'}</span>`;
  }
  const cop = gioco.copilota ? PERSONAGGI[gioco.copilota].nome.split(' ')[0] : 'nessuno';
  return `<b>PILOTA · GIORNO ${gioco.giorno} · AZIONI ${pallini}</b><span>Fondi ${gioco.fondi} · Robot ${gioco.robot.hp}% · Copilota: ${cop}${gioco.kaijuAbbattuti >= KAIJU_PER_FINALE ? ' · Operazione Faglia pronta' : ` · Kaiju abbattuti ${gioco.kaijuAbbattuti}/${KAIJU_PER_FINALE}`}${gioco.allarme ? ' · <em class="allarme">ALLARME KAIJU: vai in sala comando!</em>' : ''}</span>`;
}
function aggiornaInfo() { if (base) base.aggiornaInfo(); }

function usaAzione() {
  if (gioco.azioni <= 0) { toast('Sei a pezzi. Per oggi basta: vai a dormire.', 'neg'); return false; }
  gioco.azioni--; aggiornaInfo(); return true;
}

function nuovoGiorno(testo) {
  gioco.giorno++;
  gioco.azioni = AZIONI_GIORNO;
  if (gioco.ferito) { gioco.azioni = 1; gioco.ferito = false; setTimeout(() => toast('Sei ancora ammaccato dalla missione: oggi hai una sola azione.', 'neg'), 2700); }
  for (const r of Object.values(gioco.rapporti)) r.parlatoOggi = false;
  if (gioco.fase === 'pilota' && !gioco.allarme) gioco.allarme = gioco.giorno % 2 === 0 || Math.random() < 0.35;
  salva();
  if (gioco.allarme) Audio.allarme();
  toast(testo || `Giorno ${gioco.giorno}.${gioco.allarme ? ' Suona l\'allarme kaiju!' : ''}`, gioco.allarme ? 'neg' : '');
}

// ---------- finestra generica ----------
function finestra(html, collega) {
  if (base) base.pausa = true;
  $('#gen-box').innerHTML = html;
  $('#generico').classList.add('vis');
  if (collega) collega($('#gen-box'));
}
function chiudiFinestra() { $('#generico').classList.remove('vis'); if (base) base.pausa = false; aggiornaInfo(); salva(); }

// ---------- dialoghi ----------
function ritrattoHtml(id) {
  const p = PERSONAGGI[id];
  const n = String(p.ritratto).padStart(2, '0');
  const iniziali = p.nome.split(' ').map(x => x[0]).slice(0, 2).join('');
  return `<div class="ritratto" data-iniziali="${iniziali}"><img src="ritratti/ritratto_${n}.jpg" alt="" onerror="this.remove()"></div>`;
}

const conversazioni = id => [DIALOGHI[id], ...(ALTRE_CONVERSAZIONI[id] || [])].filter(Boolean);
const battuta = id => BATTUTE_RIPETUTE[id] || ALTRE_BATTUTE[id] || '...';

// mostra un dialogo (nodi con scelte); alla fine chiama fine()
function dialogo(id, conv, fine) {
  if (base) base.pausa = true;
  const box = $('#dialogo'); box.classList.add('vis');
  const p = PERSONAGGI[id];
  $('#dlg-ritratto').innerHTML = ritrattoHtml(id);
  $('#dlg-nome').textContent = p.nome;
  $('#dlg-ruolo').textContent = p.ruolo;
  const chiudi = () => { box.classList.remove('vis'); if (base) base.pausa = false; salva(); aggiornaInfo(); fine && fine(); };
  const nodo = k => {
    const n = conv.nodi[k];
    $('#dlg-testo').textContent = genere(n.testo);
    const sc = $('#dlg-scelte'); sc.innerHTML = '';
    n.scelte.forEach(s => {
      const b = document.createElement('button'); b.textContent = genere(s.t);
      b.onclick = () => {
        applica(id, s.eff);
        if (s.esegui) { box.classList.remove('vis'); s.esegui(); return; }
        if (s.fine) chiudi(); else nodo(s.vai);
      };
      sc.appendChild(b);
    });
  };
  nodo(conv.inizio);
}

function parla(id) {
  const r = gioco.rapporti[id];
  if (id === 'gus' && gioco.fase === 'pilota' && r.conv >= 1) { apriOfficina(); return; }
  const lista = conversazioni(id);
  const prossima = lista[r.conv];
  const disponibile = prossima && !r.parlatoOggi && (!prossima.quando || prossima.quando(gioco));
  if (disponibile && gioco.azioni > 0) {
    usaAzione();
    dialogo(id, prossima, () => { r.conv++; r.parlatoOggi = true; salva(); });
    return;
  }
  const fineGiornata = disponibile && gioco.azioni <= 0;
  dialogo(id, { inizio: 'a', nodi: { a: { testo: fineGiornata ? 'Sei stanco morto. Ne parliamo domani, va bene?' : battuta(id), scelte: [{ t: 'Ciao.', fine: true }] } } });
}

function applica(id, eff = {}) {
  const r = gioco.rapporti[id];
  if (eff.sim) { r.sim = clamp(r.sim + eff.sim, 0, 100); reazione(id, eff.sim); }
  if (eff.con) r.con = clamp(r.con + eff.con, 0, 100);
  for (const k of ['eroe', 'gloria', 'traditore']) if (eff[k]) gioco.carriera[k] += eff[k];
  if (eff.patto) gioco.patto = true;
}

function reazione(id, d) {
  const nome = PERSONAGGI[id].nome.split(' ')[0];
  const t = d >= 5 ? `${nome} ti apprezza.` : d > 0 ? `${nome} annuisce.` : d <= -5 ? `${nome} non ha gradito.` : `${nome} storce il naso.`;
  toast(t, d > 0 ? 'pos' : 'neg');
}

function toast(t, cls = '') {
  const e = document.createElement('div'); e.className = 'toast ' + cls; e.textContent = t;
  document.body.appendChild(e); setTimeout(() => e.remove(), 2600);
}

// ---------- punti della base ----------
function punto(id) {
  if (id === '_sim') apriSimulatore();
  else if (id === '_sparring') apriSparring();
  else if (id === '_comando') apriComando();
  else if (id === '_dormitorio') {
    finestra(`<h2>Dormitorio</h2><p>${gioco.azioni > 0 ? `Ti restano ${gioco.azioni} azioni. ` : ''}Vuoi chiudere la giornata?</p>
      <div class="riga-btn"><button class="btn secondario" data-a="no">Non ancora</button><button class="btn primario" data-a="si">Dormi</button></div>`, b => {
      b.querySelector('[data-a=no]').onclick = chiudiFinestra;
      b.querySelector('[data-a=si]').onclick = () => { chiudiFinestra(); nuovoGiorno(); aggiornaInfo(); };
    });
  }
}

const cadettiVivi = () => Object.entries(PERSONAGGI).filter(([id, p]) => p.cadetto && !gioco.morti.includes(id) && !gioco.ritirati.includes(id));
const fascia = v => v >= 70 ? 'Alta' : v >= 45 ? 'Media' : 'Bassa';

function schedaCadetto(id, bottone) {
  const p = PERSONAGGI[id], r = gioco.rapporti[id];
  const con = r.testato ? `<span class="val">${fascia(r.con)} · ${Math.round(r.con)}%</span>` : '<span class="val ignoto">da testare</span>';
  return `<div class="cand">${ritrattoHtml(id)}
    <div class="cand-info"><b>${p.nome}${gioco.copilota === id ? ' <small class="tag-cop">copilota</small>' : ''}</b>
      <div class="riga"><span>Simpatia</span><div class="mini"><i style="width:${r.sim}%"></i></div></div>
      <div class="riga"><span>Connessione</span>${con}</div>
    </div>${bottone ? `<button data-id="${id}" class="scegli">${bottone}</button>` : ''}</div>`;
}

function apriSparring() {
  if (gioco.azioni <= 0) { toast('Niente più azioni oggi.', 'neg'); return; }
  finestra(`<h2>Sala sparring</h2><p>Allenarti con un cadetto alza la connessione neurale. Se non vi sopportate, però, finisce in rissa. Costa 1 azione.</p>
    <div class="lista-cand">${cadettiVivi().map(([id]) => schedaCadetto(id, 'Allenati')).join('')}</div>
    <button class="btn secondario" data-a="esci">Esci</button>`, b => {
    b.querySelector('[data-a=esci]').onclick = chiudiFinestra;
    b.querySelectorAll('.scegli').forEach(x => x.onclick = () => {
      const id = x.dataset.id, r = gioco.rapporti[id], nome = PERSONAGGI[id].nome.split(' ')[0];
      usaAzione();
      const gCon = Math.round(3 + Math.random() * 4 + (r.sim >= 60 ? 2 : 0));
      r.con = clamp(r.con + gCon, 0, 100);
      if (r.sim < 30 && Math.random() < 0.5) { r.sim = clamp(r.sim - 4, 0, 100); toast(`Con ${nome} finisce quasi in rissa. Però la connessione sale.`, 'neg'); }
      else { r.sim = clamp(r.sim + 3, 0, 100); toast(`Buon allenamento con ${nome}. Vi capite meglio.`, 'pos'); }
      chiudiFinestra();
    });
  });
}

// ---------- simulatore ----------
function apriSimulatore() {
  finestra(`<h2>Capsula del simulatore</h2>
    <p>Esegui il test di compatibilità, poi scegli con chi entrare. Il simulatore occupa il resto della giornata. Qui non si muore.</p>
    <button class="btn" data-a="test">Esegui test di compatibilità</button>
    <div class="lista-cand">${cadettiVivi().map(([id]) => schedaCadetto(id, 'Copilota')).join('')}</div>
    <button class="btn secondario" data-a="esci">Esci</button>`, b => {
    b.querySelector('[data-a=esci]').onclick = chiudiFinestra;
    b.querySelector('[data-a=test]').onclick = () => {
      for (const [id] of cadettiVivi()) gioco.rapporti[id].testato = true;
      salva(); toast('Test di compatibilità completato.', 'pos'); apriSimulatore();
    };
    b.querySelectorAll('.scegli').forEach(x => x.onclick = () => { $('#generico').classList.remove('vis'); combatti(x.dataset.id, { simulazione: true }); });
  });
}

function combatti(id, extra) {
  const r = gioco.rapporti[id], p = PERSONAGGI[id];
  mostra('combattimento');
  cambiaScena(new Combattimento(renderer, {
    copilota: { id, nome: p.nome, connessione: r.con, simpatia: r.sim },
    ...extra,
    onFine: ris => extra.reale ? risultatiMissione(id, ris, extra) : risultatiSimulazione(id, ris)
  }));
  base = null;
}

function aggiornaRapporto(id, ris) {
  const r = gioco.rapporti[id];
  for (const k of ['eroe', 'gloria', 'traditore']) gioco.carriera[k] += ris.carriera[k];
  r.sim = clamp(r.sim + ris.copilota.sim, 0, 100);
  r.con = clamp(r.con + ris.copilota.con, 0, 100);
  r.sospetto = clamp(r.sospetto + ris.copilota.sospetto, 0, 100);
}

function commentiCopilota(id, ris, commenti) {
  const nome = PERSONAGGI[id].nome.split(' ')[0], r = gioco.rapporti[id];
  if (ris.sganciato > 0) commenti.push([nome, r.sospetto > 30 ? "Ti sei staccato apposta. L'ho sentito nella testa. Perché?" : 'Il Drift è saltato... strano. Problemi tecnici?']);
  else if (ris.sincroniaMax >= 100) commenti.push([nome, 'Quando siamo arrivati al massimo... ti ho sentito. Davvero.']);
}

function mostraRisultati(titolo, ok, ris, commenti, extraDati, avanti) {
  $('#ris-titolo').textContent = titolo;
  $('#ris-titolo').className = ok ? 'ok' : 'ko';
  $('#ris-dati').innerHTML = `
    <div><span>Durata</span><b>${ris.tempo} s</b></div>
    <div><span>Sincronia massima</span><b>${ris.sincroniaMax}%</b></div>
    <div><span>Danni alla città</span><b>${ris.citta}%</b></div>
    <div><span>Artigli spezzati</span><b>${ris.artigliRotti}/2</b></div>
    <div><span>Schivate perfette</span><b>${ris.schivate}</b></div>
    <div><span>Colpi subiti</span><b>${ris.colpiSubiti}</b></div>${extraDati || ''}`;
  $('#ris-commenti').innerHTML = commenti.map(([n, t]) => n ? `<p><b>${n}:</b> ${t}</p>` : `<p class="nota">${t}</p>`).join('');
  $('#risultati').classList.add('vis');
  $('#ris-continua').onclick = () => { $('#risultati').classList.remove('vis'); avanti(); };
  salva();
}

function risultatiSimulazione(id, ris) {
  aggiornaRapporto(id, ris);
  if (ris.vittoria) gioco.vittorieSim++;
  gioco.simulazioni.push({ giorno: gioco.giorno, copilota: id, vittoria: ris.vittoria, citta: ris.citta });
  const commenti = [];
  if (ris.vittoria) {
    if (ris.citta < 25) commenti.push(['Marisol', 'Città quasi intatta. Così si combatte, ' + genere('{cadetto|cadetta}') + '.']);
    else if (ris.citta > 60) commenti.push(['Marisol', 'Hai vinto. E hai raso al suolo mezzo quartiere. In una missione vera, sono famiglie.']);
    if (ris.plasma > 0) commenti.push(['Gus', ris.plasma > 1 ? 'Due colpi al plasma in un simulatore? Ti piace il botto, eh.' : 'Bel colpo al plasma. Occhio a dove miri.']);
  } else commenti.push(['Marisol', 'Robot distrutto. In una missione vera saresti morto. Di nuovo, domani.']);
  commentiCopilota(id, ris, commenti);
  sbloccaRicordo(id, ris, commenti);
  const diploma = gioco.fase === 'accademia' && gioco.vittorieSim >= VITTORIE_DIPLOMA;
  if (gioco.fase === 'accademia') commenti.push(['', `Simulazioni vinte: ${Math.min(gioco.vittorieSim, VITTORIE_DIPLOMA)}/${VITTORIE_DIPLOMA}`]);
  mostraRisultati(ris.vittoria ? 'SIMULAZIONE SUPERATA' : 'SIMULAZIONE FALLITA', ris.vittoria, ris, commenti, '', () => {
    nuovoGiorno(); vaiBase();
    if (diploma) setTimeout(cerimoniaDiploma, 400);
    else controllaSospetto();
  });
}

// ---------- diploma ----------
function cerimoniaDiploma() {
  for (const [id] of cadettiVivi()) gioco.rapporti[id].testato = true;
  finestra(`<h2>Diploma</h2>
    <div class="discorso">${ritrattoHtml('marisol')}<p><b>Marisol:</b> ${genere("Tre simulazioni vinte. Da oggi non sei più {un cadetto|una cadetta}: sei {un pilota|una pilota}. Ti assegniamo Martello, il robot di Gus. Ora scegli il tuo copilota. Pensaci bene: è la persona che avrai nella testa ogni volta che il mare si apre.")}</p></div>
    <div class="lista-cand">${cadettiVivi().map(([id]) => schedaCadetto(id, 'Scegli')).join('')}</div>`, b => {
    b.querySelectorAll('.scegli').forEach(x => x.onclick = () => {
      gioco.fase = 'pilota'; gioco.copilota = x.dataset.id; gioco.fondi = 200; gioco.allarme = true; Audio.allarme();
      chiudiFinestra();
      toast(`${PERSONAGGI[x.dataset.id].nome.split(' ')[0]} è il tuo copilota. Suona l'allarme: vai in sala comando!`, 'pos');
      vaiBase();
    });
  });
}

// ---------- sala comando e missioni ----------
function apriComando() {
  if (gioco.fase === 'accademia') {
    dialogo('junho', { inizio: 'a', nodi: { a: { testo: `Le missioni vere sono per i piloti diplomati. Vinci ${VITTORIE_DIPLOMA} simulazioni e ne riparliamo. Sei a ${gioco.vittorieSim}.`, scelte: [{ t: 'Ricevuto.', fine: true }] } } });
    return;
  }
  if (!gioco.copilota) { scegliNuovoCopilota(); return; }
  if (!gioco.allarme) {
    dialogo('junho', { inizio: 'a', nodi: { a: { testo: 'Nessun allarme. Il mare è calmo. Riposa, allenati, passa da Gus a sistemare il robot.', scelte: [{ t: 'Ricevuto.', fine: true }] } } });
    return;
  }
  if (!gioco.missioneCorrente && gioco.kaijuAbbattuti >= KAIJU_PER_FINALE) {
    gioco.missioneCorrente = { finale: true, categoria: 5, nomeKaiju: 'Il Guardiano', citta: 'la Faglia' };
  }
  if (!gioco.missioneCorrente) {
    const n = gioco.missioni.length;
    gioco.missioneCorrente = {
      categoria: Math.min(4, 1 + Math.floor(n / 2)),
      nomeKaiju: NOMI_KAIJU[(gioco.giorno * 7 + n) % NOMI_KAIJU.length],
      citta: CITTA[(gioco.giorno * 3 + n) % CITTA.length]
    };
  }
  const m = gioco.missioneCorrente, cop = PERSONAGGI[gioco.copilota];
  finestra(`<h2>Allarme kaiju</h2>
    ${m.finale
      ? `<div class="discorso">${ritrattoHtml('okonkwo')}<p><b>Okonkwo:</b> Operazione Faglia. Hana ha trovato il modo: una carica al plasma nel cuore della ferita la chiude per sempre. Ma a guardia c'è qualcosa di mai visto. Categoria V. Lo chiamiamo <b>il Guardiano</b>. Questa volta non difendi una città. Le difendi tutte.</p></div>`
      : `<div class="discorso">${ritrattoHtml('junho')}<p><b>Jun-ho:</b> Kaiju categoria ${['I', 'II', 'III', 'IV'][m.categoria - 1]}, nome in codice <b>${m.nomeKaiju}</b>. Rotta su <b>${m.citta}</b>. Tempo stimato all'impatto: venti minuti.</p></div>`}
    <div class="ris-dati">
      <div><span>Robot</span><b>${gioco.robot.hp}%</b></div>
      <div><span>Copilota</span><b>${cop.nome.split(' ')[0]} · ${fascia(gioco.rapporti[gioco.copilota].con)}</b></div>
      <div><span>Pugni / Corazza / Reattore</span><b>${gioco.robot.pugni} / ${gioco.robot.corazza} / ${gioco.robot.reattore}</b></div>
      <div><span>Fondi</span><b>${gioco.fondi}</b></div>
    </div>
    ${gioco.robot.hp < 50 ? '<p class="avviso-testo">Il robot è messo male. Gus può ripararlo, ma il kaiju non aspetta.</p>' : ''}
    <p class="avviso-testo">Questa è una missione vera: se il robot cade con te dentro, è la fine.</p>
    <div class="riga-btn"><button class="btn secondario" data-a="no">Non ancora</button><button class="btn primario" data-a="si">Lancia il robot</button></div>`, b => {
    b.querySelector('[data-a=no]').onclick = chiudiFinestra;
    b.querySelector('[data-a=si]').onclick = () => {
      $('#generico').classList.remove('vis');
      Audio.allarme();
      combatti(gioco.copilota, { reale: true, finale: !!m.finale, categoria: m.categoria, nomeKaiju: m.nomeKaiju, hp: gioco.robot.hp,
        potenziamenti: { pugni: gioco.robot.pugni, corazza: gioco.robot.corazza, reattore: gioco.robot.reattore } });
    };
  });
}

function scegliNuovoCopilota() {
  finestra(`<h2>Nuovo copilota</h2><p>Martello non si pilota da soli. Scegli chi salirà con te.</p>
    <div class="lista-cand">${cadettiVivi().map(([id]) => schedaCadetto(id, 'Scegli')).join('')}</div>
    <button class="btn secondario" data-a="esci">Esci</button>`, b => {
    b.querySelector('[data-a=esci]').onclick = chiudiFinestra;
    b.querySelectorAll('.scegli').forEach(x => x.onclick = () => { gioco.copilota = x.dataset.id; chiudiFinestra(); toast('Nuovo copilota assegnato.', 'pos'); });
  });
}

function risultatiMissione(id, ris, m) {
  const nome = PERSONAGGI[id].nome.split(' ')[0];
  if (ris.morto) {
    gameOver('Il robot è affondato', `${gioco.giocatore.nome} e ${nome} sono caduti a ${gioco.missioneCorrente.citta}, contro ${m.nomeKaiju}. Il mare non restituisce i piloti.`);
    return;
  }
  aggiornaRapporto(id, ris);
  const commenti = [];
  let guadagno = 0;
  if (ris.vittoria) {
    gioco.kaijuAbbattuti++;
    guadagno = Math.max(50, 200 + m.categoria * 60 - ris.citta * 2 + ris.plasma * 30 + (ris.tempo < 70 ? 50 : 0));
    gioco.robot.hp = ris.hpFinale;
    if (ris.citta < 25) commenti.push(['Okonkwo', `${m.nomeKaiju} abbattuto e ${gioco.missioneCorrente.citta} quasi intatta. Questo è il motivo per cui esistiamo.`]);
    else if (ris.citta > 60) commenti.push(['Victoria', `Complimenti per la vittoria. Le mando il conto dei quartieri di ${gioco.missioneCorrente.citta}. Il Consiglio ne parlerà.`]);
    if (ris.plasma > 0) commenti.push(['Gus', 'Le telecamere dei telegiornali hanno ripreso il colpo al plasma. Gli sponsor impazziscono.']);
  } else if (ris.espulso) {
    gioco.robot.hp = 5;
    commenti.push(['Jun-ho', 'Capsule recuperate in mare. Martello è un rottame, ma Gus giura che lo rimette in piedi.']);
    if (!ris.copilotaSalvo) {
      gioco.morti.push(id); gioco.copilota = null;
      commenti.push(['Yusuf', `La capsula di ${nome} non si è staccata in tempo. Mi dispiace. Abbiamo fatto tutto il possibile.`]);
    }
    commenti.push(['Victoria', `${gioco.missioneCorrente.citta} è stata evacuata in ritardo. Il Consiglio vuole spiegazioni.`]);
  }
  if (ris.vittoria || ris.copilotaSalvo) { commentiCopilota(id, ris, commenti); sbloccaRicordo(id, ris, commenti); }
  if (ris.colpiSubiti >= 4) { gioco.ferito = true; commenti.push(['Yusuf', 'Costole incrinate e una commozione leggera. Domani ti voglio a riposo: una sola azione.']); }
  if (gioco.copilota === id && gioco.rapporti[id].sim < 20) {
    gioco.ritirati.push(id); gioco.copilota = null;
    commenti.push([nome, 'Ho chiesto il trasferimento. Non riesco più a stare nella tua testa. Mi dispiace.']);
  }
  if (m.finale && ris.vittoria) { gioco.missioni.push({ giorno: gioco.giorno, finale: true }); salva(); setTimeout(() => sceltaFinale(id, ris), 300); return; }
  gioco.fondi += guadagno;
  gioco.missioni.push({ giorno: gioco.giorno, ...gioco.missioneCorrente, vittoria: ris.vittoria, citta: ris.citta, copilota: id });
  gioco.missioneCorrente = null; gioco.allarme = false; gioco.azioni = 0;
  const extra = `<div><span>Fondi guadagnati</span><b>${guadagno}</b></div><div><span>Stato del robot</span><b>${gioco.robot.hp}%</b></div>`;
  mostraRisultati(ris.vittoria ? 'KAIJU ABBATTUTO' : 'ESPULSIONE', ris.vittoria, ris, commenti, extra, () => {
    vaiBase(); aggiornaInfo();
    if (!ris.copilotaSalvo) toast(`${nome} è caduto in missione.`, 'neg');
    controllaSospetto();
  });
}

// ---------- officina di Gus ----------
const COSTO_RIPARAZIONE = 60;
const POTENZIAMENTI = {
  pugni: { nome: 'Pugni pneumatici', desc: '+15% danni a ogni livello' },
  corazza: { nome: 'Corazza a strati', desc: '-12% danni subiti a ogni livello' },
  reattore: { nome: 'Reattore al plasma', desc: 'Sincronia più rapida e plasma più potente' }
};
function apriOfficina() {
  const R = gioco.robot;
  const costo = k => 150 * (R[k] + 1);
  finestra(`<h2>Officina di Gus</h2>
    <div class="discorso">${ritrattoHtml('gus')}<p><b>Gus:</b> ${R.hp < 50 ? 'Guarda come me l\'hai ridotto, Martello...' : 'Martello è in forma. Vuoi farlo diventare una bestia?'}</p></div>
    <div class="ris-dati"><div><span>Fondi</span><b>${gioco.fondi}</b></div><div><span>Robot</span><b>${R.hp}%</b></div></div>
    <div class="officina">
      <div class="voce"><div><b>Riparazione</b><small>+25% integrità</small></div>
        <button class="scegli" data-k="ripara" ${R.hp >= 100 || gioco.fondi < COSTO_RIPARAZIONE ? 'disabled' : ''}>${COSTO_RIPARAZIONE}</button></div>
      ${Object.entries(POTENZIAMENTI).map(([k, v]) => `<div class="voce"><div><b>${v.nome} · liv. ${R[k]}/3</b><small>${v.desc}</small></div>
        <button class="scegli" data-k="${k}" ${R[k] >= 3 || gioco.fondi < costo(k) ? 'disabled' : ''}>${R[k] >= 3 ? 'MAX' : costo(k)}</button></div>`).join('')}
    </div>
    <button class="btn secondario" data-a="esci">Esci</button>`, b => {
    b.querySelector('[data-a=esci]').onclick = chiudiFinestra;
    b.querySelectorAll('.scegli').forEach(x => x.onclick = () => {
      const k = x.dataset.k;
      if (k === 'ripara') { gioco.fondi -= COSTO_RIPARAZIONE; R.hp = Math.min(100, R.hp + 25); }
      else { gioco.fondi -= costo(k); R[k]++; }
      salva(); apriOfficina();
    });
  });
}

// ---------- il copilota ha visto troppo ----------
function controllaSospetto() {
  const id = gioco.copilota;
  if (!id || gioco.complice === id) return;
  const r = gioco.rapporti[id];
  if (r.sospetto < 60) return;
  const nome = PERSONAGGI[id].nome.split(' ')[0];
  setTimeout(() => dialogo(id, { inizio: 'a', nodi: {
    a: { testo: "Dobbiamo parlare. Nel Drift ho visto cose. Un uomo incappucciato. Una promessa. Ti sei staccato apposta, più di una volta. Dimmi che mi sbaglio.",
         scelte: [
           { t: 'Hai ragione. Ho sbagliato. Aiutami a uscirne.', esegui: () => {
               gioco.carriera.traditore = 0; gioco.patto = false; gioco.carriera.eroe += 3; r.sospetto = 0; r.sim = clamp(r.sim - 10, 0, 100);
               salva(); toast(`${nome} ti crede. Inizia la tua redenzione.`, 'pos'); if (base) base.pausa = false; } },
           { t: 'Non dirlo a nessuno. Ti prego.', esegui: () => {
               if (r.sim >= 60) { gioco.complice = id; r.sospetto = 0; gioco.carriera.traditore += 2; salva(); toast(`${nome} tace. Ora siete in due a portare il segreto.`, 'neg'); if (base) base.pausa = false; }
               else gameOver('Processo per tradimento', `${nome} ti ha denunciato al comandante Okonkwo. Il Consiglio ti ha giudicato per collaborazione con il culto della Faglia. La tua carriera di pilota finisce qui.`); } },
           { t: 'Ti sbagli. Il Drift ti ha confuso.', esegui: () => {
               if (Math.random() < r.sim / 100 * 0.7) { r.sospetto = 40; salva(); toast(`${nome} non è convinto, ma per ora lascia stare.`); if (base) base.pausa = false; }
               else gameOver('Processo per tradimento', `${nome} non ti ha creduto e ha portato i registri del Drift al comandante. Il Consiglio ti ha giudicato per tradimento.`); } }
         ] } } }), 600);
}

// ---------- ricordi del Drift ----------
function sbloccaRicordo(id, ris, commenti) {
  const r = gioco.rapporti[id], lista = RICORDI[id];
  if (!lista || ris.sincroniaMax < 80 || r.ricordi >= lista.length) return;
  commenti.push(['Nel Drift hai visto', lista[r.ricordi]]);
  r.ricordi++;
  r.con = clamp(r.con + 3, 0, 100);
}

function apriRicordi() {
  const conRicordi = Object.keys(RICORDI).filter(id => gioco.rapporti[id].ricordi > 0);
  finestra(`<h2>Ricordi del Drift</h2>
    <p>Frammenti di vita dei tuoi copiloti, visti nella loro testa quando la sincronia supera l'80%.</p>
    ${conRicordi.length ? conRicordi.map(id => `<div class="discorso">${ritrattoHtml(id)}<div><b>${PERSONAGGI[id].nome}</b>
      ${RICORDI[id].slice(0, gioco.rapporti[id].ricordi).map(t => `<p class="ricordo">${t}</p>`).join('')}
      ${gioco.rapporti[id].ricordi < RICORDI[id].length ? '<p class="ricordo ignoto">...</p>' : ''}</div></div>`).join('')
      : '<p class="ricordo ignoto">Nessun ricordo ancora. Combatti con un copilota e porta la sincronia oltre l\'80%.</p>'}
    <button class="btn secondario" data-a="esci">Chiudi</button>`, b => { b.querySelector('[data-a=esci]').onclick = chiudiFinestra; });
}

// ---------- Operazione Faglia: i finali ----------
function sceltaFinale(id, ris) {
  mostra(''); $('#risultati').classList.remove('vis');
  if (gioco.patto) {
    dialogo('predicatore', { inizio: 'a', nodi: { a: {
      testo: "Il Guardiano è caduto. La carica è pronta, il tuo dito è sul pulsante. Ma io sono nella tua testa, pilota. Ricordi la promessa? Lascia andare il Drift. Lascia aperta la porta.",
      scelte: [
        { t: 'Chiudi la Faglia.', esegui: () => finale(gioco.carriera.traditore > 8 ? 'redento' : via(), id, ris) },
        { t: 'Lascia aperta la Faglia.', esegui: () => finale('traditore', id, ris) }
      ] } } });
  } else finale(via(), id, ris);
}

function via() {
  const c = gioco.carriera;
  return c.gloria > c.eroe ? 'gloria' : 'eroe';
}

const FINALI = {
  eroe: { titolo: 'La Faglia è chiusa', testo: n => `La carica esplode nel cuore della ferita e il mare torna buio. Per la prima volta da vent'anni, nessuna sirena. Nelle città che hai difeso nessuno conosce il tuo nome, ma i bambini giocano sulle spiagge. Quando ti chiedono chi ha chiuso la Faglia, ${n} risponde per te: "Qualcuno che metteva la città prima di tutto."` },
  gloria: { titolo: 'La leggenda della Faglia', testo: n => `La carica al plasma illumina l'oceano fino all'orizzonte, e le telecamere riprendono tutto. Il tuo volto è sui manifesti di ogni città costiera, gli sponsor si contendono il tuo nome. Victoria Ashcombe ti stringe la mano davanti ai giornalisti, poi ti consegna il conto dei quartieri distrutti. ${n} ride: "Ne è valsa la pena?"` },
  traditore: { titolo: 'La porta resta aperta', testo: n => `Lasci andare il Drift. La carica non esplode. Dal fondo sale una luce blu, poi un'altra, poi cento. Nelle cuffie Jun-ho urla il tuo nome. Il Predicatore sorride nella tua testa: il vecchio mondo ha smesso di resistere. ${n} ti guarda dall'altra capsula e capisce tutto, troppo tardi.` },
  redento: { titolo: 'Redenzione', testo: n => `Il Predicatore urla nella tua testa, ma tu premi il pulsante. La Faglia si chiude e la sua voce si spegne con lei. Hai fatto patti oscuri, hai mentito, ti sei staccato quando non dovevi. Ma all'ultimo istante hai scelto il mondo. ${n} ti stringe la mano nella capsula: "Lo sapevo che saresti tornato."` }
};

function finale(tipo, id, ris) {
  Audio.musica(false);
  if (tipo === 'traditore') Audio.sconfitta(); else Audio.vittoria();
  const nome = PERSONAGGI[id].nome.split(' ')[0];
  const f = FINALI[tipo];
  const complice = gioco.complice === id && tipo !== 'traditore' ? `<p>Il segreto che ${nome} ha custodito per te resterà sepolto con la Faglia.</p>` : '';
  try { localStorage.removeItem(CHIAVE); } catch (e) { /* niente */ }
  cambiaScena(new Combattimento(renderer, { demo: true })); base = null;
  finestra(`<h2 class="${tipo === 'traditore' ? 'ko' : 'ok'}">${f.titolo}</h2><p class="testo-finale">${genere(f.testo(nome))}</p>${complice}
    <div class="ris-dati">
      <div><span>Pilota</span><b>${gioco.giocatore.nome}</b></div>
      <div><span>Copilota</span><b>${PERSONAGGI[id].nome}</b></div>
      <div><span>Giorni</span><b>${gioco.giorno}</b></div>
      <div><span>Kaiju abbattuti</span><b>${gioco.kaijuAbbattuti}</b></div>
      <div><span>Compagni caduti</span><b>${gioco.morti.length}</b></div>
      <div><span>Finale</span><b>${f.titolo}</b></div>
    </div>
    <p class="avviso-testo">Campagna conclusa. Ci sono altri finali da scoprire.</p>
    <button class="btn primario" data-a="fine">Torna al titolo</button>`, b => {
    b.querySelector('[data-a=fine]').onclick = () => { chiudiFinestra(); gioco = null; titolo_(); };
  });
}

// ---------- fine della partita ----------
function gameOver(titolo, testo) {
  Audio.sconfitta();
  const c = gioco.carriera;
  const via = c.traditore > Math.max(c.eroe, c.gloria) ? 'Traditore' : c.gloria > c.eroe ? 'In cerca di gloria' : 'Eroe';
  try { localStorage.removeItem(CHIAVE); } catch (e) { /* niente */ }
  $('#dialogo').classList.remove('vis'); $('#risultati').classList.remove('vis');
  mostra('');
  cambiaScena(new Combattimento(renderer, { demo: true })); base = null;
  finestra(`<h2 class="ko">${titolo}</h2><p>${testo}</p>
    <div class="ris-dati">
      <div><span>Pilota</span><b>${gioco.giocatore.nome}</b></div>
      <div><span>Giorni vissuti</span><b>${gioco.giorno}</b></div>
      <div><span>Kaiju abbattuti</span><b>${gioco.kaijuAbbattuti}</b></div>
      <div><span>Che pilota sei stato</span><b>${via}</b></div>
    </div>
    <p class="avviso-testo">La morte è definitiva: il salvataggio è stato cancellato.</p>
    <button class="btn primario" data-a="fine">Torna al titolo</button>`, b => {
    b.querySelector('[data-a=fine]').onclick = () => { chiudiFinestra(); gioco = null; titolo_(); };
  });
}

// ---------- audio ----------
const btnAudio = $('#btn-audio');
const iconaAudio = () => { btnAudio.innerHTML = Audio.muto ? ICONE.muto : ICONE.audio; };
btnAudio.onclick = () => { Audio.alterna(); iconaAudio(); };
iconaAudio();

// ---------- menu in gioco ----------
$('#btn-menu').onclick = () => { if (confirm('Tornare al menu principale? La partita è salvata.')) { salva(); titolo(); } };

// ---------- PWA ----------
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

// strumenti di test: aggiungi ?debug all'indirizzo
if (location.search.includes('debug')) window.RIFTFALL = { get gioco() { return gioco; }, apriSimulatore, parla, punto, cerimoniaDiploma, apriOfficina, sceltaFinale, apriRicordi, apriComando, nuovoGiorno, gameOver, get scena() { return scenaAttiva; } };

titolo();
