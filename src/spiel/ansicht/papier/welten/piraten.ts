import { bohlenAus } from '../bretter/gebaut.ts';
import { klebe, kuppel, strich } from '../formen.ts';
import { haengeSonne, maleWolken, spanneHimmel } from '../himmel.ts';
import { KACHELBREITE, kammhoehe, ueberDieNaht } from '../kachel.ts';
import { stelleHuegel } from '../landschaft.ts';
import type { Rahmen } from '../papier.ts';
import type { Stift } from '../zeichenblatt.ts';
import { schichte } from './ebenen.ts';
import {
  hafenrand,
  maleHafenbueschel,
  stelleAnker,
  stelleLeuchtturm,
  stelleSchiff,
  stelleTruhe,
} from './hafenteile.ts';
import { klotzAus } from './kloetze.ts';
import { reiheAuf } from './nahes.ts';
import type { Weltbild } from './weltbild.ts';

const WELLEN = { mitte: 346, hub: 9, wellen: 9, versatz: 0.4 } as const;

function maleInseln(stift: Stift, hoehe: number): void {
  ueberDieNaht(stift, (versetzt) => {
    for (const [x, breit, hoch] of [
      [220, 150, 130],
      [330, 90, 84],
      [1020, 180, 160],
    ] as const) {
      klebe(versetzt, kuppel(x, 262, breit, hoch), '#6fae8a', 5);
    }
    stelleLeuchtturm(versetzt, 700, 262, 130);
  });
  const meer = { mitte: 250, hub: 7, wellen: 8, versatz: 0 };
  stelleHuegel(stift, { welle: meer, hoehe, farbe: '#4a9fd0', saat: 141, kante: '#c8ecf8' });
}

function maleReede(stift: Stift, hoehe: number): void {
  const auf = (x: number) => kammhoehe(x, WELLEN) + 30;
  ueberDieNaht(stift, (versetzt) => {
    stelleSchiff(versetzt, 300, auf(300), 1.02);
    stelleLeuchtturm(versetzt, 700, auf(700), 230);
    stelleSchiff(versetzt, 1060, auf(1060), 0.8);
  });
  stelleHuegel(stift, { welle: WELLEN, hoehe, farbe: '#2f86c0', saat: 142, kante: '#e4f8ff' });
  ueberDieNaht(stift, (versetzt) => {
    for (let i = 0; i < 24; i += 1) {
      const [x, y] = [(i * 173) % KACHELBREITE, 366 + ((i * 29) % 36)];
      strich(versetzt, ['rgb(255 255 255 / 55%)', 4], [x, y], [x + 16, y - 6], [x + 32, y]);
    }
  });
}

/** Planken mit Nägeln und Maserung. */
function beplanke(stift: Stift, { x, y, breite, hoehe }: Rahmen): void {
  for (let hoch = 0; hoch < hoehe; hoch += 34) {
    stift.fillStyle = hoch % 68 === 0 ? 'rgb(255 220 160 / 25%)' : 'rgb(90 50 20 / 12%)';
    stift.fillRect(x, y + hoch, breite, 32);
    stift.fillStyle = '#6a4226';
    stift.fillRect(x, y + hoch + 31, breite, 4);
    for (const nagel of [x + 11, x + breite - 15]) {
      stift.fillRect(nagel, y + hoch + 13, 5, 5);
    }
  }
}

export const PIRATEN: Weltbild = {
  ebenen: schichte({
    himmel: (stift, hoehe) => {
      spanneHimmel(stift, hoehe, ['#6fbce8', '#a8dcf0', '#ffe9c4']);
      haengeSonne(stift, 300, 170);
    },
    wolken: maleWolken,
    ferne: maleInseln,
    dorf: maleReede,
    nah: reiheAuf(6, hafenrand),
    boden: {
      flaeche: ['#a8703f', '#c08850', '#d8a468'],
      weg: '#f0d09a',
      saum: '#e4505a',
      saumlicht: 'rgb(255 235 200 / 70%)',
      pappe: '#7a4e30',
      saumart: 'bloecke',
      baender: ['#3d94d6', '#ffd043'],
    },
  }),
  bueschel: maleHafenbueschel,
  brett: bohlenAus('#c08a50', '#f2e2b8'),
  huegel: { farbe: '#d8b878', weg: 'rgb(248 228 180 / 95%)' },
  klotz: klotzAus({ farbe: '#c08a54', kante: '#6a4226', rundung: 7, muster: beplanke }),
  deko: {
    schiff: {
      masse: { breite: 420, hoehe: 390 },
      male: (stift) => stelleSchiff(stift, 206, 380, 1.08),
      wiegt: 0.02,
    },
    truhe: { masse: { breite: 240, hoehe: 162 }, male: stelleTruhe },
    anker: { masse: { breite: 220, hoehe: 236 }, male: stelleAnker },
  },
  trampolin: 'tuch',
  grund: { art: 'wellen', farben: ['#2f86bd', '#3f9fd2'], kante: '#dff4ff', tiefe: '#1b4f86' },
  aufwind: 0xe8_fb_ff,
  wetter: {
    bild: 'bausch',
    farben: [0xff_ff_ff, 0xd8_f2_ff],
    groesse: 0.16,
    fall: 0.35,
    dichte: 0.35,
  },
  leben: [
    { bild: 'moewe', art: 'zieht', hoehe: 190, weite: 1500, dauer: 26, mass: 0.6 },
    { bild: 'papagei', art: 'zieht', hoehe: 280, weite: 2100, dauer: 30, mass: 0.6 },
    { bild: 'wal', art: 'springt', hoehe: 790, weite: 2700, dauer: 7, mass: 0.6 },
  ],
};
