// ============================================================
//  RIFTFALL — dati di gioco: personaggi della base e dialoghi
//  Numero ritratto = posizione nella tavola Arena (ritratti/ritratto_XX.png)
// ============================================================

// simpatia e connessione: 0-100. La connessione è nascosta finché non fai il test.
export const PERSONAGGI = {
  kaito:   { nome: 'Kaito Mori',        ruolo: 'Cadetto',              ritratto: 1,  cadetto: true,
             simpatia: 25, connessione: 80, colore: '#5a6b8c',
             aspetto: { sesso: 'm', altezza: 1.0,  corporatura: 0.9,  eta: 24, pelle: '#e0b994', capelli: 'corti',    coloreCapelli: '#111111' },
             pos: [-9, 0, -6] },
  sofia:   { nome: 'Sofia Varga',       ruolo: 'Cadetta',              ritratto: 2,  cadetto: true,
             simpatia: 75, connessione: 30, colore: '#5a6b8c',
             aspetto: { sesso: 'f', altezza: 0.95, corporatura: 0.95, eta: 22, pelle: '#f1cfb3', capelli: 'raccolti', coloreCapelli: '#8a3b1e' },
             pos: [-4, 0, 6] },
  malik:   { nome: 'Malik Osei',        ruolo: 'Cadetto, ex pompiere', ritratto: 3,  cadetto: true,
             simpatia: 65, connessione: 70, colore: '#5a6b8c',
             aspetto: { sesso: 'm', altezza: 1.08, corporatura: 1.3,  eta: 27, pelle: '#6b4428', capelli: 'rasati',   coloreCapelli: '#1a1a1a' },
             pos: [6, 0, 5] },
  rhea:    { nome: 'Rhea Castellanos',  ruolo: 'Cadetta',              ritratto: 4,  cadetto: true,
             simpatia: 45, connessione: 60, colore: '#5a6b8c', segreto: 'culto',
             aspetto: { sesso: 'f', altezza: 0.92, corporatura: 0.85, eta: 20, pelle: '#c99a72', capelli: 'treccia',  coloreCapelli: '#0d0d0d' },
             pos: [11, 0, -8] },
  priya:   { nome: 'Priya Nair',        ruolo: 'Cadetta, ex medico militare', ritratto: 8, cadetto: true,
             simpatia: 50, connessione: 72, colore: '#5a6b8c',
             aspetto: { sesso: 'f', altezza: 0.97, corporatura: 0.9,  eta: 29, pelle: '#a8774f', capelli: 'raccolti', coloreCapelli: '#121212' },
             pos: [2, 0, -11] },
  marisol: { nome: 'Marisol Duarte',    ruolo: 'Istruttrice capo',     ritratto: 9,  cadetto: false,
             colore: '#1d1f24',
             aspetto: { sesso: 'f', altezza: 1.0,  corporatura: 1.05, eta: 45, pelle: '#d1a581', capelli: 'corti',    coloreCapelli: '#6d6a66' },
             pos: [0, 0, -16] },
  gus:     { nome: 'Augusto "Gus" Ferreira', ruolo: 'Capo ingegnere',  ritratto: 10, cadetto: false,
             colore: '#c2621c',
             aspetto: { sesso: 'm', altezza: 0.95, corporatura: 1.35, eta: 60, pelle: '#b98560', capelli: 'corti',    coloreCapelli: '#bdbdbd' },
             pos: [-14, 0, -14] },
  dmitri:  { nome: 'Dmitri Volkov',     ruolo: 'Cadetto, ex sommergibilista', ritratto: 5, cadetto: true,
             simpatia: 30, connessione: 35, colore: '#5a6b8c',
             aspetto: { sesso: 'm', altezza: 1.05, corporatura: 1.2,  eta: 38, pelle: '#e3bfa0', capelli: 'rasati',   coloreCapelli: '#6b6b6b' },
             pos: [-17, 0, 1] },
  lena:    { nome: 'Lena Brandt',       ruolo: 'Cadetta',              ritratto: 6,  cadetto: true,
             simpatia: 45, connessione: 55, colore: '#5a6b8c',
             aspetto: { sesso: 'f', altezza: 0.98, corporatura: 0.85, eta: 26, pelle: '#f3d6c2', capelli: 'corti',    coloreCapelli: '#e8dfb8' },
             pos: [17, 0, -1] },
  tommaso: { nome: 'Tommaso Rinaldi',   ruolo: 'Cadetto',              ritratto: 7,  cadetto: true,
             simpatia: 70, connessione: 50, colore: '#5a6b8c',
             aspetto: { sesso: 'm', altezza: 1.0,  corporatura: 0.95, eta: 23, pelle: '#d9a97f', capelli: 'corti',    coloreCapelli: '#4a3020' },
             pos: [-11, 0, 11] },
  hana:    { nome: 'Hana Lindqvist',    ruolo: 'Scienziata dei kaiju', ritratto: 11, cadetto: false,
             colore: '#d8dde3',
             aspetto: { sesso: 'f', altezza: 1.0,  corporatura: 0.9,  eta: 40, pelle: '#f0d2bc', capelli: 'lunghi',   coloreCapelli: '#d8b866' },
             pos: [18, 0, -14] },
  okonkwo: { nome: 'Elias Okonkwo',     ruolo: 'Comandante',           ritratto: 12, cadetto: false,
             colore: '#14171d',
             aspetto: { sesso: 'm', altezza: 1.05, corporatura: 1.15, eta: 55, pelle: '#4a2e1c', capelli: 'rasati',   coloreCapelli: '#222222' },
             pos: [-6, 0, -18] },
  yusuf:   { nome: 'Yusuf Kaya',        ruolo: 'Medico della base',    ritratto: 13, cadetto: false,
             colore: '#7d8f96',
             aspetto: { sesso: 'm', altezza: 0.98, corporatura: 1.05, eta: 50, pelle: '#c99a72', capelli: 'corti',    coloreCapelli: '#3a3a3a' },
             pos: [19, 0, 12] },
  junho:   { nome: 'Jun-ho Park',       ruolo: 'Controllore operazioni', ritratto: 14, cadetto: false,
             colore: '#1d232c',
             aspetto: { sesso: 'm', altezza: 1.0,  corporatura: 0.95, eta: 30, pelle: '#e0b994', capelli: 'corti',    coloreCapelli: '#111111' },
             pos: [-16, 0, -8] },
  victoria:{ nome: 'Victoria Ashcombe', ruolo: 'Delegata del Consiglio', ritratto: 15, cadetto: false,
             colore: '#2a2d36',
             aspetto: { sesso: 'f', altezza: 1.0,  corporatura: 0.9,  eta: 50, pelle: '#f0d2bc', capelli: 'raccolti', coloreCapelli: '#cfcfcf' },
             pos: [8, 0, -18] },
  predicatore: { nome: 'Il Predicatore', ruolo: '???',                 ritratto: 16, cadetto: false, segreto: true,
             colore: '#101214',
             aspetto: { sesso: 'm', altezza: 1.02, corporatura: 1.0,  eta: 45, pelle: '#8a6a50', capelli: 'rasati',   coloreCapelli: '#101214' },
             pos: [-21, 0, 15] }
};

