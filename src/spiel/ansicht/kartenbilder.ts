import type Phaser from 'phaser';
import { Kartenweg } from '../kern/kartenweg.ts';
import { STATIONEN } from '../kern/weltkarte.ts';
import { klebeWatte } from './papier/himmel.ts';
import { maleStation, maleWegmarke, STATIONSBLATT, WEGMARKE } from './papier/stationsbild.ts';
import type { Stationslage } from './papier/stationsbild.ts';
import { bemale } from './papier/zeichenblatt.ts';

export const KARTENWEG = new Kartenweg(STATIONEN);
export const MARKENBILD = { offen: 'wegmarke-offen', zu: 'wegmarke-zu' } as const;
export const KARTENWOLKE = 'kartenwolke';
const WOLKE = { breite: 350, hoehe: 200 } as const;

export const stationsbild = (nummer: number, lage: Stationslage) => `station-${nummer}-${lage}`;

const LAGEN = ['zu', 'offen', 'geschafft'] as const satisfies readonly Stationslage[];

/** Was auf der Landschaft der Weltkarte liegt, einzeln malbar wie die Bilder der Level. */
export function kartenauftraege(texturen: Phaser.Textures.TextureManager): (() => void)[] {
  return [
    ...STATIONEN.filter(({ art }) => art === 'level').flatMap(({ nummer }) =>
      LAGEN.map((lage) => () => {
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
