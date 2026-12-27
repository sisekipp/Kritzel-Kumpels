import { rohr } from '../bretter/gebaut.ts';
import { spanneHimmel } from '../himmel.ts';
import { kammhoehe, ueberDieNaht } from '../kachel.ts';
import { stelleHuegel } from '../landschaft.ts';
import type { Stift } from '../zeichenblatt.ts';
import { aufgestellt, stelleAuf } from './aufstellen.ts';
import { schichte } from './ebenen.ts';
import {
  haengeRohre,
  maleGewoelbe,
  maleRohrwerk,
  maleTunnelbogen,
  mauereKanal,
} from './kanalbau.ts';
import {
  kanalrand,
  maleGiftschleim,
  maleKanalbueschel,
  maleKanalrohr,
  maleTonne,
  maleVentil,
} from './kanalteile.ts';
import { klotzAus } from './kloetze.ts';
import { reiheAuf } from './nahes.ts';
import { maleWannenboot } from './wannenboot.ts';
import type { Weltbild } from './weltbild.ts';

const SIMS = { mitte: 344, hub: 10, wellen: 3, versatz: 0.9 } as const;

function maleSeitentunnel(stift: Stift, hoehe: number): void {
  const strom = { mitte: 306, hub: 9, wellen: 6, versatz: 1.4 };
  ueberDieNaht(stift, (versetzt) => {
    stelleAuf(versetzt, () => 322, [
      [120, 1.05, maleTunnelbogen],
      [460, 1.28, maleTunnelbogen],
      [800, 1.05, maleTunnelbogen],
      [1140, 1.28, maleTunnelbogen],
    ]);
  });
  stelleHuegel(stift, { welle: strom, hoehe, farbe: '#74c0b0', saat: 251, kante: '#d8f8ea' });
}

function maleKanalleben(stift: Stift, hoehe: number): void {
  ueberDieNaht(stift, (versetzt) => {
    stelleAuf(versetzt, (x) => kammhoehe(x, SIMS) + 14, [
      [150, 1.02, maleRohrwerk],
      [420, 1, maleWannenboot],
      [640, 1.05, maleTonne],
      [860, 1.1, maleRohrwerk],
      [1100, 0.98, maleKanalrohr],
      [1275, 0.86, maleTonne],
    ]);
  });
  stelleHuegel(stift, { welle: SIMS, hoehe, farbe: '#98ac90', saat: 252, kante: '#dce8c4' });
}

export const KANAL: Weltbild = {
  ebenen: schichte({
    himmel: (stift, hoehe) => {
      spanneHimmel(stift, hoehe, ['#5c8a88', '#86b0a0', '#c8dcb0']);
      maleGewoelbe(stift, hoehe);
    },
    wolken: haengeRohre,
    ferne: maleSeitentunnel,
    dorf: maleKanalleben,
    nah: reiheAuf(6, kanalrand),
    boden: {
      flaeche: ['#6c8078', '#849a8c', '#a0b4a0'],
      weg: '#d8dcc4',
      saum: '#94d450',
      saumlicht: 'rgb(240 255 200 / 75%)',
      pappe: '#6a5c58',
      saumart: 'tropfen',
      baender: ['#ffd043', '#e4505a'],
    },
  }),
  bueschel: maleKanalbueschel,
  brett: rohr,
  huegel: { farbe: '#849a8c', weg: 'rgb(222 226 204 / 95%)' },
  klotz: klotzAus({ farbe: '#d0c0a8', kante: '#5c4438', rundung: 8, muster: mauereKanal }),
  deko: {
    kanalrohr: aufgestellt(240, 230, maleKanalrohr),
    tonne: aufgestellt(160, 220, maleTonne),
    ventil: aufgestellt(230, 220, maleVentil),
  },
  trampolin: 'tuch',
  sinkt: 'stein',
  gefahr: maleGiftschleim,
  grund: { art: 'wellen', farben: ['#6cb84c', '#8cd05c'], kante: '#e4ffb8', tiefe: '#3c7c44' },
  aufwind: 0xd8_ff_d0,
  wetter: {
    bild: 'bausch',
    farben: [0xc8_f0_f8, 0xd8_ff_c0],
    groesse: 0.08,
    fall: 1.6,
    dichte: 0.5,
  },
  leben: [
    { bild: 'ratte', art: 'springt', hoehe: 756, weite: 1200, dauer: 3.8, mass: 0.7 },
    { bild: 'krokodil', art: 'springt', hoehe: 764, weite: 2300, dauer: 6.4, mass: 0.9 },
    { bild: 'fledermaus', art: 'zieht', hoehe: 280, weite: 1600, dauer: 19, mass: 0.7 },
  ],
};
