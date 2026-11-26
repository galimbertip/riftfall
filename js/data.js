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
             pos: [-14, 0, -14] }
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
