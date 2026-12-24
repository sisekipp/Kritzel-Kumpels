import type { Kasten } from '../welt.ts';
import type { Bauteile, Geysir } from './teile.ts';

/** Was an einer Stelle anders ist als auf gewöhnlichem Boden. */
export interface Umgebung {
  readonly schwerkraft: number;
  readonly lauftempo: number;
  /** An der Oberfläche schaut der Kopf heraus, von dort geht es mit einem Satz an Land. */
  readonly auftrieb: 'keiner' | 'wasser' | 'oberflaeche' | 'wind';
  readonly glatt: boolean;
  /** Bewegung des Bodens unter den Füßen in Welteinheiten je Sekunde. */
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
const BANDTEMPO = 190;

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

/** Schaut, worin und worauf eine Figur gerade steht. `flaeche` ist ihr Umriss. */
export function spuere(teile: Bauteile, flaeche: Kasten, zaubert: boolean, uhr = 0): Umgebung {
  const x = (flaeche.links + flaeche.rechts) / 2;
  // Die Füße stehen genau auf der Kante, deshalb wird ein Stück darüber gesucht
  const belag = teile.belaege.find((stueck) => enthaelt(stueck.flaeche, x, flaeche.unten + 1))?.art;
  const zauber = zaubert ? teile.zauber : undefined;
  return {
    schwerkraft: teile.schwerkraft * (zauber === 'mond' ? MONDANTEIL : 1),
    lauftempo: zauber === 'flitz' ? FLITZTEMPO : 1,
    auftrieb: findeAuftrieb(teile, flaeche, uhr),
    glatt: belag === 'eis',
    schub: belag === 'rechts' ? BANDTEMPO : belag === 'links' ? -BANDTEMPO : 0,
  };
}
