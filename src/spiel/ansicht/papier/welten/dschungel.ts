import { astAus } from '../bretter/natur.ts';
import { block, klebe, strich } from '../formen.ts';
import { haengeSonne, spanneHimmel } from '../himmel.ts';
import { kammhoehe, ueberDieNaht } from '../kachel.ts';
import { stelleHuegel } from '../landschaft.ts';
import type { Stift } from '../zeichenblatt.ts';
import { schichte } from './ebenen.ts';
import { klotzAus, sprenkle } from './kloetze.ts';
import type { Weltbild } from './weltbild.ts';
import {
  stelleUrwaldbaum,
  haengeRanken,
  stelleTempel,
  stelleGoetze,
  stelleBlume,
  maleFarn,
  maleFarnbusch,
} from './dschungelteile.ts';

const UFER = { mitte: 336, hub: 26, wellen: 2, versatz: 1.1 } as const;

function maleBlaetterdach(stift: Stift, hoehe: number): void {
  const hinten = { mitte: 96, hub: 40, wellen: 4, versatz: 0.4 };
  const vorne = { mitte: 210, hub: 34, wellen: 5, versatz: 1.8 };
  stelleHuegel(stift, { welle: hinten, hoehe, farbe: '#7cc0a0', saat: 91, kante: '#b8e0c0' });
  ueberDieNaht(stift, (versetzt) => {
    // Wasserfall zwischen den Bergen
    klebe(versetzt, block([610, 110], 86, 280, 20), '#c9f0f8', 2);
    [626, 650, 676].forEach((x) => strich(versetzt, ['#ffffff', 7], [x, 118], [x, 380]));
  });
  stelleHuegel(stift, { welle: vorne, hoehe, farbe: '#4fa574', saat: 92, kante: '#8fd0a0' });
}

function maleUrwald(stift: Stift, hoehe: number): void {
  const auf = (x: number) => kammhoehe(x, UFER) + 20;
  ueberDieNaht(stift, (versetzt) => {
    stelleUrwaldbaum(versetzt, 120, auf(120), 295);
    stelleTempel(versetzt, 420, auf(420));
    stelleUrwaldbaum(versetzt, 690, auf(690), 265);
    stelleUrwaldbaum(versetzt, 860, auf(860), 305);
    stelleUrwaldbaum(versetzt, 1180, auf(1180), 280);
  });
  stelleHuegel(stift, { welle: UFER, hoehe, farbe: '#3f9a56', saat: 93, kante: '#8fd05f' });
}

export const DSCHUNGEL: Weltbild = {
  ebenen: schichte({
    himmel: (stift, hoehe) => {
      spanneHimmel(stift, hoehe, ['#58c0b8', '#bfe8c0', '#fdf3bf']);
      haengeSonne(stift, 980, 210);
    },
    wolken: haengeRanken,
    ferne: maleBlaetterdach,
    dorf: maleUrwald,
    nah: (stift, hoehe) =>
      ueberDieNaht(stift, (versetzt) => {
        [90, 390, 560, 880, 1240].forEach((x, i) =>
          maleFarnbusch(versetzt, x, hoehe, 1 + (i % 3) * 0.18),
        );
      }),
    boden: {
      flaeche: ['#2f7a44', '#459a50', '#6cbd5a'],
      weg: '#c9a878',
      saum: '#4fa854',
      saumlicht: 'rgb(210 255 170 / 60%)',
      pappe: '#9a7048',
      saumart: 'fransen',
      baender: ['#f28bc0', '#ffd043'],
    },
  }),
  bueschel: maleFarn,
  brett: astAus('#8f6238', '#57b95d'),
  huegel: { farbe: '#4fa854', weg: 'rgb(201 168 120 / 95%)' },
  klotz: klotzAus({
    farbe: '#b9ae93',
    kante: '#75694f',
    rundung: 8,
    muster: (stift, rahmen) => {
      sprenkle(['rgb(87 185 93 / 45%)', 'rgb(90 80 60 / 22%)'])(stift, rahmen);
      stift.fillStyle = '#6cbd5a';
      stift.fillRect(rahmen.x, rahmen.y, rahmen.breite, 14);
    },
  }),
  deko: {
    urwaldbaum: {
      masse: { breite: 400, hoehe: 520 },
      male: (stift) => stelleUrwaldbaum(stift, 200, 514, 470),
      wiegt: 0.014,
    },
    farn: {
      masse: { breite: 260, hoehe: 160 },
      male: (stift) => maleFarn(stift, { breite: 260, hoehe: 154 }, 0),
      wiegt: 0.03,
    },
    riesenblume: { masse: { breite: 210, hoehe: 256 }, male: stelleBlume, wiegt: 0.045 },
    goetze: { masse: { breite: 200, hoehe: 208 }, male: stelleGoetze },
  },
  trampolin: 'tuch',
  grund: { art: 'wellen', farben: ['#4f9f8c', '#63b89c'], kante: '#dcf6e4', tiefe: '#28566a' },
  aufwind: 0xd8_ff_e0,
  wetter: {
    bild: 'schnipsel',
    farben: [0x57_b9_5d, 0x8f_d0_5f, 0xf2_8b_c0],
    groesse: 0.8,
    fall: 0.6,
    dichte: 0.3,
  },
  leben: [
    { bild: 'papagei', art: 'zieht', hoehe: 250, weite: 1900, dauer: 23, mass: 0.55 },
    { bild: 'schmetterling', art: 'zieht', hoehe: 420, weite: 1500, dauer: 41, mass: 0.4 },
    { bild: 'schaukelaeffchen', art: 'schaukelt', hoehe: -20, weite: 1700, dauer: 4.2, mass: 0.6 },
  ],
};
