import { FIGURENKENNUNGEN } from '../../protokoll/figuren.ts';
import type { Figurkennung } from '../../protokoll/figuren.ts';

export type Faehigkeit =
  | 'fliegen'
  | 'doppelsprung'
  | 'aufraeumen'
  | 'loeschen'
  | 'wecken'
  | 'bauen'
  /** Reißzwecken und Dornen machen nichts aus. */
  | 'ruestung'
  /** Niedrig genug für jeden Tunnel. */
  | 'kriechen';

export interface Figurdaten {
  readonly kennung: Figurkennung;
  readonly name: string;
  /** Trefferfläche in Welteinheiten, etwas schmaler als die Zeichnung. */
  readonly breite: number;
  readonly hoehe: number;
  readonly faehigkeit?: Faehigkeit;
}

export const STARTFIGUR: Figurkennung = 'original1';

type Eintrag = readonly [name: string, breite: number, hoehe: number, faehigkeit?: Faehigkeit];

/** Die vier Originale tragen neutrale Namen, bis ihre echten feststehen. */
const FIGUREN: Readonly<Record<Figurkennung, Eintrag>> = {
  original1: ['Der mit der roten Mütze', 58, 200],
  original2: ['Kumpel Nummer zwei', 90, 145],
  original3: ['Kumpel Nummer drei', 90, 190],
  original4: ['Kumpel Nummer vier', 78, 270],
  muellmann: ['Müllmann', 100, 185, 'aufraeumen'],
  polizist: ['Polizist', 100, 175],
  koenig: ['König', 98, 190],
  fussballer: ['Fußballer', 92, 180],
  feuerwehrmann: ['Feuerwehrmann', 130, 215, 'loeschen'],
  koch: ['Koch', 116, 215],
  taucher: ['Taucher', 118, 215],
  ritter: ['Ritter', 110, 200, 'ruestung'],
  pirat: ['Pirat', 105, 195],
  zauberer: ['Zauberer', 102, 220],
  astronaut: ['Astronaut', 105, 190],
  bauarbeiter: ['Bauarbeiter', 102, 155, 'bauen'],
  fastfood: ['Fastfood-Angestellter', 110, 180],
  rockstar: ['Rockstar', 130, 210, 'wecken'],
  vampir: ['Vampir', 128, 200],
  roboter: ['Roboter', 100, 215],
  taxifahrer: ['Taxifahrer', 220, 185],
  tierarzt: ['Tierarzt', 145, 190],
  hotdoghund: ['Hot-Dog-Hund', 165, 105],
  weihnachtsmann: ['Weihnachtsmann', 115, 215],
  schneemann: ['Schneemann', 112, 220],
  alien: ['Alien', 130, 230],
  oma: ['Oma mit Rollator', 122, 190],
  kaktus: ['Kaktus mit Luftballon', 130, 215],
  gassigeher: ['Gassi-Geher', 124, 195],
  gassihund: ['Hund geht Gassi', 120, 170],
  youtuber: ['YouTuber', 114, 185],
  pupsmann: ['Pups-Mann', 100, 180, 'doppelsprung'],
  klopapiermann: ['Klopapier-Mann', 114, 240],
  bananenmann: ['Bananen-Mann', 112, 220],
  schlafwandler: ['Schlafwandler', 134, 215],
  pizzabote: ['Pizzabote', 124, 185],
  eisesser: ['Eis-Esser', 98, 205],
  spaghettimann: ['Spaghetti-Mann', 108, 205],
  superhund: ['Superhund', 145, 112, 'fliegen'],
  dackel: ['Extralanger Dackel', 175, 78, 'kriechen'],
};

export function figurdaten(kennung: Figurkennung): Figurdaten {
  const [name, breite, hoehe, faehigkeit] = FIGUREN[kennung];
  return {
    kennung,
    name,
    breite,
    hoehe,
    ...(faehigkeit === undefined ? {} : { faehigkeit }),
  };
}

export const ALLE_FIGUREN: readonly Figurdaten[] = FIGURENKENNUNGEN.map(figurdaten);
