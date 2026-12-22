import type Phaser from 'phaser';
import { WELTHOEHE } from '../kern/leinwand.ts';
import { maleBoden } from './papier/boden.ts';
import { maleHimmel, maleWolken } from './papier/himmel.ts';
import { KACHELBREITE } from './papier/kachel.ts';
import { stapleBecher, stelleKiste, stelleStiftzaun } from './papier/kleinkram.ts';
import { maleDorf, maleFerneHuegel } from './papier/landschaft.ts';
import { maleBodenschatten, maleLicht, maleVordergrund } from './papier/vordergrund.ts';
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

export const VORDERGRUND: Ebene = {
  name: 'vordergrund',
  oben: 874,
  hoehe: 150,
  tempo: 1.45,
  unschaerfe: 5,
  male: maleVordergrund,
};

export type Requisit = 'zaun' | 'becher' | 'kiste';

export const REQUISITEN: Record<Requisit, Blattmasse> = {
  zaun: { breite: 320, hoehe: 150 },
  becher: { breite: 250, hoehe: 215 },
  kiste: { breite: 190, hoehe: 130 },
};

function maleRequisiten(texturen: Phaser.Textures.TextureManager): void {
  const { zaun, becher, kiste } = REQUISITEN;
  bemale(texturen, 'zaun', zaun, (stift) => stelleStiftzaun(stift, zaun));
  bemale(texturen, 'becher', becher, (stift) => stapleBecher(stift, becher.hoehe));
  bemale(texturen, 'kiste', kiste, (stift) =>
    stelleKiste(stift, { x: 4, y: 4, breite: kiste.breite - 20, hoehe: kiste.hoehe - 14 }),
  );
}

export function legeBilderAn(texturen: Phaser.Textures.TextureManager): void {
  for (const { name, hoehe, unschaerfe = 0, male } of [...HINTERGRUND, VORDERGRUND]) {
    const masse = { breite: KACHELBREITE, hoehe, unschaerfe };
    bemale(texturen, name, masse, (stift) => male(stift, hoehe));
  }
  const [licht, schatten] = [
    { breite: 256, hoehe: 192 },
    { breite: 120, hoehe: 30 },
  ];
  bemale(texturen, LICHT, licht, (stift) => maleLicht(stift, licht));
  bemale(texturen, BODENSCHATTEN, schatten, (stift) => maleBodenschatten(stift, schatten));
  bemale(texturen, SCHNIPSEL, { breite: 14, hoehe: 14 }, (stift) => {
    stift.fillStyle = '#ffffff';
    stift.fillRect(1, 1, 12, 12);
  });
  maleRequisiten(texturen);
}
