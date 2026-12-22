import type Phaser from 'phaser';
import { WELTHOEHE } from '../kern/leinwand.ts';
import { maleBoden, maleVordergrund } from './papier/boden.ts';
import { maleHimmel, maleWolken } from './papier/himmel.ts';
import { KACHELBREITE } from './papier/kachel.ts';
import { maleFerneHuegel, maleNaheHuegel } from './papier/landschaft.ts';
import { FIGURMASS, malePlatzhalterfigur } from './papier/platzhalterfigur.ts';
import { bemale, FEINHEIT } from './papier/zeichenblatt.ts';
import type { Stift } from './papier/zeichenblatt.ts';

export const FIGURENANZAHL = 40;
export const FIGURENBOGEN = 'figuren';
export const SCHNIPSEL = 'schnipsel';
const SPALTEN = 10;
const SCHNIPSELMASS = 14;

export interface Ebene {
  readonly name: string;
  readonly oben: number;
  readonly hoehe: number;
  /** Anteil der Kamerabewegung: 0 steht still, 1 läuft mit der Spielebene. */
  readonly tempo: number;
  readonly male: (stift: Stift, hoehe: number) => void;
}

export const HINTERGRUND: readonly Ebene[] = [
  { name: 'himmel', oben: 0, hoehe: WELTHOEHE, tempo: 0, male: maleHimmel },
  { name: 'wolken', oben: 40, hoehe: 300, tempo: 0.1, male: maleWolken },
  { name: 'ferne-huegel', oben: 400, hoehe: 380, tempo: 0.25, male: maleFerneHuegel },
  { name: 'nahe-huegel', oben: 470, hoehe: 400, tempo: 0.5, male: maleNaheHuegel },
  { name: 'boden', oben: 826, hoehe: 198, tempo: 1, male: maleBoden },
];

export const VORDERGRUND: Ebene = {
  name: 'vordergrund',
  oben: 884,
  hoehe: 140,
  tempo: 1.4,
  male: maleVordergrund,
};

export function figurbild(nummer: number): string {
  return `figur-${nummer}`;
}

function maleFigurenbogen(stift: Stift): void {
  for (let nummer = 0; nummer < FIGURENANZAHL; nummer += 1) {
    stift.save();
    stift.translate(
      (nummer % SPALTEN) * FIGURMASS.breite,
      Math.floor(nummer / SPALTEN) * FIGURMASS.hoehe,
    );
    malePlatzhalterfigur(stift, nummer);
    stift.restore();
  }
  stift.fillStyle = '#ffffff';
  stift.fillRect(0, (FIGURENANZAHL / SPALTEN) * FIGURMASS.hoehe, SCHNIPSELMASS, SCHNIPSELMASS);
}

/** Alle Figuren und Schnipsel liegen auf einem Bogen, damit sie in einem Aufruf gezeichnet werden. */
function legeFigurenbogenAn(texturen: Phaser.Textures.TextureManager): void {
  const reihen = FIGURENANZAHL / SPALTEN;
  const masse = {
    breite: SPALTEN * FIGURMASS.breite,
    hoehe: reihen * FIGURMASS.hoehe + SCHNIPSELMASS,
  };
  const bogen = bemale(texturen, FIGURENBOGEN, masse, maleFigurenbogen);
  const [breite, hoehe] = [FIGURMASS.breite * FEINHEIT, FIGURMASS.hoehe * FEINHEIT];
  for (let nummer = 0; nummer < FIGURENANZAHL; nummer += 1) {
    const [x, y] = [(nummer % SPALTEN) * breite, Math.floor(nummer / SPALTEN) * hoehe];
    bogen.add(figurbild(nummer), 0, x, y, breite, hoehe);
  }
  const rand = SCHNIPSELMASS * FEINHEIT;
  bogen.add(SCHNIPSEL, 0, 0, reihen * hoehe, rand, rand);
}

export function legeBilderAn(texturen: Phaser.Textures.TextureManager): void {
  for (const { name, hoehe, male } of [...HINTERGRUND, VORDERGRUND]) {
    bemale(texturen, name, { breite: KACHELBREITE, hoehe }, (stift) => male(stift, hoehe));
  }
  legeFigurenbogenAn(texturen);
}
