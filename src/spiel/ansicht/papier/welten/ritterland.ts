import { mauerAus } from '../bretter/gebaut.ts';
import { haengeSonne, maleWolken, spanneHimmel } from '../himmel.ts';
import { kammhoehe, ueberDieNaht } from '../kachel.ts';
import { stelleHuegel } from '../landschaft.ts';
import type { Stift } from '../zeichenblatt.ts';
import { aufgestellt, stelleAuf } from './aufstellen.ts';
import { maleDornen, maleRitterbueschel } from './dornenteile.ts';
import { schichte } from './ebenen.ts';
import { klotzAus } from './kloetze.ts';
import { reiheAuf } from './nahes.ts';
import { maleBurgturm, maleKatapult, maleWappen, ritterrand } from './ritterteile.ts';
import {
  maleRitterzelt,
  maleSchloss,
  maleSteckenritter,
  maleTarndrache,
  mauereBurg,
} from './turnierteile.ts';
import type { Weltbild } from './weltbild.ts';

const ANGER = { mitte: 342, hub: 18, wellen: 3, versatz: 1.8 } as const;

function maleSchlossberge(stift: Stift, hoehe: number): void {
  const berg = { mitte: 256, hub: 34, wellen: 2, versatz: 0.2 };
  ueberDieNaht(stift, (versetzt) => {
    stelleAuf(versetzt, (x) => kammhoehe(x, berg) + 18, [
      [170, 0.74, maleSchloss],
      [860, 0.78, maleSchloss],
    ]);
  });
  stelleHuegel(stift, { welle: berg, hoehe, farbe: '#a4cc9c', saat: 241, kante: '#e4f0c4' });
  const wald = { mitte: 312, hub: 18, wellen: 5, versatz: 1.1 };
  stelleHuegel(stift, { welle: wald, hoehe, farbe: '#84b888', saat: 242, kante: '#c8e4b0' });
}

function maleTurnier(stift: Stift, hoehe: number): void {
  ueberDieNaht(stift, (versetzt) => {
    stelleAuf(versetzt, (x) => kammhoehe(x, ANGER) + 16, [
      [110, 1.05, maleRitterzelt('#e4505a')],
      [330, 0.96, maleSteckenritter],
      [600, 1.02, maleTarndrache],
      [820, 1.1, maleRitterzelt('#4f8fd8')],
      [1010, 0.8, maleKatapult],
      [1200, 0.98, maleRitterzelt('#8a6ac8')],
    ]);
  });
  stelleHuegel(stift, { welle: ANGER, hoehe, farbe: '#94c86c', saat: 243, kante: '#e4f4b4' });
}

export const RITTERLAND: Weltbild = {
  ebenen: schichte({
    himmel: (stift, hoehe) => {
      spanneHimmel(stift, hoehe, ['#6cb0ec', '#bcdcf6', '#fdf0d4']);
      haengeSonne(stift, 1060, 200);
    },
    wolken: maleWolken,
    ferne: maleSchlossberge,
    dorf: maleTurnier,
    nah: reiheAuf(6, ritterrand),
    boden: {
      flaeche: ['#5c9c50', '#78b860', '#9cd07c'],
      weg: '#dcd0c0',
      saum: '#b8acc4',
      saumlicht: 'rgb(255 250 255 / 70%)',
      pappe: '#8a7488',
      saumart: 'bloecke',
      baender: ['#e4505a', '#4f8fd8'],
    },
  }),
  bueschel: maleRitterbueschel,
  brett: mauerAus('#c3b8a4', '#e4505a'),
  huegel: { farbe: '#78b860', weg: 'rgb(230 220 206 / 95%)' },
  klotz: klotzAus({ farbe: '#988ca8', kante: '#6a5c7c', rundung: 6, muster: mauereBurg }),
  deko: {
    burgturm: aufgestellt(210, 452, maleBurgturm),
    wappen: aufgestellt(230, 226, maleWappen),
    katapult: aufgestellt(320, 200, maleKatapult),
  },
  trampolin: 'tuch',
  sinkt: 'stein',
  gefahr: maleDornen,
  grund: { art: 'wellen', farben: ['#4a9cc8', '#66b4dc'], kante: '#e2f6ff', tiefe: '#2c6c9c' },
  aufwind: 0xe8_f4_ff,
  wetter: {
    bild: 'schnipsel',
    farben: [0xe4_50_5a, 0xff_d0_43, 0x4f_8f_d8, 0xff_ff_ff],
    groesse: 0.8,
    fall: 0.6,
    dichte: 0.45,
  },
  leben: [
    { bild: 'ritterigel', art: 'springt', hoehe: 756, weite: 1400, dauer: 4.2, mass: 0.7 },
    { bild: 'drache', art: 'zieht', hoehe: 230, weite: 2700, dauer: 46, mass: 0.75 },
    { bild: 'schmetterling', art: 'zieht', hoehe: 360, weite: 1700, dauer: 25, mass: 0.6 },
  ],
};