// Effetti possibili di una scelta:
//   sim / con  -> simpatia / connessione del personaggio con cui parli
//   eroe / gloria / traditore -> indicatori nascosti di carriera
export const DIALOGHI = {
  kaito: {
    inizio: 'a',
    nodi: {
      a: { testo: "{Il nuovo cadetto|La nuova cadetta}. Ti hanno messo nel mio stesso corso? Peccato. Pensavo che quest'anno avessero alzato l'asticella.",
           scelte: [
             { t: "L'asticella la alzo io. Guarda e impara.",           eff: { sim: +5, con: +8, gloria: +2 }, vai: 'b' },
             { t: 'Siamo qui per lo stesso motivo. Proviamo ad andare d\'accordo.', eff: { sim: +2, con: -2, eroe: +1 }, vai: 'c' },
             { t: '(Lo ignori e tiri dritto.)',                        eff: { sim: -6 }, fine: true }
           ] },
      b: { testo: "Ah. Finalmente uno che non ha paura. Ci vediamo in simulatore, allora. Prova a starmi dietro.",
           scelte: [ { t: 'Prova tu a starmi dietro.', eff: { sim: +3, con: +4 }, fine: true } ] },
      c: { testo: "D'accordo? Qui non si viene a farsi amici. Si viene a non morire. Ricordatelo quando il mostro sarà a dieci metri.",
           scelte: [ { t: 'Lo terrò a mente.', eff: {}, fine: true },
                     { t: 'Allora non morire tu, prima di me.', eff: { sim: +4, con: +3 }, fine: true } ] }
    }
  },
  sofia: {
    inizio: 'a',
    nodi: {
      a: { testo: "Ehi! Tu sei {quello nuovo|quella nuova}, giusto? Io sono Sofia. Vieni a mangiare con noi stasera? La mensa fa schifo, ma in compagnia si sopravvive.",
           scelte: [
             { t: 'Volentieri, mi fa piacere.',                   eff: { sim: +8, con: +2 }, vai: 'b' },
             { t: 'Più tardi, prima voglio allenarmi.',           eff: { sim: -2, con: +1 }, vai: 'c' },
             { t: 'Perché sei entrata nel programma?',            eff: { sim: +4, con: +4 }, vai: 'd' }
           ] },
      b: { testo: "Perfetto! Ti tengo il posto. E occhio a Kaito, morde.",
           scelte: [ { t: 'Me ne sono accorto.', eff: { sim: +2 }, fine: true } ] },
      c: { testo: "Wow, serio. Va bene, va bene. Non diventare come Kaito però, eh.",
           scelte: [ { t: 'Promesso.', eff: { sim: +2 }, fine: true } ] },
      d: { testo: "La mia città, Szeged sul mare nuovo... l'hanno evacuata due volte. La terza non ci sarà, se ci sono io lassù.",
           scelte: [ { t: 'Allora ci saremo in due.', eff: { sim: +5, con: +5, eroe: +2 }, fine: true },
                     { t: 'Con la rabbia non si pilota.', eff: { sim: -3, con: +2 }, fine: true } ] }
    }
  },
  malik: {
    inizio: 'a',
    nodi: {
      a: { testo: "Respira. Il primo giorno è così per tutti. Io facevo il pompiere, prima: entrare dove gli altri scappano, è lo stesso lavoro. Solo più grande.",
           scelte: [
             { t: 'Come si fa a non avere paura?',                eff: { sim: +6, con: +5 }, vai: 'b' },
             { t: 'Io non ho paura.',                             eff: { sim: -2, gloria: +1 }, vai: 'c' },
             { t: 'Grazie. Mi serviva sentirlo.',                 eff: { sim: +5, con: +3, eroe: +1 }, fine: true }
           ] },
      b: { testo: "Non si fa. La paura la porti con te, ma la metti dietro. Davanti ci metti le persone da salvare.",
           scelte: [ { t: 'Persone prima di tutto. Mi piace.', eff: { sim: +4, con: +4, eroe: +2 }, fine: true },
                     { t: 'Davanti io ci metto il mostro da abbattere.', eff: { sim: -1, gloria: +2 }, fine: true } ] },
      c: { testo: "Allora sei {fortunato|fortunata}. O non hai ancora visto un kaiju da vicino.",
           scelte: [ { t: 'Vedremo.', eff: {}, fine: true } ] }
    }
  },
  rhea: {
    inizio: 'a',
    nodi: {
      a: { testo: "...Hai mai sentito il mare di notte, vicino alla Faglia? Non è rumore. È una voce.",
           scelte: [
             { t: 'Una voce? Che dice?',                            eff: { sim: +5, con: +4, traditore: +1 }, vai: 'b' },
             { t: 'Mi sembra una cosa da riferire all\'istruttrice.', eff: { sim: -8, con: -4, eroe: +1 }, fine: true },
             { t: 'Sei strana. Mi piace.',                         eff: { sim: +6, con: +2 }, fine: true }
           ] },
      b: { testo: "Che il mondo di prima non va salvato. Va... lasciato andare. Scherzo. Forse. Non dirlo a nessuno.",
           scelte: [ { t: 'Il tuo segreto è al sicuro.', eff: { sim: +6, con: +5, traditore: +2 }, fine: true },
                     { t: 'Non è uno scherzo divertente.', eff: { sim: -4, eroe: +1 }, fine: true } ] }
    }
  },
  priya: {
    inizio: 'a',
    nodi: {
      a: { testo: "Hai le pupille dilatate e il polso alto. Siediti un attimo. Ex medico militare: non riesco a smettere di fare diagnosi.",
           scelte: [
             { t: 'Sto bene, davvero.',                 eff: { sim: -1, con: +2 }, vai: 'b' },
             { t: 'In effetti sono un po\' {agitato|agitata}.',   eff: { sim: +5, con: +6 }, vai: 'c' }
           ] },
      b: { testo: "Tutti stanno bene finché non svengono nel simulatore. Bevi acqua. È un ordine medico, non un consiglio.",
           scelte: [ { t: 'Ricevuto, dottoressa.', eff: { sim: +4 }, fine: true } ] },
      c: { testo: "Bene. Ammetterlo è il primo passo per pilotare. Chi mente a sé stesso, nel Drift, mente anche al copilota.",
           scelte: [ { t: 'Me lo ricorderò.', eff: { sim: +3, con: +3 }, fine: true } ] }
    }
  },
  marisol: {
    inizio: 'a',
    nodi: {
      a: { testo: "{Cadetto|Cadetta}. Ho pilotato sei anni, ho perso un braccio e un copilota. Quindi niente scuse: oggi test di compatibilità e primo simulatore. Quando sei {pronto|pronta}, vai alla capsula del simulatore.",
           scelte: [
             { t: 'Sissignora. {Pronto|Pronta}.',                         eff: { eroe: +1 }, fine: true },
             { t: 'Come funziona il Drift, esattamente?',        eff: {}, vai: 'b' }
           ] },
      b: { testo: "Due menti, un robot. Tu muovi un braccio, il copilota l'altro. Se andate a tempo, la sincronia sale e il robot diventa una bestia. Se litigate in testa, litigate anche lì dentro. E nel Drift i ricordi passano. Tutti.",
           scelte: [ { t: 'Tutti i ricordi?', eff: {}, vai: 'c' } ] },
      c: { testo: "Tutti. Quindi se hai qualcosa da nascondere, {cadetto|cadetta}, questo non è il lavoro per te.",
           scelte: [ { t: 'Non ho niente da nascondere.', eff: {}, fine: true } ] }
    }
  },
  gus: {
    inizio: 'a',
    nodi: {
      a: { testo: "Ah, carne fresca! Vedi questa bellezza? Novanta metri di acciaio, reattore al plasma, e un ginocchio sinistro che scricchiola. Lo chiamo Martello. Non è ancora tuo, ma un giorno chissà.",
           scelte: [
             { t: 'Mi insegni come funziona?',                    eff: {}, vai: 'b' },
             { t: 'Quanto fa male il colpo al plasma?',           eff: { gloria: +1 }, vai: 'c' }
           ] },
      b: { testo: "Volentieri, {ragazzo|ragazza}. Regola numero uno: un pilota che conosce la sua macchina torna a casa. Quando sarai pilota, passa da me tra una missione e l'altra: armi, corazza, reattore. Si potenzia tutto.",
           scelte: [ { t: 'Conta su di me.', eff: {}, fine: true } ] },
      c: { testo: "Abbastanza da sciogliere un kaiju. E un quartiere dietro di lui, se mira male. Usalo con la testa.",
           scelte: [ { t: 'Con la testa. Ricevuto.', eff: { eroe: +1 }, fine: true },
                     { t: 'Il quartiere si ricostruisce.', eff: { gloria: +2 }, fine: true } ] }
    }
  }
};

