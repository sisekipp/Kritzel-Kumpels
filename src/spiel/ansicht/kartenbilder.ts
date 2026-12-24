import type Phaser from 'phaser';
import { WELTHOEHE } from '../kern/leinwand.ts';
import { Kartenweg } from '../kern/kartenweg.ts';
import { STATIONEN } from '../kern/weltkarte.ts';
import type { Station } from '../kern/weltkarte.ts';
import { klebeWatte } from './papier/himmel.ts';
import { KACHELBREITE } from './papier/kachel.ts';
import { BLATTZAHL, maleLandkarte } from './papier/landkarte.ts';
import { maleStation, maleWegmarke, STATIONSBLATT, WEGMARKE } from './papier/stationsbild.ts';
import type { Stationslage } from './papier/stationsbild.ts';
import { bemale } from './papier/zeichenblatt.ts';

export const KARTENWEG = new Kartenweg(STATIONEN);
export const BLAETTER = Array.from({ length: BLATTZAHL }, (_, nummer) => `landkarte-${nummer}`);
export const MARKENBILD = { offen: 'wegmarke-offen', zu: 'wegmarke-zu' } as const;
export const KARTENWOLKE = 'kartenwolke';
const WOLKE = { breite: 350, hoehe: 200 } as const;

export const stationsbild = (nummer: number, lage: Stationslage) => `station-${nummer}-${lage}`;

function moeglicheLagen({ art }: Station): readonly Stationslage[] {
  switch (art) {
    case 'level':
      return ['zu', 'offen', 'geschafft'];
    case 'baustelle':
      return ['zu', 'baustelle'];
    default:
      return [];
  }
}

/** Alle Bilder der Weltkarte, einzeln malbar wie die der Level. */
export function kartenauftraege(texturen: Phaser.Textures.TextureManager): (() => void)[] {
  return [
    ...BLAETTER.map((name, nummer) => () => {
      const blatt = { breite: KACHELBREITE, hoehe: WELTHOEHE };
      bemale(texturen, name, blatt, (stift) => maleLandkarte(stift, nummer, KARTENWEG.punkte));
    }),
    ...STATIONEN.flatMap((station) =>
      moeglicheLagen(station).map((lage) => () => {
        const { nummer } = station;
        bemale(texturen, stationsbild(nummer, lage), STATIONSBLATT, (stift) => {
          maleStation(stift, nummer, lage);
        });
      }),
    ),
    () => {
      bemale(texturen, MARKENBILD.offen, WEGMARKE, (stift) => maleWegmarke(stift, true));
      bemale(texturen, MARKENBILD.zu, WEGMARKE, (stift) => maleWegmarke(stift, false));
    },
    () => {
      const { breite, hoehe } = WOLKE;
      bemale(texturen, KARTENWOLKE, WOLKE, (stift) => klebeWatte(stift, breite / 2, hoehe / 2, 14));
    },
  ];
}
