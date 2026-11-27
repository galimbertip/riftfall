// ============================================================
//  RIFTFALL — GPverse · avvio e flusso del gioco
// ============================================================
import * as THREE from 'three';
import { VERSIONE, STORIA_VERSIONI } from './version.js';
import { PERSONAGGI, DIALOGHI, BATTUTE_RIPETUTE, PASSATI } from './data.js';
import { creaFigura } from './figure.js';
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

let ultimo = performance.now();
function ciclo(t) {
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
  const rapporti = {};
  for (const [id, p] of Object.entries(PERSONAGGI)) {
    rapporti[id] = { sim: p.simpatia ?? 50, con: p.connessione ?? 0, parlato: false, testato: false, sospetto: 0 };
  }
  return { versione: VERSIONE, giocatore, giorno: 1, rapporti, carriera: { eroe: 0, gloria: 0, traditore: 0 }, simulazioni: [], copilota: null };
}

// testo al maschile/femminile: "{pronto|pronta}"
const genere = t => t.replace(/\{([^|}]*)\|([^}]*)\}/g, (_, m, f) => (gioco && gioco.giocatore.aspetto.sesso === 'f' ? f : m));

// ---------- schermate ----------
function mostra(id) { document.querySelectorAll('.schermata').forEach(s => s.classList.toggle('attiva', s.id === id)); }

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
$('#btn-continua').onclick = () => { gioco = carica(); if (gioco) vaiBase(); };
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
    this.scene.background = new THREE.Color('#0a0e15');
    this.camera = new THREE.PerspectiveCamera(35, innerWidth / innerHeight, 0.1, 100);
    this.scene.add(new THREE.HemisphereLight('#a6c4ff', '#3a2a1a', 2.2));
    const k = new THREE.DirectionalLight('#cfe8ff', 3); k.position.set(-3, 4, 4); this.scene.add(k);
    const r = new THREE.DirectionalLight('#ff8a3c', 3); r.position.set(3, 3, -3); this.scene.add(r);
    const piatt = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.2, 0.12, 40), new THREE.MeshStandardMaterial({ color: '#1b2230', metalness: 0.7, roughness: 0.3 }));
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
function vaiBase() {
  mostra('gioco');
  base = new Base(renderer, gioco.giocatore, { onParla: parla, onSimulatore: apriSimulatore, statoGioco: () => gioco });
  cambiaScena(base);
}

// ---------- dialoghi ----------
function ritrattoHtml(id) {
  const p = PERSONAGGI[id];
  const n = String(p.ritratto).padStart(2, '0');
  const iniziali = p.nome.split(' ').map(x => x[0]).slice(0, 2).join('');
  return `<div class="ritratto" data-iniziali="${iniziali}"><img src="ritratti/ritratto_${n}.jpg" alt="" onerror="this.remove()"></div>`;
}

function parla(id) {
  const r = gioco.rapporti[id];
  base.pausa = true;
  const box = $('#dialogo'); box.classList.add('vis');
  const p = PERSONAGGI[id];
  $('#dlg-ritratto').innerHTML = ritrattoHtml(id);
  $('#dlg-nome').textContent = p.nome;
  $('#dlg-ruolo').textContent = p.ruolo;
  const chiudi = () => { box.classList.remove('vis'); base.pausa = false; salva(); };

  if (r.parlato) {
    $('#dlg-testo').textContent = genere(BATTUTE_RIPETUTE[id]);
    $('#dlg-scelte').innerHTML = '<button>Ciao.</button>';
    $('#dlg-scelte button').onclick = chiudi;
    return;
  }
  const d = DIALOGHI[id];
  const nodo = k => {
    const n = d.nodi[k];
    $('#dlg-testo').textContent = genere(n.testo);
    const sc = $('#dlg-scelte'); sc.innerHTML = '';
    n.scelte.forEach(s => {
      const b = document.createElement('button'); b.textContent = genere(s.t);
      b.onclick = () => {
        applica(id, s.eff);
        if (s.fine) { r.parlato = true; chiudi(); }
        else nodo(s.vai);
      };
      sc.appendChild(b);
    });
  };
  nodo(d.inizio);
}

function applica(id, eff = {}) {
  const r = gioco.rapporti[id];
  if (eff.sim) { r.sim = clamp(r.sim + eff.sim, 0, 100); reazione(id, eff.sim); }
  if (eff.con) r.con = clamp(r.con + eff.con, 0, 100);
  for (const k of ['eroe', 'gloria', 'traditore']) if (eff[k]) gioco.carriera[k] += eff[k];
}

function reazione(id, d) {
  const nome = PERSONAGGI[id].nome.split(' ')[0];
  const t = d >= 5 ? `${nome} ti apprezza.` : d > 0 ? `${nome} annuisce.` : d <= -5 ? `${nome} non ha gradito.` : `${nome} storce il naso.`;
  toast(t, d > 0 ? 'pos' : 'neg');
}

function toast(t, cls = '') {
  const e = document.createElement('div'); e.className = 'toast ' + cls; e.textContent = t;
  document.body.appendChild(e); setTimeout(() => e.remove(), 2200);
}