export const BATTUTE_RIPETUTE = {
  kaito: 'Ancora qui? Vai ad allenarti.',
  sofia: 'Stasera in mensa, non dimenticarlo!',
  malik: 'Respira. Un passo alla volta.',
  rhea: '...Il mare stanotte è agitato.',
  priya: "Hai bevuto l'acqua?",
  marisol: 'La capsula del simulatore ti aspetta, {cadetto|cadetta}.',
  gus: 'Martello ti saluta. Scricchiolando.'
};

export const PASSATI = {
  militare:  { nome: 'Ex militare',              desc: 'Disciplina e sangue freddo.' },
  pescatore: { nome: 'Ex pescatore',             desc: 'Conosci il mare meglio di chiunque.' },
  orfano:    { nome: 'Figlio di un pilota caduto', desc: 'Hai un nome pesante da portare.' },
  ingegnere: { nome: 'Ex tecnico',               desc: 'Le macchine ti parlano.' }
};

// ------------------------------------------------------------
//  V.0.2.0 — altre conversazioni. Ogni personaggio ha una lista:
//  si sbloccano in ordine, una per volta, se "quando(gioco)" è vero.
//  Effetti extra: patto (il patto con il culto), sospetto (sospetto del copilota)
// ------------------------------------------------------------
export const ALTRE_CONVERSAZIONI = {
  kaito: [{
    quando: g => g.giorno >= 2,
    inizio: 'a',
    nodi: {
      a: { testo: "Ho visto i tuoi numeri del simulatore. Non male. Non bene. Non male.",
           scelte: [
             { t: 'Detto da te, è quasi un complimento.', eff: { sim: +6, con: +3 }, vai: 'b' },
             { t: 'I tuoi invece? Fammi vedere.',          eff: { sim: +3, con: +5, gloria: +1 }, vai: 'c' }
           ] },
      b: { testo: "Non abituarti. Mio fratello era pilota. Il suo robot è ancora sul fondo della baia di Tokyo. Io non ci finisco, sul fondo.",
           scelte: [ { t: 'Mi dispiace. Davvero.', eff: { sim: +8, con: +6 }, fine: true },
                     { t: 'Allora non ci finiremo. Nessuno dei due.', eff: { sim: +5, con: +8, eroe: +1 }, fine: true } ] },
      c: { testo: "Primo del corso. Sempre. Il giorno che mi superi, ti offro da bere. Il giorno dopo ti ristacco.",
           scelte: [ { t: 'Prepara il portafoglio.', eff: { sim: +4, con: +4 }, fine: true } ] }
    }
  }],
  sofia: [{
    quando: g => g.giorno >= 2,
    inizio: 'a',
    nodi: {
      a: { testo: "Ieri sera in mensa Tommaso ha provato a cucinare. C'è ancora un estintore vuoto in corridoio. Senti... posso chiederti una cosa?",
           scelte: [ { t: 'Certo, dimmi.', eff: { sim: +3 }, vai: 'b' } ] },
      b: { testo: "Nel test la nostra connessione è uscita bassa. Ma io mi fido di te. Secondo te... si può allenare? O è scritto nel cervello?",
           scelte: [ { t: "Si allena. Vieni in sala sparring con me.", eff: { sim: +6, con: +8 }, fine: true },
                     { t: "Forse è meglio che ognuno trovi il suo copilota.", eff: { sim: -6, con: -3 }, fine: true },
                     { t: "Non lo so. Ma ci proverei.", eff: { sim: +4, con: +4 }, fine: true } ] }
    }
  }],
  malik: [{
    quando: g => g.giorno >= 2,
    inizio: 'a',
    nodi: {
      a: { testo: "Sai perché ho lasciato i pompieri? Un incendio a Lagos, dopo un attacco. Abbiamo tirato fuori ventidue persone. Il kaiju ne aveva prese trecento.",
           scelte: [
             { t: 'Ventidue sono ventidue vite.',            eff: { sim: +7, con: +5, eroe: +2 }, vai: 'b' },
             { t: 'Quindi sei qui per vendetta?',            eff: { sim: -2, con: +2 }, vai: 'c' }
           ] },
      b: { testo: "È quello che mi dico ogni notte. Grazie. Se un giorno saremo nello stesso robot, ti prometto una cosa: la città viene prima.",
           scelte: [ { t: 'Prima la città. Promesso.', eff: { sim: +5, con: +6, eroe: +2 }, fine: true },
                     { t: 'Prima vincere. Poi la città.', eff: { sim: -4, gloria: +2 }, fine: true } ] },
      c: { testo: "No. Sono qui perché la prossima volta voglio arrivare prima del fuoco.",
           scelte: [ { t: 'Allora arriviamo prima.', eff: { sim: +4, con: +4 }, fine: true } ] }
    }
  }],
  rhea: [{
    quando: g => g.giorno >= 2 && g.rapporti.rhea.sim >= 50,
    inizio: 'a',
    nodi: {
      a: { testo: "(Abbassa la voce) Stanotte, vicino alle casse in fondo all'hangar. C'è qualcuno che vuole parlarti. Qualcuno che ha capito cosa c'è oltre la Faglia.",
           scelte: [
             { t: 'Ci sarò.',                                 eff: { sim: +6, con: +5, traditore: +3 }, fine: true },
             { t: 'Rhea, in che guaio ti sei cacciata?',      eff: { sim: +2, con: +2 }, vai: 'b' },
             { t: 'Lo dirò al comandante.',                   eff: { sim: -15, con: -8, eroe: +2 }, fine: true }
           ] },
      b: { testo: "Nessun guaio. Solo la verità. Vieni e giudica tu. Se non ti piace, è come se non fosse mai successo.",
           scelte: [ { t: 'Va bene. Solo per capire.', eff: { sim: +4, traditore: +2 }, fine: true },
                     { t: 'No. E ti consiglio di lasciar perdere.', eff: { sim: -5, eroe: +1 }, fine: true } ] }
    }
  }],
  priya: [{
    quando: g => g.giorno >= 2,
    inizio: 'a',
    nodi: {
      a: { testo: "Ho fatto il conto. Due piloti su cinque non arrivano al terzo anno. Non te lo dico per spaventarti. Te lo dico perché voglio che tu faccia attenzione.",
           scelte: [
             { t: 'Grazie. Lo farò. Anche per te.',            eff: { sim: +8, con: +5 }, fine: true },
             { t: 'Le statistiche non mi fermano.',            eff: { sim: -2, gloria: +2 }, vai: 'b' }
           ] },
      b: { testo: "Nemmeno quelli che ora sono nelle statistiche si fermavano. Pensaci, almeno.",
           scelte: [ { t: 'Ci penserò.', eff: { sim: +2, con: +2 }, fine: true } ] }
    }
  }],
  dmitri: [{
    inizio: 'a',
    nodi: {
      a: { testo: "Trentotto anni e sono un cadetto. Ridi pure, lo fanno tutti. Ho passato quindici anni in un sommergibile. Conosco il buio sotto il mare meglio di questi ragazzini.",
           scelte: [
             { t: 'Non rido. Quell\'esperienza ci servirà.',     eff: { sim: +9, con: +6 }, vai: 'b' },
             { t: 'Un po\' vecchio per il Drift, no?',           eff: { sim: -8, con: -3 }, fine: true }
           ] },
      b: { testo: "Hm. Sei il primo che lo dice. Laggiù, vicino alla Faglia, l'acqua è calda. Troppo calda. Qualcosa respira, là sotto.",
           scelte: [ { t: 'Raccontami di più, un giorno.', eff: { sim: +5, con: +5 }, fine: true } ] }
    }
  }],
  lena: [{
    inizio: 'a',
    nodi: {
      a: { testo: "Ho studiato tutti gli attacchi registrati. I kaiju telegrafano i colpi: zero virgola nove secondi di carica, sempre. Chi schiva dal lato opposto contrattacca gratis. Logica pura.",
           scelte: [
             { t: 'Mi fai vedere i tuoi appunti?',               eff: { sim: +6, con: +6 }, vai: 'b' },
             { t: 'In battaglia non c\'è tempo per la logica.',  eff: { sim: -5, con: +1 }, fine: true }
           ] },
      b: { testo: "Di solito nessuno me li chiede. Ecco. E quando il kaiju è sbilanciato, smetti di pensare e colpisci. Quella è l'unica eccezione alla logica.",
           scelte: [ { t: 'Grazie, Lena.', eff: { sim: +4, con: +3 }, fine: true } ] }
    }
  }],
  tommaso: [{
    inizio: 'a',
    nodi: {
      a: { testo: "Ehi, finalmente qualcuno che sembra simpatico! Tommaso, da Genova. Che poi Genova adesso è mezza sott'acqua, ma il pesto lo faccio ancora io. Tu da dove vieni?",
           scelte: [
             { t: 'Ti racconto davanti a un piatto di pesto.',   eff: { sim: +9, con: +3 }, vai: 'b' },
             { t: 'Siamo qui per lavorare, Tommaso.',            eff: { sim: -6, con: +1 }, fine: true }
           ] },
      b: { testo: "Affare fatto! E se un giorno siamo nello stesso robot, ti avviso: nel Drift canto. Sempre. Anche stonato.",
           scelte: [ { t: 'Allora canteremo in due.', eff: { sim: +5, con: +4 }, fine: true } ] }
    }
  }],
  hana: [{
    inizio: 'a',
    nodi: {
      a: { testo: "Oh! Un pilota! O quasi. Guarda qui: tessuto di kaiju, categoria II. Brilla perché il loro sangue è pieno di batteri bioluminescenti. Bellissimo, vero? Terrificante, ma bellissimo.",
           scelte: [
             { t: 'Bellissimo. Cosa ci dice dei loro punti deboli?', eff: { sim: +6 }, vai: 'b' },
             { t: 'Non tocco quella roba.',                       eff: { sim: -3 }, fine: true }
           ] },
      b: { testo: "Che gli artigli sono la parte più fragile! Rompili, e il kaiju perde quell'attacco. E una cosa che non dico a nessuno: a volte penso che dall'altra parte qualcuno li mandi. Che non siano animali.",
           scelte: [ { t: 'Qualcuno chi?', eff: { sim: +4 }, vai: 'c' } ] },
      c: { testo: "Non lo so. Ancora. Ma se nel Drift si condividono i ricordi... forse si possono condividere anche con loro. Ah, lascia stare, sono le tre di notte nella mia testa.",
           scelte: [ { t: 'Tienimi aggiornato.', eff: { sim: +3 }, fine: true } ] }
    }
  }],
  okonkwo: [{
    inizio: 'a',
    nodi: {
      a: { testo: "Cadetto. Ogni giorno il Consiglio mi chiede perché spendiamo miliardi in robot invece di costruire muri. Ogni giorno rispondo: perché i muri crollano. Non farmi pentire della risposta.",
           scelte: [
             { t: 'Non se ne pentirà, signore.',                   eff: { eroe: +1 }, fine: true },
             { t: 'I muri crollano. Anche i robot, però.',         eff: {}, vai: 'b' }
           ] },
      b: { testo: "Sì. Ma un robot, prima di crollare, combatte. Ed è pilotato da qualcuno che ha scelto di farlo. È questa la differenza.",
           scelte: [ { t: 'Capito, signore.', eff: { eroe: +1 }, fine: true } ] }
    }
  }],
  yusuf: [{
    inizio: 'a',
    nodi: {
      a: { testo: "Siediti, siediti. Il Drift lascia segni: emicranie, sangue dal naso, sogni che non sono tuoi. Se ti succede, vieni da me. Non sei debole. Sei solo umano.",
           scelte: [
             { t: 'Grazie, dottore. Lo terrò a mente.',             eff: {}, fine: true },
             { t: 'Sogni che non sono miei?',                       eff: {}, vai: 'b' }
           ] },
      b: { testo: "I ricordi del copilota si mescolano ai tuoi. Di solito svaniscono. A volte no. E a volte, vicino alla Faglia, i piloti sognano... il mare dall'altra parte.",
           scelte: [ { t: 'Inquietante.', eff: {}, fine: true } ] }
    }
  }],
  junho: [{
    inizio: 'a',
    nodi: {
      a: { testo: "Sala comando, Park. Sarò la voce nelle tue cuffie quando sarai lassù. Regola mia: quando dico \"rientra\", rientri. Ho già ascoltato troppi piloti che non l'hanno fatto.",
           scelte: [
             { t: 'Quando dici rientra, rientro.',                 eff: { eroe: +1 }, fine: true },
             { t: 'Dipende da quanto manca per abbatterlo.',       eff: { gloria: +2 }, fine: true }
           ] }
    }
  }],
  victoria: [{
    inizio: 'a',
    nodi: {
      a: { testo: "Victoria Ashcombe, Consiglio di Difesa. Non si preoccupi, non mordo. Conto. Ogni palazzo distrutto è una riga in un bilancio che io devo firmare. E i bilanci, ultimamente, non tornano.",
           scelte: [
             { t: 'Proteggerò la città. È il mio lavoro.',         eff: { eroe: +2 }, fine: true },
             { t: 'Un kaiju morto vale qualche palazzo.',           eff: { gloria: +2 }, fine: true },
             { t: 'E se il programma chiude, cosa succede?',        eff: {}, vai: 'b' }
           ] },
      b: { testo: "Muri, cadetto. Muri lunghi tutta la costa. Alcuni al Consiglio li preferiscono: non hanno opinioni e non chiedono stipendio.",
           scelte: [ { t: 'I muri crollano.', eff: { eroe: +1 }, fine: true } ] }
    }
  }],
  predicatore: [{
    inizio: 'a',
    nodi: {
      a: { testo: "Sei venuto. Rhea diceva che avevi orecchie per sentire. La Faglia non è una ferita, pilota. È una porta. E dall'altra parte c'è chi aspetta che il vecchio mondo smetta di resistere.",
           scelte: [
             { t: 'Cosa vuoi da me?',                             eff: { traditore: +1 }, vai: 'b' },
             { t: 'Sei pazzo. Me ne vado.',                       eff: { eroe: +1 }, fine: true }
           ] },
      b: { testo: "Poco. Quando sarai nel robot, a volte... lascia andare il Drift. Un istante. Nessuno se ne accorgerà, se sei abile. E in cambio, quando il mare salirà, tu sarai dalla parte giusta.",
           scelte: [
             { t: 'Accetto.',                                     eff: { traditore: +5, patto: true }, fine: true },
             { t: 'Ci penserò.',                                  eff: { traditore: +1 }, fine: true },
             { t: 'No. E se ti rivedo qui, ti denuncio.',         eff: { eroe: +3 }, fine: true }
           ] }
    }
  }]
};

