// ============================================================
//  RIFTFALL — icone disegnate (SVG), uguali su ogni telefono
// ============================================================
const svg = (dentro, extra = '') => `<svg class="ico" viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" ${extra}>${dentro}</svg>`;
const specchio = d => `<g transform="translate(64 0) scale(-1 1)">${d}</g>`;
// tre squarci che partono dal lato da cui arriva il colpo
const squarci = '<g fill="currentColor" stroke="none"><path d="M20 4C32 16 38 30 40 50 32 36 26 20 20 4z"/><path d="M34 2C46 14 52 28 54 48 46 34 40 18 34 2z"/><path d="M8 12C18 22 24 34 27 52 19 40 13 26 8 12z"/></g>';
const freccia = '<path d="M46 59H10M19 52l-9 7 9 7" stroke-width="5"/>'; // indica il lato da cui arriva
const schiva = '<path d="M30 12 10 32l20 20M52 12 32 32l20 20" stroke-width="7"/>';
const cassa = '<path d="M8 24h11l15-12v40L19 40H8z" fill="currentColor"/>';
export const ICONE = {
  artiglioSx: svg(squarci + freccia, 'overflow="visible"'),
  artiglioDx: svg(specchio(squarci + freccia), 'overflow="visible"'),
  morso: svg('<path d="M4 8h56v8L54 30 48 17 41 33 32 17 23 33 16 17 10 30 4 16z" fill="currentColor" stroke="none"/><path d="M8 58h48v-6L51 40l-6 11-6-13-7 13-7-13-6 13-6-11-5 12z" fill="currentColor" stroke="none"/>'),
  coda: svg('<path d="M6 50c16 8 34 2 36-14 1-11-8-15-14-10-5 5 0 12 6 10" stroke-width="8"/><path d="M30 22 50 6l-3 22z" fill="currentColor" stroke-width="2"/>'),
  acido: svg('<path d="M32 4c9 14 17 22 17 34a17 17 0 0 1-34 0C15 26 23 18 32 4z" fill="currentColor" stroke="none"/><circle cx="26" cy="38" r="4" fill="#0a1a0a" stroke="none"/><circle cx="37" cy="44" r="3" fill="#0a1a0a" stroke="none"/><path d="M6 60h52" stroke-width="5"/>'),
  schivaSx: svg(schiva), schivaDx: svg(specchio(schiva)),
  audio: svg(cassa + '<path d="M43 23c5 5 5 13 0 18M50 15c10 9 10 25 0 34"/>'),
  muto: svg(cassa + '<path d="M44 24l14 16M58 24 44 40"/>')
};