// ---------- simulatore: test di compatibilità e scelta copilota ----------
const fascia = v => v >= 70 ? 'Alta' : v >= 45 ? 'Media' : 'Bassa';
function apriSimulatore() {
  base.pausa = true;
  const box = $('#simulatore'); box.classList.add('vis');
  const disegna = () => {
    const cadetti = Object.entries(PERSONAGGI).filter(([, p]) => p.cadetto);
    $('#sim-lista').innerHTML = cadetti.map(([id, p]) => {
      const r = gioco.rapporti[id];
      const con = r.testato ? `<span class="val">${fascia(r.con)} · ${Math.round(r.con)}%</span>` : '<span class="val ignoto">da testare</span>';
      return `<div class="cand">
        ${ritrattoHtml(id)}
        <div class="cand-info"><b>${p.nome}</b>
          <div class="riga"><span>Simpatia</span><div class="mini"><i style="width:${r.sim}%"></i></div></div>
          <div class="riga"><span>Connessione</span>${con}</div>
        </div>
        <button data-id="${id}" class="scegli">Copilota</button></div>`;
    }).join('');
    $('#sim-lista').querySelectorAll('.scegli').forEach(b => b.onclick = () => avviaCombattimento(b.dataset.id));
  };
  $('#sim-test').onclick = () => {
    for (const [id, p] of Object.entries(PERSONAGGI)) if (p.cadetto) gioco.rapporti[id].testato = true;
    salva(); disegna(); toast('Test di compatibilità completato.', 'pos');
  };
  $('#sim-chiudi').onclick = () => { box.classList.remove('vis'); base.pausa = false; };
  disegna();
}

function avviaCombattimento(id) {
  $('#simulatore').classList.remove('vis');
  const r = gioco.rapporti[id], p = PERSONAGGI[id];
  gioco.copilota = id;
  mostra('combattimento');
  cambiaScena(new Combattimento(renderer, {
    simulazione: true,
    copilota: { id, nome: p.nome, connessione: r.con, simpatia: r.sim },
    onFine: ris => risultati(id, ris)
  }));
}

function risultati(id, ris) {
  const r = gioco.rapporti[id], p = PERSONAGGI[id], nome = p.nome.split(' ')[0];
  for (const k of ['eroe', 'gloria', 'traditore']) gioco.carriera[k] += ris.carriera[k];
  r.sim = clamp(r.sim + ris.copilota.sim, 0, 100);
  r.con = clamp(r.con + ris.copilota.con, 0, 100);
  r.sospetto = clamp(r.sospetto + ris.copilota.sospetto, 0, 100);
  gioco.simulazioni.push({ giorno: gioco.giorno, copilota: id, ...ris });

  const commenti = [];
  if (ris.vittoria) {
    if (ris.citta < 25) commenti.push(['Marisol', 'Città quasi intatta. Così si combatte, ' + genere('{cadetto|cadetta}') + '.']);
    else if (ris.citta > 60) commenti.push(['Marisol', 'Hai vinto. E hai raso al suolo mezzo quartiere. In una missione vera, sono famiglie.']);
    if (ris.plasma > 0) commenti.push(['Gus', ris.plasma > 1 ? 'Due colpi al plasma in un simulatore? Ti piace il botto, eh.' : 'Bel colpo al plasma. Occhio a dove miri.']);
  } else commenti.push(['Marisol', 'Robot distrutto. In una missione vera saresti morto. Di nuovo, domani.']);
  if (ris.sganciato > 0) commenti.push([nome, r.sospetto > 30 ? "Ti sei staccato apposta. L'ho sentito nella testa. Perché?" : 'Il Drift è saltato... strano. Problemi tecnici?']);
  else if (ris.sincroniaMax >= 100) commenti.push([nome, 'Quando siamo arrivati al massimo... ti ho sentito. Davvero.']);

  $('#ris-titolo').textContent = ris.vittoria ? 'SIMULAZIONE SUPERATA' : 'SIMULAZIONE FALLITA';
  $('#ris-titolo').className = ris.vittoria ? 'ok' : 'ko';
  $('#ris-dati').innerHTML = `
    <div><span>Durata</span><b>${ris.tempo} s</b></div>
    <div><span>Sincronia massima</span><b>${ris.sincroniaMax}%</b></div>
    <div><span>Danni alla città</span><b>${ris.citta}%</b></div>
    <div><span>Artigli spezzati</span><b>${ris.artigliRotti}/2</b></div>
    <div><span>Schivate perfette</span><b>${ris.schivate}</b></div>
    <div><span>Colpi subiti</span><b>${ris.colpiSubiti}</b></div>`;
  $('#ris-commenti').innerHTML = commenti.map(([n, t]) => `<p><b>${n}:</b> ${t}</p>`).join('');
  $('#risultati').classList.add('vis');
  $('#ris-continua').onclick = () => {
    $('#risultati').classList.remove('vis');
    gioco.giorno++;
    salva(); vaiBase();
    toast(`Giorno ${gioco.giorno} dell'accademia.`);
  };
  salva();
}

// ---------- menu in gioco ----------
$('#btn-menu').onclick = () => { if (confirm('Tornare al menu principale? La partita è salvata.')) { salva(); titolo(); } };

// ---------- PWA ----------
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

// strumenti di test: aggiungi ?debug all'indirizzo
if (location.search.includes('debug')) window.RIFTFALL = { get gioco() { return gioco; }, apriSimulatore, parla, get scena() { return scenaAttiva; } };

titolo();
