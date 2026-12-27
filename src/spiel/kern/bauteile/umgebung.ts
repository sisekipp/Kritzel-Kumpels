import type { Kasten } from '../welt.ts';
import { findeStrecke } from './strecken.ts';
import type { Streckenart } from './strecken.ts';
import type { Bauteile, Belag, Geysir, Zauberart } from './teile.ts';

/** Was an einer Stelle anders ist als auf gewöhnlichem Boden. */
export interface Umgebung {
  readonly schwerkraft: number;
  readonly lauftempo: number;
  /** An der Oberfläche schaut der Kopf heraus, von dort geht es mit einem Satz an Land. */
  readonly auftrieb: 'keiner' | 'wasser' | 'oberflaeche' | 'wind' | 'fluegel';
  readonly glatt: boolean;
  /** Bewegung des Bodens, des Winds oder des Wassers in Welteinheiten je Sekunde. */
  readonly schub: number;
}

export const GEWOEHNLICH: Umgebung = {
  schwerkraft: 1,
  lauftempo: 1,
  auftrieb: 'keiner',
  glatt: false,
  schub: 0,
};

export const istNass = ({ auftrieb }: Umgebung): boolean =>
  auftrieb === 'wasser' || auftrieb === 'oberflaeche';

/** Schwimmen beginnt, sobald das Wasser bis hierher reicht. */
const BRUSTHOEHE = 0.4;
const MONDANTEIL = 0.45;
const FLITZTEMPO = 1.6;
/** Auf der Sausestrecke; mit dem Flitzzauber zusammen gilt das schnellere Tempo. */
const SAUSETEMPO = 1.3;
const BANDTEMPO = 190;
/** Honig klebt an den Füßen. */
const HONIGTEMPO = 0.5;

function enthaelt({ links, rechts, unten, oben }: Kasten, x: number, y: number): boolean {
  return x >= links && x <= rechts && y >= unten && y <= oben;
}

/** Geysire pusten die erste Hälfte ihres Takts. */
export const pustet = ({ dauer }: Geysir, uhr: number): boolean => uhr % dauer < dauer / 2;

function findeAuftrieb(teile: Bauteile, flaeche: Kasten, uhr: number): Umgebung['auftrieb'] {
  const x = (flaeche.links + flaeche.rechts) / 2;
  const y = flaeche.unten + (flaeche.oben - flaeche.unten) * BRUSTHOEHE;
  const wasser = teile.gewaesser.find((becken) => enthaelt(becken, x, y));
  if (wasser !== undefined) {
    return flaeche.oben > wasser.oben ? 'oberflaeche' : 'wasser';
  }
  const winde = [
    ...teile.aufwinde,
    ...teile.geysire.filter((geysir) => pustet(geysir, uhr)).map((geysir) => geysir.flaeche),
  ];
  return winde.some((wind) => enthaelt(wind, x, y)) ? 'wind' : 'keiner';
}

/** Wind und Strömung schieben, wen sie an der Körpermitte erfassen. */
function findeStroemung({ stroemungen }: Bauteile, { links, rechts, unten, oben }: Kasten): number {
  const [x, y] = [(links + rechts) / 2, (unten + oben) / 2];
  return stroemungen
    .filter(({ flaeche }) => enthaelt(flaeche, x, y))
    .reduce((summe, { tempo }) => summe + tempo, 0);
}

const findeZaehigkeit = (belag?: Belag['art']): number => (belag === 'honig' ? HONIGTEMPO : 1);

const findeBand = (belag?: Belag['art']): number =>
  belag === 'rechts' ? BANDTEMPO : belag === 'links' ? -BANDTEMPO : 0;

const findeTempo = (zauber?: Zauberart, strecke?: Streckenart): number =>
  Math.max(zauber === 'flitz' ? FLITZTEMPO : 1, strecke === 'sausen' ? SAUSETEMPO : 1);

/** Schaut, worin und worauf eine Figur gerade steht. `flaeche` ist ihr Umriss. */
export function spuere(teile: Bauteile, flaeche: Kasten, zaubert: boolean, uhr = 0): Umgebung {
  const x = (flaeche.links + flaeche.rechts) / 2;
  // Die Füße stehen genau auf der Kante, deshalb wird ein Stück darüber gesucht
  const belag = teile.belaege.find((stueck) => enthaelt(stueck.flaeche, x, flaeche.unten + 1))?.art;
  const zauber = zaubert ? teile.zauber : undefined;
  const strecke = findeStrecke(teile.strecken, x)?.art;
  return {
    schwerkraft: teile.schwerkraft * (zauber === 'mond' ? MONDANTEIL : 1),
    lauftempo: findeTempo(zauber, strecke) * findeZaehigkeit(belag),
    auftrieb: strecke === 'fliegen' ? 'fluegel' : findeAuftrieb(teile, flaeche, uhr),
    glatt: belag === 'eis',
    schub: findeBand(belag) + findeStroemung(teile, flaeche),
  };
}
