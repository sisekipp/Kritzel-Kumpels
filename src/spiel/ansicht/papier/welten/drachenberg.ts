import { astAus } from '../bretter/natur.ts';
import { haengeSonne, klebeWatte, spanneHimmel } from '../himmel.ts';
import { kleiner } from '../inselbau.ts';
import { kammhoehe, ueberDieNaht } from '../kachel.ts';
import { stelleHuegel } from '../landschaft.ts';
import type { Stift } from '../zeichenblatt.ts';
import { aufgestellt } from './aufgestellt.ts';
import { drachenrand, maleDrachenbueschel, rankeDornen } from './drachenrand.ts';
import {
  stelleDrachenei,
  stelleDrachenhoehle,
  stelleFahne,
  stelleGrillmeister,
  stelleSchatz,
} from './drachenteile.ts';
import { schichte } from './ebenen.ts';
import { klotzAus, mauere } from './kloetze.ts';
import { reiheAuf } from './nahes.ts';
import type { Weltbild } from './weltbild.ts';

const HANG = { mitte: 344, hub: 24, wellen: 3, versatz: 2.4 } as const;

function maleGipfel(stift: Stift, hoehe: number): void {
  ueberDieNaht(stift, (versetzt) => {
    kleiner(0.92, stelleDrachenhoehle)(versetzt, 240, 290);
    kleiner(1.15, stelleDrachenhoehle)(versetzt, 760, 310);
    kleiner(0.8, stelleDrachenhoehle)(versetzt, 1170, 290);
  });
  const grat = { mitte: 276, hub: 30, wellen: 4, versatz: 0.5 };
  stelleHuegel(stift, { welle: grat, hoehe, farbe: '#b87c80', saat: 291, kante: '#ffd0b0' });
}

function maleDrachenlager(stift: Stift, hoehe: number): void {
  const auf = (x: number) => kammhoehe(x, HANG) + 14;
  ueberDieNaht(stift, (versetzt) => {
    kleiner(0.95, stelleGrillmeister)(versetzt, 190, auf(190));
    kleiner(0.8, stelleFahne)(versetzt, 420, auf(420));
    kleiner(0.9, stelleDrachenhoehle)(versetzt, 630, auf(630));
    kleiner(1, stelleSchatz)(versetzt, 910, auf(910));
    kleiner(0.84, stelleDrachenei)(versetzt, 1130, auf(1130));
    kleiner(0.7, stelleFahne)(versetzt, 1290, auf(1290));
  });
  stelleHuegel(stift, { welle: HANG, hoehe, farbe: '#c88c80', saat: 292, kante: '#ffe0b8' });
}

export const DRACHENBERG: Weltbild = {
  ebenen: schichte({
    himmel: (stift, hoehe) => {
      spanneHimmel(stift, hoehe, ['#7c78c0', '#f0a08c', '#ffe0a0']);
      haengeSonne(stift, 960, 250);
    },
    wolken: (stift) => {
      ueberDieNaht(stift, (versetzt) => {
        klebeWatte(versetzt, 230, 140, 291);
        klebeWatte(versetzt, 640, 210, 292);
        klebeWatte(versetzt, 1180, 110, 293);
      });
    },
    ferne: maleGipfel,
    dorf: maleDrachenlager,
    nah: reiheAuf(6, drachenrand),
    boden: {
      flaeche: ['#84505c', '#a06a6c', '#c08a80'],
      weg: '#ffe0b4',
      saum: '#e87858',
      saumlicht: 'rgb(255 235 200 / 75%)',
      pappe: '#7c4c4c',
      saumart: 'fransen',
      baender: ['#ffc83c', '#7ad0c0'],
    },
  }),
  bueschel: maleDrachenbueschel,
  brett: astAus('#7a6a5c', '#62b87a'),
  huegel: { farbe: '#a06a6c', weg: 'rgb(255 224 180 / 95%)' },
  klotz: klotzAus({
    farbe: '#b08088',
    kante: '#64404c',
    rundung: 8,
    muster: mauere('rgb(90 50 66 / 50%)', 'rgb(255 225 205 / 30%)'),
  }),
  deko: {
    drachenei: aufgestellt(260, 156, stelleDrachenei),
    fahne: aufgestellt(240, 270, stelleFahne),
    schatz: aufgestellt(290, 158, stelleSchatz),
  },
  trampolin: 'tuch',
  sinkt: 'stein',
  gefahr: rankeDornen,
  grund: { art: 'watte', farben: ['#f0a890', '#ffd0b0'], kante: '#b86c6c', tiefe: '#94505c' },
  aufwind: 0xff_e8_c8,
  wetter: {
    bild: 'bausch',
    farben: [0xff_c0_60, 0xff_90_50, 0xff_f0_c0],
    groesse: 0.13,
    fall: -0.6,
    dichte: 0.6,
  },
  leben: [
    { bild: 'drache', art: 'zieht', hoehe: 240, weite: 2300, dauer: 40, mass: 0.7 },
    { bild: 'babydrache', art: 'springt', hoehe: 750, weite: 1300, dauer: 4, mass: 0.75 },
    { bild: 'babydrache', art: 'zieht', hoehe: 330, weite: 1900, dauer: 30, mass: 0.55 },
  ],
};
