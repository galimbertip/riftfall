// ============================================================
//  RIFTFALL — GPverse
//  Versionamento: V.major.minor.patch
//  Ogni modifica al gioco aggiunge una voce in CIMA a STORIA_VERSIONI
//  e aggiorna VERSIONE. La stessa storia è in CHANGELOG.md.
// ============================================================

export const VERSIONE = 'V.0.4.0';

export const STORIA_VERSIONI = [
  {
    versione: 'V.0.4.0',
    data: '2026-12-29',
    note: [
      "Kaiju, robot e pugni meccanici rifatti; ora si combatte da dentro la cabina.",
      "Nuovi cielo, mare, città e incendi; plasma e acido finalmente visibili.",
      "Hangar illuminato con il robot intero e persone dall'aspetto umano.",
      "Scritte più leggibili e pulsanti più grandi; se il gioco rallenta, la nitidezza si riduce da sola.",
    ],
  },
  {
    versione: 'V.0.3.1',
    data: '2026-12-21',
    note: [
      "Quando l'app si aggiorna non cancella più le copie offline delle altre app GPverse (stanno tutte su galimbertip.github.io e condividono le cache)",
    ],
  },
  {
    versione: 'V.0.3.0',
    data: '2026-11-27',
    note: [
      "Ricordi del Drift: con la sincronia oltre l'80% vedi frammenti della vita del copilota (3 per ogni cadetto), raccolti nel diario \"Ricordi del Drift\".",
      "Nuovi attacchi: dalla categoria III lo sputo acido (non si para, si schiva), dalla IV le combo di artigli.",
      "Ferite: se in missione incassi 4 colpi o più, il giorno dopo hai una sola azione.",
      "Ritiri: un copilota con simpatia sotto 20 dopo una missione chiede il trasferimento.",
      "Operazione Faglia: dopo 5 kaiju abbattuti, scontro finale sopra la Faglia contro il Guardiano (categoria V).",
      "Quattro finali: eroe, gloria, traditore e redenzione (se hai fatto il patto, all'ultimo puoi ancora scegliere).",
      "Audio sintetizzato: pioggia, pugni, parate, ruggiti, acido, plasma, allarme e sottofondo di combattimento; pulsante per togliere il volume."
    ]
  },
  {
    versione: 'V.0.2.0',
    data: '2026-11-27',
    note: [
      'Tutti i 16 personaggi nella base, ciascuno con i suoi dialoghi; i cadetti principali hanno una seconda conversazione dal giorno 2.',
      "Giornate con 3 azioni: parlare e allenarsi costano un'azione; il simulatore chiude la giornata; il dormitorio porta al giorno dopo.",
      'Sala sparring: allenarti con un cadetto alza la connessione (ma con chi ti sta antipatico può finire in rissa).',
      'Diploma dopo 3 simulazioni vinte: scegli il copilota fisso e ricevi il robot Martello.',
      'Sala comando e missioni vere contro kaiju di categoria crescente (I-IV), con nomi e città: la morte del pilota è definitiva.',
      "Espulsione d'emergenza sotto il 30% di integrità: ti salvi, ma il copilota si salva solo se la sincronia regge.",
      'Officina di Gus: riparazioni e potenziamenti (pugni, corazza, reattore) con i fondi delle missioni.',
      'Il Predicatore compare nella base se ti avvicini al culto; patto con la Faglia.',
      'Il copilota che scopre il tuo tradimento ti affronta: redenzione, complicità o processo.',
      'Schermata di fine partita con il bilancio della carriera; i salvataggi vecchi vengono aggiornati in automatico.'
    ]
  },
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
