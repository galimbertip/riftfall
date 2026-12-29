# RIFTFALL · GPverse

Robot giganti contro kaiju. Crei il tuo pilota, vivi l'accademia, costruisci rapporti con cadetti e staff
(simpatia e connessione neurale sono due cose diverse) e poi combatti dalla cabina, in prima persona.

**Versione attuale:** vedi `js/version.js` (formato V.major.minor.patch) e `CHANGELOG.md`.

## Come si gioca
- **Base:** WASD / frecce o joystick a schermo per muoverti, **E** o il pulsante per parlare.
- **Combattimento:** A / D pugno sinistro e destro (alternali a tempo per alzare la sincronia),
  Q / E schiva, S tieni premuto per parare, Spazio colpo al plasma (a sincronia piena),
  X sgancia il Drift di proposito. Su telefono ci sono i pulsanti.
- La morte del pilota è definitiva (nelle missioni vere; i simulatori non uccidono).

## Pubblicazione
GitHub Pages dal branch `main`, cartella principale. Nessuna build: è tutto statico.
Installabile come app dal browser (icona inclusa in `icons/`).

## Struttura
- `index.html`, `css/style.css`
- `js/main.js` flusso e schermate · `js/base.js` accademia 3D · `js/combat.js` cabina
- `js/forme.js` attrezzi per modellare · `js/colossi.js` kaiju e robot · `js/mondo.js` cielo, mare, città, cabina · `js/icone.js` icone SVG
- `js/data.js` personaggi e dialoghi · `js/figure.js` figure 3D · `js/version.js` versioni
- `vendor/three.module.min.js` Three.js r170 (licenza MIT)
- `ritratti/` ritratti da Arena

© GPverse
