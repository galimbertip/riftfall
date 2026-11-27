// ============================================================
//  RIFTFALL — audio sintetizzato (nessun file esterno)
// ============================================================
let ctx = null, master = null, pioggiaNodo = null, musicaNodi = null;
let muto = false;
try { muto = localStorage.getItem('riftfall_muto') === '1'; } catch (e) { /* niente */ }

function avvia() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  ctx = new AC();
  master = ctx.createGain(); master.gain.value = muto ? 0 : 0.7; master.connect(ctx.destination);
  return true;
}
// il browser vuole un gesto dell'utente prima di suonare
addEventListener('pointerdown', avvia, { once: false, passive: true });
addEventListener('keydown', avvia, { passive: true });

function rumore(sec) {
  const b = ctx.createBuffer(1, ctx.sampleRate * sec, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
}

function inviluppo(nodo, t, att, dec, vol) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + att);
  g.gain.exponentialRampToValueAtTime(0.0001, t + att + dec);
  nodo.connect(g); g.connect(master);
  return g;
}

function tono(tipo, f0, f1, dur, vol, att = 0.005) {
  if (!avvia()) return;
  const t = ctx.currentTime, o = ctx.createOscillator();
  o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  inviluppo(o, t, att, dur, vol); o.start(t); o.stop(t + att + dur + 0.05);
}

function soffio(dur, freq, q, vol, tipo = 'lowpass', f1) {
  if (!avvia()) return;
  const t = ctx.currentTime, s = ctx.createBufferSource(); s.buffer = rumore(dur + 0.1);
  const f = ctx.createBiquadFilter(); f.type = tipo; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
  if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  s.connect(f); inviluppo(f, t, 0.01, dur, vol); s.start(t); s.stop(t + dur + 0.1);
}

export const Audio = {
  get muto() { return muto; },
  alterna() {
    muto = !muto;
    try { localStorage.setItem('riftfall_muto', muto ? '1' : '0'); } catch (e) { /* niente */ }
    if (avvia()) master.gain.setTargetAtTime(muto ? 0 : 0.7, ctx.currentTime, 0.05);
    return muto;
  },
  pugno() { tono('sine', 140, 45, 0.18, 0.9); soffio(0.08, 900, 1, 0.35); },
  colpoSubito() { tono('sine', 90, 30, 0.45, 1); soffio(0.35, 600, 0.7, 0.7); tono('square', 220, 160, 0.25, 0.12); },
  parata() { tono('triangle', 880, 620, 0.25, 0.25); tono('sine', 120, 60, 0.15, 0.5); },
  schiva() { soffio(0.25, 400, 2, 0.35, 'bandpass', 1800); },
  ruggito(lungo = false) {
    if (!avvia()) return;
    const d = lungo ? 1.8 : 0.9, t = ctx.currentTime;
    const o = ctx.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(lungo ? 120 : 160, t); o.frequency.exponentialRampToValueAtTime(lungo ? 45 : 70, t + d);
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 700; f.Q.value = 6;
    o.connect(f); inviluppo(f, t, 0.08, d, 0.35); o.start(t); o.stop(t + d + 0.2);
    soffio(d, 300, 1, 0.3);
  },
  acido() { soffio(0.6, 2500, 3, 0.3, 'bandpass', 600); },
  plasma() { tono('sawtooth', 120, 1400, 0.6, 0.25, 0.02); soffio(0.9, 3000, 0.5, 0.5, 'lowpass', 200); tono('sine', 60, 30, 1, 0.9); },
  allarme() { [0, 0.45, 0.9].forEach(dt => setTimeout(() => { tono('square', 660, 660, 0.18, 0.12); setTimeout(() => tono('square', 440, 440, 0.18, 0.12), 200); }, dt * 1000)); },
  clic() { tono('sine', 1200, 900, 0.05, 0.12); },
  vittoria() { [262, 330, 392, 523].forEach((f, i) => setTimeout(() => tono('triangle', f, f, 0.5, 0.2), i * 140)); },
  sconfitta() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tono('triangle', f, f * 0.98, 0.6, 0.18), i * 220)); },

  pioggia(on) {
    if (!avvia()) return;
    if (on && !pioggiaNodo) {
      const s = ctx.createBufferSource(); s.buffer = rumore(3); s.loop = true;
      const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 1200;
      const g = ctx.createGain(); g.gain.value = 0.08;
      s.connect(f); f.connect(g); g.connect(master); s.start();
      pioggiaNodo = { s, g };
    } else if (!on && pioggiaNodo) {
      pioggiaNodo.g.gain.setTargetAtTime(0, ctx.currentTime, 0.3);
      const s = pioggiaNodo.s; setTimeout(() => s.stop(), 1500); pioggiaNodo = null;
    }
  },

  // sottofondo cupo per il combattimento: due onde detunate filtrate + battito
  musica(on) {
    if (!avvia()) return;
    if (on && !musicaNodi) {
      const g = ctx.createGain(); g.gain.value = 0; g.connect(master);
      g.gain.setTargetAtTime(0.12, ctx.currentTime, 1);
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 380; f.connect(g);
      const osc = [55, 55.4, 82.4].map(fr => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = fr; o.connect(f); o.start(); return o; });
      const lfo = ctx.createOscillator(); lfo.frequency.value = 0.15; const lg = ctx.createGain(); lg.gain.value = 180;
      lfo.connect(lg); lg.connect(f.frequency); lfo.start();
      const battito = setInterval(() => { if (!muto) tono('sine', 70, 40, 0.25, 0.35); }, 900);
      musicaNodi = { g, osc, lfo, battito };
    } else if (!on && musicaNodi) {
      const m = musicaNodi; musicaNodi = null;
      clearInterval(m.battito);
      m.g.gain.setTargetAtTime(0, ctx.currentTime, 0.4);
      setTimeout(() => { m.osc.forEach(o => o.stop()); m.lfo.stop(); }, 2000);
    }
  }
};
