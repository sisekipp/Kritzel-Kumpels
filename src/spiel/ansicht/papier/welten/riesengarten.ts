import { blatt } from '../bretter/natur.ts';
import { haengeSonne, maleWolken, spanneHimmel } from '../himmel.ts';
import { KACHELBREITE, kammhoehe, ueberDieNaht } from '../kachel.ts';
import { stelleHuegel } from '../landschaft.ts';
import type { Stift } from '../zeichenblatt.ts';
import { schichte } from './ebenen.ts';
import { klotzAus, sprenkle } from './kloetze.ts';
import { reiheAuf } from './nahes.ts';
import {
  baueZaun,
  gartenrand,
  legeErdbeere,
  maleGartenbueschel,
  stelleKanne,
  stelleRiesenblume,
  stelleTopf,
} from './riesenteile.ts';
import type { Weltbild } from './weltbild.ts';

const BEET = { mitte: 340, hub: 20, wellen: 3, versatz: 1.4 } as const;

function maleZaun(stift: Stift, hoehe: number): void {
  baueZaun(stift, [0, KACHELBREITE + 40], 320, 250);
  const hecke = { mitte: 262, hub: 22, wellen: 6, versatz: 0.3 };
  stelleHuegel(stift, { welle: hecke, hoehe, farbe: '#6fb86a', saat: 161, kante: '#c4e8a4' });
}

function maleBeet(stift: Stift, hoehe: number): void {
  const auf = (x: number) => kammhoehe(x, BEET) + 18;
  ueberDieNaht(stift, (versetzt) => {
    stelleRiesenblume(versetzt, { x: 90, y: auf(90), hoehe: 270, farbe: '#ff8fb8' });
    stelleTopf(versetzt, 300, auf(300), [170, '#d97a50']);
    stelleRiesenblume(versetzt, { x: 300, y: auf(300) - 160, hoehe: 130, farbe: '#fffaf0' });
    stelleRiesenblume(versetzt, { x: 500, y: auf(500), hoehe: 230, farbe: '#ffb04a' });
    stelleKanne(versetzt, 760, auf(760), 1);
    stelleRiesenblume(versetzt, { x: 940, y: auf(940), hoehe: 250, farbe: '#c79be8' });
    stelleTopf(versetzt, 1130, auf(1130), [140, '#c86a5a']);
    stelleRiesenblume(versetzt, { x: 1280, y: auf(1280), hoehe: 220, farbe: '#8fc9f0' });
  });
  stelleHuegel(stift, { welle: BEET, hoehe, farbe: '#7fc65a', saat: 162, kante: '#d8f0a0' });
}

export const RIESENGARTEN: Weltbild = {
  ebenen: schichte({
    himmel: (stift, hoehe) => {
      spanneHimmel(stift, hoehe, ['#6fc4f0', '#b8e6f8', '#f4f8d0']);
      haengeSonne(stift, 940, 180);
    },
    wolken: maleWolken,
    ferne: maleZaun,
    dorf: maleBeet,
    nah: reiheAuf(6, gartenrand),
    boden: {
      flaeche: ['#5fa845', '#7cc458', '#a0dc70'],
      weg: '#e8c898',
      saum: '#8fd860',
      saumlicht: 'rgb(240 255 190 / 65%)',
      pappe: '#8a5a3c',
      saumart: 'fransen',
      baender: ['#ff8fb8', '#ffd043'],
    },
  }),
  bueschel: maleGartenbueschel,
  brett: blatt,
  huegel: { farbe: '#7cc458', weg: 'rgb(238 212 160 / 95%)' },
  klotz: klotzAus({
    farbe: '#a87850',
    kante: '#6a4530',
    rundung: 22,
    muster: sprenkle(['rgb(240 210 160 / 55%)', 'rgb(90 50 30 / 25%)', 'rgb(150 200 100 / 60%)']),
  }),
  deko: {
    riesenblume: {
      masse: { breite: 220, hoehe: 440 },
      male: (stift) => {
        stelleRiesenblume(stift, { x: 110, y: 436, hoehe: 330, farbe: '#ff8a9a' });
      },
      wiegt: 0.04,
    },
    erdbeere: { masse: { breite: 210, hoehe: 204 }, male: legeErdbeere },
    giesskanne: {
      masse: { breite: 340, hoehe: 200 },
      male: (stift) => stelleKanne(stift, 190, 194, 0.98),
    },
  },
  trampolin: 'tuch',
  sinkt: 'blatt',
  grund: { art: 'wellen', farben: ['#4aa9c4', '#62c4d6'], kante: '#e2faff', tiefe: '#246a94' },
  aufwind: 0xf4_ff_d8,
  wetter: {
    bild: 'bausch',
    farben: [0xff_ff_ff, 0xff_f8_d8],
    groesse: 0.22,
    fall: 0.3,
    dichte: 0.5,
  },
  leben: [
    { bild: 'biene', art: 'zieht', hoehe: 250, weite: 1300, dauer: 20, mass: 0.7 },
    { bild: 'schmetterling', art: 'zieht', hoehe: 330, weite: 1900, dauer: 26, mass: 0.8 },
    { bild: 'raupe', art: 'springt', hoehe: 752, weite: 1700, dauer: 6, mass: 0.7 },
  ],
};
