import { wabe } from '../bretter/natur.ts';
import { klebe, oval, punkt, strich } from '../formen.ts';
import { spanneHimmel } from '../himmel.ts';
import { kleiner } from '../inselbau.ts';
import { KACHELBREITE, kammhoehe, ueberDieNaht } from '../kachel.ts';
import { stelleHuegel } from '../landschaft.ts';
import type { Stift } from '../zeichenblatt.ts';
import { schichte } from './ebenen.ts';
import {
  honigrand,
  legeWaben,
  maleBienenkorb,
  maleBluete,
  maleHonigbueschel,
  maleHonigtopf,
  maleWabe,
  sechseck,
  stelleStacheln,
  zeigeWaben,
} from './honigteile.ts';
import { klotzAus } from './kloetze.ts';
import { reiheAuf } from './nahes.ts';
import type { Weltbild } from './weltbild.ts';

const WACHS = { mitte: 340, hub: 26, wellen: 3, versatz: 0.9 } as const;

function maleWabenhimmel(stift: Stift, hoehe: number): void {
  spanneHimmel(stift, hoehe, ['#ffb83c', '#ffd878', '#fff2c4']);
  const wand = { x: 0, y: 0, breite: KACHELBREITE, hoehe: hoehe * 0.72 };
  legeWaben(stift, wand, 62, (zelle) => {
    const toene = ['#ffd46a', undefined, '#ffe08c', undefined, '#ffc850'];
    return toene[zelle % toene.length];
  });
}

/** Von der Decke tropft zäher Honig. */
function lassHonigTropfen(stift: Stift): void {
  ueberDieNaht(stift, (versetzt) => {
    const guss = new Path2D();
    guss.moveTo(0, -20);
    for (const [i, tief] of [70, 160, 90, 210, 60, 130, 240, 80, 150, 100].entries()) {
      const links = i * 136;
      guss.lineTo(links, 34);
      guss.bezierCurveTo(links + 28, tief, links + 40, tief + 40, links + 68, tief + 40);
      guss.bezierCurveTo(links + 96, tief + 40, links + 108, tief, links + 136, 34);
    }
    guss.lineTo(KACHELBREITE, -20);
    guss.closePath();
    const rahmen = { x: 0, y: -20, breite: KACHELBREITE, hoehe: 320 };
    klebe(versetzt, { pfad: guss, rahmen }, '#f5a31c', 6);
    for (const [x, y] of [
      [205, 150],
      [478, 200],
      [885, 230],
      [1156, 140],
    ] as const) {
      klebe(versetzt, oval([x - 12, y], 7, 20), '#ffe08a', 0);
    }
  });
}

function maleKorbreihe(stift: Stift, hoehe: number): void {
  ueberDieNaht(stift, (versetzt) => {
    for (const [x, mass] of [
      [160, 0.95],
      [440, 0.7],
      [760, 1.05],
      [1100, 0.8],
    ] as const) {
      kleiner(mass, maleBienenkorb)(versetzt, x, 290);
    }
  });
  const wiese = { mitte: 276, hub: 24, wellen: 4, versatz: 0.2 };
  stelleHuegel(stift, { welle: wiese, hoehe, farbe: '#f0a838', saat: 371, kante: '#ffe49a' });
}

/** Wohnwaben, ein Honigbrunnen und Blumen, die beim Naschen zusehen. */
function maleWabendorf(stift: Stift, hoehe: number): void {
  const stelle = (versetzt: Stift, x: number, mass: number, male: (s: Stift) => void) =>
    kleiner(mass, male)(versetzt, x, kammhoehe(x, WACHS) + 18);
  ueberDieNaht(stift, (versetzt) => {
    stelle(versetzt, 130, 1.15, maleWabe);
    stelle(versetzt, 330, 0.95, (s) => maleBluete(s, '#a87ae0'));
    stelle(versetzt, 540, 1.15, maleBienenkorb);
    stelle(versetzt, 840, 1.25, maleHonigtopf);
    stelle(versetzt, 1020, 1.05, (s) => maleBluete(s, '#ff7a9a'));
    stelle(versetzt, 1210, 1, maleWabe);
    // Flugspuren der fleißigen Bienen
    for (const [x, y] of [
      [250, 60],
      [700, 90],
      [1130, 40],
    ] as const) {
      strich(
        versetzt,
        ['rgb(255 255 255 / 80%)', 4],
        [x - 70, y + 34],
        [x - 40, y + 8],
        [x - 14, y + 16],
      );
      klebe(versetzt, oval([x, y - 14], 8, 14, 0.3), '#ffffff', 1);
      klebe(versetzt, oval([x, y + 6], 20, 13), '#ffd043', 2);
      strich(versetzt, ['#3a2f45', 5], [x, y - 5], [x, y + 17]);
      punkt(versetzt, [x + 14, y + 3], 3, '#3a2f45');
    }
  });
  stelleHuegel(stift, { welle: WACHS, hoehe, farbe: '#ffc44a', saat: 372, kante: '#fff0b0' });
}

export const BIENENSTOCK: Weltbild = {
  ebenen: schichte({
    himmel: maleWabenhimmel,
    wolken: lassHonigTropfen,
    ferne: maleKorbreihe,
    dorf: maleWabendorf,
    nah: reiheAuf(6, honigrand),
    boden: {
      flaeche: ['#8fb83c', '#a8cc4c', '#c4e068'],
      weg: '#fff0c0',
      saum: '#f0941c',
      saumlicht: 'rgb(255 240 170 / 85%)',
      pappe: '#a8641c',
      saumart: 'tropfen',
      baender: ['#ffe27a', '#6a4430'],
    },
  }),
  bueschel: maleHonigbueschel,
  brett: wabe,
  huegel: { farbe: '#a8cc4c', weg: 'rgb(255 244 208 / 95%)' },
  klotz: klotzAus({ farbe: '#b8701c', kante: '#7a4414', rundung: 14, muster: zeigeWaben }),
  deko: {
    honigtopf: {
      masse: { breite: 220, hoehe: 270 },
      male: (stift) => kleiner(1, maleHonigtopf)(stift, 105, 264),
    },
    bluete: {
      masse: { breite: 200, hoehe: 330 },
      male: (stift) => kleiner(1, (s) => maleBluete(s, '#ff7a9a'))(stift, 100, 324),
      wiegt: 0.04,
    },
    wabe: {
      masse: { breite: 240, hoehe: 250 },
      male: (stift) => {
        kleiner(1, maleWabe)(stift, 120, 244);
        klebe(stift, sechseck(206, 30, 16), '#ffe27a', 2);
      },
    },
  },
  trampolin: 'ball',
  gefahr: stelleStacheln,
  grund: { art: 'glut', farben: ['#f0a020', '#ffb830'], kante: '#fff0a0', tiefe: '#b8641a' },
  aufwind: 0xff_f4_b0,
  wetter: {
    bild: 'bausch',
    farben: [0xff_f0_80, 0xff_d8_50, 0xff_ff_ff],
    groesse: 0.1,
    fall: -0.25,
    dichte: 0.8,
  },
  leben: [
    { bild: 'biene', art: 'zieht', hoehe: 250, weite: 1100, dauer: 20, mass: 0.8 },
    { bild: 'schmetterling', art: 'zieht', hoehe: 400, weite: 2300, dauer: 40, mass: 0.6 },
    { bild: 'raupe', art: 'springt', hoehe: 752, weite: 1700, dauer: 4.2, mass: 0.75 },
  ],
};
