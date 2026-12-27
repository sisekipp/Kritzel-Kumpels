import { bohlenAus } from '../bretter/gebaut.ts';
import { klebeWatte, spanneHimmel, haengeSonne } from '../himmel.ts';
import { kammhoehe, ueberDieNaht } from '../kachel.ts';
import { stelleHuegel } from '../landschaft.ts';
import type { Stift } from '../zeichenblatt.ts';
import { aufgestellt, stelleAuf } from './aufstellen.ts';
import { schichte } from './ebenen.ts';
import { klotzAus } from './kloetze.ts';
import { reiheAuf } from './nahes.ts';
import {
  maleDampflok,
  malePferdewanne,
  malePlanwagen,
  maleTafelberg,
  maleWasserturm,
} from './praerieteile.ts';
import type { Weltbild } from './weltbild.ts';
import {
  maleKakteen,
  maleKaktusfreund,
  maleSaloon,
  maleWagenrad,
  maleWesternbueschel,
  nagleBretter,
  westernrand,
} from './westernteile.ts';

const STRASSE = { mitte: 344, hub: 16, wellen: 2, versatz: 0.4 } as const;

function maleTafelberge(stift: Stift, hoehe: number): void {
  const fuss = { mitte: 288, hub: 14, wellen: 4, versatz: 2 };
  ueberDieNaht(stift, (versetzt) => {
    stelleAuf(versetzt, (x) => kammhoehe(x, fuss) + 24, [
      [170, 1, maleTafelberg],
      [430, 0.6, maleTafelberg],
      [840, 1.12, maleTafelberg],
      [1150, 0.72, maleTafelberg],
    ]);
  });
  stelleHuegel(stift, { welle: fuss, hoehe, farbe: '#e8a86c', saat: 231, kante: '#ffdca0' });
}

function maleHauptstrasse(stift: Stift, hoehe: number): void {
  ueberDieNaht(stift, (versetzt) => {
    stelleAuf(versetzt, (x) => kammhoehe(x, STRASSE) + 16, [
      [90, 1.02, maleWasserturm],
      [300, 0.95, malePferdewanne],
      [540, 0.98, malePlanwagen],
      [760, 1.1, maleKaktusfreund],
      [1010, 0.9, maleSaloon],
      [1230, 0.8, maleKaktusfreund],
    ]);
  });
  stelleHuegel(stift, { welle: STRASSE, hoehe, farbe: '#f0bc78', saat: 232, kante: '#ffe8b4' });
}

export const WESTERN: Weltbild = {
  ebenen: schichte({
    himmel: (stift, hoehe) => {
      spanneHimmel(stift, hoehe, ['#5cb0d8', '#ffd09c', '#ffb47c']);
      haengeSonne(stift, 660, 250);
    },
    wolken: (stift) => {
      ueberDieNaht(stift, (versetzt) => {
        klebeWatte(versetzt, 240, 110, 71);
        klebeWatte(versetzt, 1060, 150, 72);
      });
    },
    ferne: maleTafelberge,
    dorf: maleHauptstrasse,
    nah: reiheAuf(6, westernrand),
    boden: {
      flaeche: ['#d08848', '#e4a464', '#f4c084'],
      weg: '#ffe2ac',
      saum: '#d8644a',
      saumlicht: 'rgb(255 224 170 / 70%)',
      pappe: '#a05c34',
      saumart: 'tropfen',
      baender: ['#4fa8b8', '#ffd043'],
    },
  }),
  bueschel: maleWesternbueschel,
  brett: bohlenAus('#b5653f', '#ffe0a0'),
  huegel: { farbe: '#e4a464', weg: 'rgb(255 232 184 / 95%)' },
  klotz: klotzAus({ farbe: '#d8965c', kante: '#7a4a2c', rundung: 5, muster: nagleBretter }),
  deko: {
    saloon: aufgestellt(330, 326, maleSaloon),
    kaktus: { ...aufgestellt(180, 250, maleKaktusfreund), wiegt: 0.02 },
    wagenrad: aufgestellt(180, 166, maleWagenrad),
  },
  trampolin: 'tuch',
  sinkt: 'stein',
  lore: maleDampflok,
  gefahr: maleKakteen,
  grund: { art: 'watte', farben: ['#e0a468', '#f4c890'], kante: '#b8743c', tiefe: '#9a5834' },
  aufwind: 0xff_e4_b8,
  wetter: {
    bild: 'bausch',
    farben: [0xff_e0_a8, 0xf4_c0_80],
    groesse: 0.16,
    fall: 0.2,
    dichte: 0.6,
  },
  leben: [
    { bild: 'rollbusch', art: 'springt', hoehe: 756, weite: 1100, dauer: 3.4, mass: 0.7 },
    { bild: 'geier', art: 'zieht', hoehe: 230, weite: 1700, dauer: 30, mass: 0.8 },
    { bild: 'rollbusch', art: 'springt', hoehe: 740, weite: 1900, dauer: 5.1, mass: 0.5 },
  ],
};
