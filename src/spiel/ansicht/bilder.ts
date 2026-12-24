import type Phaser from 'phaser';
import { KACHELBREITE } from './papier/kachel.ts';
import { stapleBecher, stelleKiste, stelleStiftzaun } from './papier/kleinkram.ts';
import { maleBodenschatten, maleLicht } from './papier/vordergrund.ts';
import type { Ebene, Weltbild } from './papier/welten/weltbild.ts';
import { WIESE } from './papier/welten/wiese.ts';
import { bemale } from './papier/zeichenblatt.ts';
import type { Blattmasse, Stift } from './papier/zeichenblatt.ts';

export const SCHNIPSEL = 'schnipsel';
export const BODENSCHATTEN = 'bodenschatten';
export const LICHT = 'licht';
export const HINTERGRUND: readonly Ebene[] = WIESE.ebenen;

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

/** Ein Bild, das noch gemalt werden muss. */
export interface Bild {
  readonly name: string;
  readonly masse: Blattmasse;
  readonly male: (stift: Stift) => void;
}

export const maleBild = (
  texturen: Phaser.Textures.TextureManager,
  { name, masse, male }: Bild,
): void => void bemale(texturen, name, masse, male);

/** Landschaft einer Welt samt den Büscheln vor der Kamera. */
export function landschaftsbilder({ ebenen, bueschel }: Weltbild): Bild[] {
  return [
    ...ebenen.map(({ name, hoehe, unschaerfe = 0, male }) => ({
      name,
      masse: { breite: KACHELBREITE, hoehe, unschaerfe },
      male: (stift: Stift) => male(stift, hoehe),
    })),
    ...BUESCHEL.namen.map((name, nummer) => ({
      name,
      masse: BUESCHEL,
      male: (stift: Stift) => bueschel(stift, BUESCHEL, nummer),
    })),
  ];
}

/** Licht, Schatten und Schnipsel braucht jede Szene. */
export function grundbilder(): Bild[] {
  const licht = { breite: 256, hoehe: 192 };
  const schatten = { breite: 120, hoehe: 30 };
  return [
    { name: LICHT, masse: licht, male: (stift) => maleLicht(stift, licht) },
    { name: BODENSCHATTEN, masse: schatten, male: (stift) => maleBodenschatten(stift, schatten) },
    {
      name: SCHNIPSEL,
      masse: { breite: 14, hoehe: 14 },
      male: (stift) => {
        stift.fillStyle = '#ffffff';
        stift.fillRect(1, 1, 12, 12);
      },
    },
  ];
}

function requisitenbilder(): Bild[] {
  const { zaun, becher, kiste } = REQUISITEN;
  return [
    { name: 'zaun', masse: zaun, male: (stift) => stelleStiftzaun(stift, zaun) },
    { name: 'becher', masse: becher, male: (stift) => stapleBecher(stift, becher.hoehe) },
    {
      name: 'kiste',
      masse: kiste,
      male: (stift) => {
        const { breite, hoehe } = kiste;
        stelleKiste(stift, { x: 4, y: 4, breite: breite - 20, hoehe: hoehe - 14 });
      },
    },
  ];
}

/** Alle festen Bilder der Belastungsszene als einzelne Schritte. */
export function malauftraege(texturen: Phaser.Textures.TextureManager): (() => void)[] {
  return [...landschaftsbilder(WIESE), ...grundbilder(), ...requisitenbilder()].map(
    (bild) => () => maleBild(texturen, bild),
  );
}
