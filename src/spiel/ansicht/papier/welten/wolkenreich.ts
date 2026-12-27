import { woelkchen } from '../bretter/zimmer.ts';
import { haengeSonne, klebeWatte, maleWolken, spanneHimmel } from '../himmel.ts';
import { kammhoehe, ueberDieNaht } from '../kachel.ts';
import { stelleHuegel } from '../landschaft.ts';
import type { Stift } from '../zeichenblatt.ts';
import { schichte } from './ebenen.ts';
import { klotzAus, sprenkle } from './kloetze.ts';
import { reiheAuf } from './nahes.ts';
import type { Weltbild } from './weltbild.ts';
import {
  haengeInsel,
  maleWolkenbueschel,
  spanneRegenbogen,
  stelleLuftschloss,
  stelleMondsichel,
  stelleWindrad,
  wolkenrand,
} from './wolkenteile.ts';

const WATTE = { mitte: 336, hub: 30, wellen: 3, versatz: 0.6 } as const;

function maleRegenboegen(stift: Stift, hoehe: number): void {
  ueberDieNaht(stift, (versetzt) => {
    spanneRegenbogen(versetzt, 430, 330, 290);
    haengeInsel(versetzt, 880, 120, 0.8);
    haengeInsel(versetzt, 1180, 190, 0.55);
  });
  const berge = { mitte: 268, hub: 34, wellen: 5, versatz: 0.2 };
  stelleHuegel(stift, { welle: berge, hoehe, farbe: '#dfe9ff', saat: 131, kante: '#ffffff' });
}

function maleWolkenstadt(stift: Stift, hoehe: number): void {
  const auf = (x: number) => kammhoehe(x, WATTE) + 20;
  ueberDieNaht(stift, (versetzt) => {
    stelleLuftschloss(versetzt, 250, auf(250), 0.98);
    haengeInsel(versetzt, 560, 170, 0.8);
    stelleLuftschloss(versetzt, 820, auf(820), 0.72);
    haengeInsel(versetzt, 1130, 130, 1);
  });
  stelleHuegel(stift, { welle: WATTE, hoehe, farbe: '#ffffff', saat: 132, kante: '#c8d8f8' });
  ueberDieNaht(stift, (versetzt) => {
    for (let i = 0; i < 8; i += 1) {
      klebeWatte(versetzt, 90 + i * 170, auf(90 + i * 170) + 16, 40 + i);
    }
  });
}

export const WOLKENREICH: Weltbild = {
  ebenen: schichte({
    himmel: (stift, hoehe) => {
      spanneHimmel(stift, hoehe, ['#8fb8ff', '#c4d8ff', '#ffe4ee']);
      haengeSonne(stift, 1050, 160);
    },
    wolken: maleWolken,
    ferne: maleRegenboegen,
    dorf: maleWolkenstadt,
    nah: reiheAuf(5, wolkenrand),
    boden: {
      flaeche: ['#c8d8f8', '#e2ebff', '#ffffff'],
      weg: '#ffe0ec',
      saum: '#ffffff',
      saumlicht: 'rgb(255 255 255 / 80%)',
      pappe: '#a8b8e8',
      saumart: 'tropfen',
      baender: ['#ff9ab0', '#8fc9f0'],
    },
  }),
  bueschel: maleWolkenbueschel,
  brett: woelkchen,
  huegel: { farbe: '#eef3ff', weg: 'rgb(255 224 236 / 95%)' },
  klotz: klotzAus({
    farbe: '#c9b8f0',
    kante: '#8a78c0',
    rundung: 30,
    muster: sprenkle(['rgb(255 255 255 / 60%)', 'rgb(255 190 215 / 55%)']),
  }),
  deko: {
    schloss: {
      masse: { breite: 340, hoehe: 400 },
      male: (stift) => stelleLuftschloss(stift, 170, 390, 1.18),
    },
    windrad: { masse: { breite: 240, hoehe: 376 }, male: stelleWindrad, wiegt: 0.015 },
    regenbogen: {
      masse: { breite: 380, hoehe: 206 },
      male: (stift) => {
        spanneRegenbogen(stift, 190, 184, 164);
        klebeWatte(stift, 66, 172, 51);
        klebeWatte(stift, 316, 172, 52);
      },
    },
    sichel: { masse: { breite: 220, hoehe: 240 }, male: stelleMondsichel },
  },
  trampolin: 'ball',
  sinkt: 'wolke',
  grund: { art: 'watte', farben: ['#e4ecff', '#ffffff'], kante: '#c4d2f2', tiefe: '#c8d6f8' },
  aufwind: 0xff_ff_ff,
  wetter: {
    bild: 'schnipsel',
    farben: [0xff_c0_d4, 0xff_f0_a8, 0xb8_e8_c8, 0xb8_d8_ff],
    groesse: 0.8,
    fall: 0.6,
    dichte: 0.4,
  },
  leben: [
    { bild: 'zeppelin', art: 'zieht', hoehe: 250, weite: 2600, dauer: 75, mass: 0.8 },
    { bild: 'wolkenschaf', art: 'springt', hoehe: 750, weite: 1300, dauer: 4.2, mass: 0.7 },
    { bild: 'heissluft', art: 'steigt', hoehe: 700, weite: 1700, dauer: 30, mass: 0.6 },
  ],
};
