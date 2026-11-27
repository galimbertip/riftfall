// ============================================================
//  RIFTFALL — GPverse
//  Versionamento: V.major.minor.patch
//  Ogni modifica al gioco aggiunge una voce in CIMA a STORIA_VERSIONI
//  e aggiorna VERSIONE. La stessa storia è in CHANGELOG.md.
// ============================================================

export const VERSIONE = 'V.0.1.1';

export const STORIA_VERSIONI = [
  {
    versione: 'V.0.1.1',
    data: '2026-11-27',
    note: [
      'Aggiunti i 16 ritratti dei personaggi generati con Arena (cadetti, staff, Consiglio e il Predicatore).',
      'Ritratti più grandi nei dialoghi e nella scelta del copilota.'
    ]
  },
  {
    versione: 'V.0.1.0',
    data: '2026-11-26',
    note: [
      'Prima versione giocabile di RIFTFALL, marchio GPverse.',
      'Creazione del personaggio: sesso, età, altezza, corporatura, pelle, capelli, nome e passato.',
      "Accademia in 3D leggero: cammini nell'hangar in terza persona e parli con cadetti e staff.",
      'Dialoghi a scelta che cambiano simpatia e connessione neurale (valori separati).',
      'Test di compatibilità: scegli il copilota per il primo simulatore.',
      'Combattimento in cabina in prima persona contro un kaiju: braccio sinistro e destro, schivate, parata, barra di sincronia, equilibrio del kaiju, parti che si rompono, danni alla città.',
      'Indicatori nascosti di carriera (eroe / gloria / traditore) già registrati.',
      'Salvataggio automatico nel browser, icona e installazione come app (PWA).'
    ]
  }
];
