import { pilzreihe } from '../bretter/natur.ts';
import { spanneHimmel } from '../himmel.ts';
import { kammhoehe, ueberDieNaht } from '../kachel.ts';
import { stelleHuegel } from '../landschaft.ts';
import type { Stift } from '../zeichenblatt.ts';
import { schichte } from './ebenen.ts';
import { klotzAus, sprenkle } from './kloetze.ts';
import { haengeMond, streueSterne } from './nachthimmel.ts';
import { reiheAuf } from './nahes.ts';
import {
  leuchtfarbe,
  maleWaldbueschel,
  stelleKessel,
  stelleLeuchtpilz,
  stellePilzhaus,
  stelleZauberbaum,
  streueFunken,
  waldrand,
} from './waldteile.ts';
import type { Weltbild } from './weltbild.ts';

const LICHTUNG = { mitte: 338, hub: 22, wellen: 2, versatz: 0.5 } as const;

function maleFernenWald(stift: Stift, hoehe: number): void {
  ueberDieNaht(stift, (versetzt) => {
    for (let i = 0; i < 7; i += 1) {
      const x = 90 + i * 194;
      stelleZauberbaum(versetzt, x, 330, 250 + ((i * 41) % 60));
    }
  });
  const boden = { mitte: 262, hub: 22, wellen: 4, versatz: 0.9 };
  stelleHuegel(stift, { welle: boden, hoehe, farbe: '#3f5a88', saat: 181, kante: '#8ab8d8' });
}

function maleLichtung(stift: Stift, hoehe: number): void {
  const auf = (x: number) => kammhoehe(x, LICHTUNG) + 18;
  ueberDieNaht(stift, (versetzt) => {
    stelleZauberbaum(versetzt, 150, auf(150), 290);
    stelleLeuchtpilz(versetzt, { x: 370, y: auf(370), hoehe: 200, farbe: leuchtfarbe(0) });
    stelleLeuchtpilz(versetzt, { x: 480, y: auf(480), hoehe: 120, farbe: leuchtfarbe(3) });
    stelleZauberbaum(versetzt, 680, auf(680), 296);
    stelleLeuchtpilz(versetzt, { x: 900, y: auf(900), hoehe: 230, farbe: leuchtfarbe(1) });
    stelleZauberbaum(versetzt, 1110, auf(1110), 284);
    stelleLeuchtpilz(versetzt, { x: 1280, y: auf(1280), hoehe: 150, farbe: leuchtfarbe(2) });
  });
  stelleHuegel(stift, { welle: LICHTUNG, hoehe, farbe: '#3f7a78', saat: 182, kante: '#9ae8cc' });
}

export const ZAUBERWALD: Weltbild = {
  ebenen: schichte({
    himmel: (stift, hoehe) => {
      spanneHimmel(stift, hoehe, ['#241f58', '#4a3f8a', '#6a9ab0']);
      streueSterne(stift, 520, 31);
      haengeMond(stift, 380, 180, 82);
    },
    wolken: (stift) => {
      ueberDieNaht(stift, (versetzt) => {
        streueFunken(versetzt, 120, 90, '#b8f8e8');
        streueFunken(versetzt, 640, 160, '#e8c0ff');
        streueFunken(versetzt, 1060, 80, '#ffc8e8');
      });
    },
    ferne: maleFernenWald,
    dorf: maleLichtung,
    nah: reiheAuf(6, waldrand),
    boden: {
      flaeche: ['#2f5f68', '#428078', '#5fa088'],
      weg: '#c8b8e8',
      saum: '#7fe0c0',
      saumlicht: 'rgb(220 255 240 / 65%)',
      pappe: '#5a4478',
      saumart: 'fransen',
      baender: ['#d8a0ff', '#fff0a0'],
    },
  }),
  bueschel: maleWaldbueschel,
  brett: pilzreihe,
  huegel: { farbe: '#428078', weg: 'rgb(208 192 238 / 95%)' },
  klotz: klotzAus({
    farbe: '#6a5a88',
    kante: '#3a2f58',
    rundung: 20,
    muster: sprenkle(['rgb(127 240 216 / 45%)', 'rgb(40 30 70 / 28%)', 'rgb(230 190 255 / 40%)']),
  }),
  deko: {
    zauberbaum: {
      masse: { breite: 400, hoehe: 430 },
      male: (stift) => stelleZauberbaum(stift, 200, 424, 350),
      wiegt: 0.012,
    },
    pilzhaus: { masse: { breite: 320, hoehe: 312 }, male: stellePilzhaus },
    kessel: { masse: { breite: 220, hoehe: 200 }, male: stelleKessel },
  },
  trampolin: 'tuch',
  sinkt: 'blatt',
  grund: { art: 'wellen', farben: ['#3aa08c', '#52c8a4'], kante: '#c4ffe0', tiefe: '#1d4a5c' },
  aufwind: 0xd0_ff_f0,
  wetter: {
    bild: 'bausch',
    farben: [0xf0_ff_a0, 0xa0_ff_e0, 0xff_d0_ff],
    groesse: 0.16,
    fall: -0.25,
    dichte: 0.6,
  },
  leben: [
    { bild: 'gluehwurm', art: 'zieht', hoehe: 300, weite: 1100, dauer: 30, mass: 0.5 },
    { bild: 'eule', art: 'zieht', hoehe: 200, weite: 2200, dauer: 40, mass: 0.6 },
    { bild: 'einhorn', art: 'springt', hoehe: 750, weite: 1800, dauer: 4, mass: 0.85 },
  ],
};
