import { knochen } from '../bretter/natur.ts';
import { eck, klebe, strich } from '../formen.ts';
import { haengeSonne, maleWolken, spanneHimmel } from '../himmel.ts';
import { kammhoehe, ueberDieNaht } from '../kachel.ts';
import { stelleHuegel } from '../landschaft.ts';
import type { Stift } from '../zeichenblatt.ts';
import { schichte } from './ebenen.ts';
import { klotzAus, sprenkle } from './kloetze.ts';
import type { Weltbild } from './weltbild.ts';
import {
  stelleVulkan,
  stelleUrpalme,
  stelleLanghals,
  legeKnochen,
  stelleEier,
  maleFelsen,
} from './urzeitteile.ts';

const STEPPE = { mitte: 334, hub: 28, wellen: 2, versatz: 2.6 } as const;

function maleVulkane(stift: Stift, hoehe: number): void {
  ueberDieNaht(stift, (versetzt) => {
    stelleVulkan(versetzt, 330, 330, 1);
    stelleVulkan(versetzt, 980, 350, 1.2);
  });
  const berge = { mitte: 254, hub: 30, wellen: 4, versatz: 0.5 };
  stelleHuegel(stift, { welle: berge, hoehe, farbe: '#c98a6a', saat: 98, kante: '#f0c8a0' });
}

function maleSteppe(stift: Stift, hoehe: number): void {
  const auf = (x: number) => kammhoehe(x, STEPPE) + 18;
  ueberDieNaht(stift, (versetzt) => {
    stelleUrpalme(versetzt, 90, auf(90), 275);
    stelleLanghals(versetzt, 380, auf(380), '#7a9ac0');
    stelleUrpalme(versetzt, 610, auf(610), 245);
    stelleUrpalme(versetzt, 760, auf(760), 285);
    stelleLanghals(versetzt, 1040, auf(1040), '#a88ac0');
    stelleUrpalme(versetzt, 1270, auf(1270), 265);
  });
  stelleHuegel(stift, { welle: STEPPE, hoehe, farbe: '#a8b05a', saat: 99, kante: '#dfe09a' });
}

export const DINOTAL: Weltbild = {
  ebenen: schichte({
    himmel: (stift, hoehe) => {
      spanneHimmel(stift, hoehe, ['#f0a05a', '#fbd08a', '#fdf0c4']);
      haengeSonne(stift, 640, 190);
    },
    wolken: maleWolken,
    ferne: maleVulkane,
    dorf: maleSteppe,
    nah: (stift, hoehe) =>
      ueberDieNaht(stift, (versetzt) => {
        [150, 480, 760, 1130].forEach((x, i) => {
          const hoch = 62 + (i % 2) * 26;
          klebe(
            versetzt,
            eck(
              [x - 76, hoehe],
              [x - 40, hoehe - hoch],
              [x + 30, hoehe - hoch + 10],
              [x + 80, hoehe],
            ),
            '#a8846a',
            5,
          );
          strich(versetzt, ['#7a9a44', 10], [x + 84, hoehe], [x + 100, hoehe - 72]);
          strich(versetzt, ['#8fbd54', 10], [x + 94, hoehe], [x + 128, hoehe - 58]);
        });
      }),
    boden: {
      flaeche: ['#9a8a48', '#b5a85a', '#d0c878'],
      weg: '#f3dfb4',
      saum: '#a8b05a',
      saumlicht: 'rgb(250 245 190 / 65%)',
      pappe: '#b0704c',
      saumart: 'fransen',
      baender: ['#f2602c', '#5fae6a'],
    },
  }),
  bueschel: maleFelsen,
  brett: knochen,
  huegel: { farbe: '#b5a85a', weg: 'rgb(243 223 180 / 95%)' },
  klotz: klotzAus({
    farbe: '#b08a70',
    kante: '#6a4a40',
    rundung: 26,
    muster: sprenkle(['rgb(255 230 200 / 32%)', 'rgb(90 60 50 / 25%)']),
  }),
  deko: {
    urpalme: {
      masse: { breite: 330, hoehe: 450 },
      male: (stift) => stelleUrpalme(stift, 165, 444, 400),
      wiegt: 0.02,
    },
    dinoei: { masse: { breite: 236, hoehe: 156 }, male: stelleEier },
    knochen: {
      masse: { breite: 220, hoehe: 116 },
      male: (stift) => {
        legeKnochen(stift, [110, 82], 150, 0.12);
        legeKnochen(stift, [112, 56], 140, -0.4);
      },
    },
  },
  trampolin: 'tuch',
  ballon: 'saurier',
  grund: { art: 'glut', farben: ['#ff7a2a', '#ff9a38'], kante: '#ffd76a', tiefe: '#a8201a' },
  aufwind: 0xe8_fb_ff,
  wetter: {
    bild: 'bausch',
    farben: [0xff_c0_70, 0xff_e0_a0, 0xd0_c0_b0],
    groesse: 0.2,
    fall: -0.5,
    dichte: 0.35,
  },
  leben: [
    { bild: 'saurier', art: 'zieht', hoehe: 250, weite: 2100, dauer: 34, mass: 0.6 },
    { bild: 'saurier', art: 'zieht', hoehe: 170, weite: 2700, dauer: 52, mass: 0.4 },
    { bild: 'kueken', art: 'springt', hoehe: 752, weite: 1700, dauer: 3.7, mass: 0.6 },
  ],
};
