import type Phaser from 'phaser';
import { WELTHOEHE } from '../kern/leinwand.ts';
import { maleBoden } from './papier/boden.ts';
import { maleHimmel, maleWolken } from './papier/himmel.ts';
import { KACHELBREITE } from './papier/kachel.ts';
import { stapleBecher, stelleKiste, stelleStiftzaun } from './papier/kleinkram.ts';
import { maleDorf, maleFerneHuegel } from './papier/landschaft.ts';
import { maleBodenschatten, maleBueschel, maleLicht } from './papier/vordergrund.ts';
import { bemale } from './papier/zeichenblatt.ts';
import type { Blattmasse, Stift } from './papier/zeichenblatt.ts';

export const SCHNIPSEL = 'schnipsel';
export const BODENSCHATTEN = 'bodenschatten';
export const LICHT = 'licht';

export interface Ebene {
  readonly name: string;
  readonly oben: number;
  readonly hoehe: number;
  /** Anteil der Kamerabewegung: 0 steht still, 1 läuft mit der Spielebene. */
  readonly tempo: number;
  /** Nur die Spielebene ist scharf, alles davor und dahinter verschwimmt wie bei einem Modellfoto. */
  readonly unschaerfe?: number;
  readonly male: (stift: Stift, hoehe: number) => void;
}

export const HINTERGRUND: readonly Ebene[] = [
  { name: 'himmel', oben: 0, hoehe: WELTHOEHE, tempo: 0, unschaerfe: 2.5, male: maleHimmel },
  { name: 'wolken', oben: 0, hoehe: 330, tempo: 0.12, unschaerfe: 1.6, male: maleWolken },
  { name: 'ferne', oben: 430, hoehe: 380, tempo: 0.25, unschaerfe: 4, male: maleFerneHuegel },
  { name: 'dorf', oben: 410, hoehe: 410, tempo: 0.5, unschaerfe: 1.1, male: maleDorf },
  { name: 'boden', oben: 778, hoehe: 246, tempo: 1, male: maleBoden },
];

export const BUESCHEL = {
  namen: ['bueschel1', 'bueschel2'],
  breite: 340,
  hoehe: 150,
  unschaerfe: 5,
} as const;

export type Requisit = 'zaun' | 'becher' | 'kiste';

export const REQUISITEN: Record<Requisit, Blattmasse> = {
  zaun: { breite: 320, hoehe: 150 },
  becher: { breite: 250, hoehe: 215 },
  kiste: { breite: 190, hoehe: 130 },
};

/** Alle festen Bilder als einzelne Schritte, damit dazwischen der Ladebalken weiterrücken kann. */
export function malauftraege(texturen: Phaser.Textures.TextureManager): (() => void)[] {
  const auftrag = (name: string, masse: Blattmasse, male: (stift: Stift) => void) => () => {
    bemale(texturen, name, masse, male);
  };
  const { zaun, becher, kiste } = REQUISITEN;
  const [licht, schatten] = [
    { breite: 256, hoehe: 192 },
    { breite: 120, hoehe: 30 },
  ];
  return [
    ...HINTERGRUND.map(({ name, hoehe, unschaerfe = 0, male }) =>
      auftrag(name, { breite: KACHELBREITE, hoehe, unschaerfe }, (stift) => male(stift, hoehe)),
    ),
    ...BUESCHEL.namen.map((name, nummer) =>
      auftrag(name, BUESCHEL, (stift) => maleBueschel(stift, BUESCHEL, nummer)),
    ),
    auftrag(LICHT, licht, (stift) => maleLicht(stift, licht)),
    auftrag(BODENSCHATTEN, schatten, (stift) => maleBodenschatten(stift, schatten)),
    auftrag(SCHNIPSEL, { breite: 14, hoehe: 14 }, (stift) => {
      stift.fillStyle = '#ffffff';
      stift.fillRect(1, 1, 12, 12);
    }),
    auftrag('zaun', zaun, (stift) => stelleStiftzaun(stift, zaun)),
    auftrag('becher', becher, (stift) => stapleBecher(stift, becher.hoehe)),
    auftrag('kiste', kiste, (stift) => {
      const { breite, hoehe } = kiste;
      stelleKiste(stift, { x: 4, y: 4, breite: breite - 20, hoehe: hoehe - 14 });
    }),
  ];
}