export const ALTRE_BATTUTE = {
  dmitri: 'Il mare è calmo stasera. Non mi piace.',
  lena: 'Zero virgola nove secondi. Ricordalo.',
  tommaso: 'Pesto stasera? Pesto stasera.',
  hana: 'Non toccare il campione blu! ...Era una battuta. Forse.',
  okonkwo: 'Al lavoro, {cadetto|cadetta}.',
  yusuf: 'Bevi, dormi, e niente eroismi inutili.',
  junho: 'Sala comando in ascolto.',
  victoria: 'Conto i palazzi, {cadetto|cadetta}. Tutti.',
  predicatore: 'Il mare sale. Sempre.'
};

// Categorie dei kaiju nelle missioni vere
export const NOMI_KAIJU = ['Scogliera', 'Lamantino', 'Abisso Nero', 'Corallo', 'Marea Rossa', 'Spaccaonde', 'Medusa', 'Leviatano'];
export const CITTA = ['Genova', 'Marsiglia', 'Lisbona', 'Napoli', 'Barcellona', 'Valencia', 'Atene', 'Palermo'];

// ------------------------------------------------------------
//  V.0.3.0 — ricordi del Drift: 3 frammenti per cadetto.
//  Si sbloccano uno alla volta combattendo con quel copilota
//  quando la sincronia arriva almeno all'80%.
// ------------------------------------------------------------
export const RICORDI = {
  kaito: [
    'Una sala d\'attesa d\'ospedale a Osaka. Un bambino stringe il casco da pilota del fratello maggiore, troppo grande per lui.',
    'Un hangar vuoto. Kaito, a sedici anni, che si allena di notte da solo davanti a uno schermo: le registrazioni dell\'ultimo combattimento del fratello, in loop.',
    'La baia di Tokyo, dall\'alto. Un robot che affonda lentamente. Una voce alla radio: "Kaito, scusami." Poi solo statico.'
  ],
  sofia: [
    'Una cucina piena di gente che ride. Una nonna che impasta e canta in ungherese. Fuori dalla finestra, il mare dove prima c\'era la pianura.',
    'Le sirene di Szeged. Sofia che corre controcorrente, verso il porto, per cercare il fratellino. Lo trova. Non trova la casa.',
    'Una lettera mai spedita, scritta a matita: "Non avrò mai paura del mare. Il mare deve avere paura di me."'
  ],
  malik: [
    'Il caldo di un incendio a Lagos. Le mani di Malik che sollevano una trave. Sotto, una bambina che lo guarda senza piangere.',
    'Un registro dei soccorsi: ventidue nomi scritti a mano. Malik li conosce tutti a memoria. Ogni sera li ripete prima di dormire.',
    'Un funerale con trecento bare. Malik in divisa da pompiere che si toglie il casco e lo lascia sull\'ultima bara. Il giorno dopo firma per il programma.'
  ],
  rhea: [
    'Un villaggio di pescatori sulla costa di Oaxaca. Di notte la madre di Rhea scende in spiaggia e parla al mare. A volte il mare risponde con una luce blu.',
    'Una stanza piena di candele. Persone incappucciate. Al centro, un uomo con gli occhi che brillano come il fondo dell\'oceano: il Predicatore. Rhea, a quindici anni, in prima fila.',
    'Una notte all\'accademia. Rhea che scrive un messaggio cifrato su un terminale: i turni di guardia dell\'hangar. Esita. Poi preme "invia".'
  ],
  priya: [
    'Un ospedale da campo a Chennai dopo un attacco. Priya che ricuce ferite per trentasei ore di fila, senza fermarsi.',
    'Un soldato giovanissimo che le stringe la mano: "Dottoressa, ci sono i robot adesso, vero? Non succederà più?" Priya che annuisce. Mentendo.',
    'Una domanda di trasferimento compilata e strappata tre volte. La quarta volta Priya la consegna: "Voglio fermarli prima che arrivino in corsia."'
  ],
  dmitri: [
    'Il ronzio di un sommergibile a cinquecento metri di profondità. Dmitri al sonar che sente un battito. Enorme. Lento. Sotto di loro.',
    'Il capitano che ordina silenzio radio. Il battito che si avvicina. Dmitri che trattiene il respiro per un tempo che sembra un\'ora.',
    'La superficie, finalmente. Il sommergibile è l\'unico rientrato della flotta. Dmitri non ha mai raccontato a nessuno cosa ha visto dall\'oblò.'
  ],
  lena: [
    'Una lavagna coperta di equazioni. Una Lena bambina che corregge un errore del padre, professore a Kiel. Lui ride, orgoglioso.',
    'Kiel sott\'acqua. Lena che calcola, da sola, le traiettorie dell\'onda per l\'evacuazione. I numeri salvano quattromila persone. Non suo padre.',
    'Un quaderno con un\'unica pagina scritta a mano, senza numeri: "Non tutto si calcola." Lena lo tiene sempre nella tasca della tuta.'
  ],
  tommaso: [
    'Una trattoria nel centro storico di Genova. Il padre di Tommaso che pesta il basilico nel mortaio e canta De André, stonato.',
    'La trattoria allagata. Tommaso che salva il mortaio di marmo e nient\'altro. Lo porta ancora con sé, nell\'armadietto dell\'accademia.',
    'Tommaso che fa ridere tutto il campo profughi con uno spettacolo improvvisato. Dietro il sipario, da solo, piange in silenzio.'
  ]
};
