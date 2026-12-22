/** Feste Kennungen aller 40 Figuren. Spielstände dürfen nur diese enthalten. */
export const FIGURENKENNUNGEN = [
  'original1',
  'pupsmann',
  'superhund',
  'pirat',
  'kaktus',
  'taxifahrer',
  'koenig',
  'alien',
  'schneemann',
  'original2',
  'zauberer',
  'bananenmann',
  'astronaut',
  'dackel',
  'ritter',
  'gassihund',
  'rockstar',
  'taucher',
  'original3',
  'roboter',
  'oma',
  'feuerwehrmann',
  'eisesser',
  'vampir',
  'weihnachtsmann',
  'hotdoghund',
  'fussballer',
  'original4',
  'pizzabote',
  'schlafwandler',
  'klopapiermann',
  'koch',
  'polizist',
  'tierarzt',
  'muellmann',
  'youtuber',
  'spaghettimann',
  'gassigeher',
  'bauarbeiter',
  'fastfood',
] as const;

export type Figurkennung = (typeof FIGURENKENNUNGEN)[number];

const BEKANNT: ReadonlySet<unknown> = new Set(FIGURENKENNUNGEN);

export function istFigurkennung(wert: unknown): wert is Figurkennung {
  return BEKANNT.has(wert);
}
