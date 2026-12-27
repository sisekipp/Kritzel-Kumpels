import { surfbrett } from '../bretter/leckeres.ts';
import { haengeBallon } from '../ballon.ts';
import { haengeSonne, maleWolken, spanneHimmel } from '../himmel.ts';
import { KACHELBREITE, kammhoehe, ueberDieNaht } from '../kachel.ts';
import { stelleHuegel } from '../landschaft.ts';
import type { Stift } from '../zeichenblatt.ts';
import { schichte } from './ebenen.ts';
import { klotzAus, sprenkle } from './kloetze.ts';
import { NAHES } from './nahes.ts';
import type { Weltbild } from './weltbild.ts';
import {
  stellePalme,
  stelleSchirm,
  setzeBoot,
  stelleBurg,
  stelleKoralle,
  maleStrandgut,
} from './strandteile.ts';

const DUENE = { mitte: 318, hub: 30, wellen: 2, versatz: 0.6 } as const;

function maleMeer(stift: Stift, hoehe: number): void {
  const farben = ['#8fd8e4', '#5cbfd8', '#3da6cc', '#2f8fbd'];
  farben.forEach((farbe, i) => {
    const welle = { mitte: 66 + i * 66, hub: 13, wellen: 9 + i, versatz: i * 1.7 };
    stelleHuegel(stift, { welle, hoehe, farbe, saat: 60 + i, kante: '#eafaff' });
    ueberDieNaht(stift, (versetzt) => {
      if (i < 2) {
        setzeBoot(versetzt, 340 + i * 640, 96 + i * 70);
      }
    });
  });
}

function maleDuenen(stift: Stift, hoehe: number): void {
  const auf = (x: number) => kammhoehe(x, DUENE) + 18;
  ueberDieNaht(stift, (versetzt) => {
    stellePalme(versetzt, 130, auf(130), 270);
    stelleSchirm(versetzt, 400, auf(400), 190);
    stellePalme(versetzt, 700, auf(700), 250);
    stellePalme(versetzt, 800, auf(800), 275);
    stelleSchirm(versetzt, 1120, auf(1120), 160);
  });
  stelleHuegel(stift, { welle: DUENE, hoehe, farbe: '#f3d999', saat: 71, kante: '#c99f62' });
}

export const STRAND: Weltbild = {
  ebenen: schichte({
    himmel: (stift, hoehe) => {
      spanneHimmel(stift, hoehe, ['#38b6e8', '#9fe3f2', '#fff3cf']);
      haengeSonne(stift, 260, 200);
      haengeBallon(stift, KACHELBREITE - 330, 270, 66);
    },
    wolken: maleWolken,
    ferne: maleMeer,
    dorf: maleDuenen,
    nah: NAHES.strand,
    boden: {
      flaeche: ['#e3bd72', '#f0d08a', '#fae3a8'],
      weg: '#fdeebf',
      saum: '#f0d08a',
      saumlicht: 'rgb(255 250 220 / 80%)',
      pappe: '#c99a5c',
      saumart: 'tropfen',
      baender: ['#3d94d6', '#ef6f7b'],
    },
  }),
  bueschel: maleStrandgut,
  brett: surfbrett,
  huegel: { farbe: '#f0d08a', weg: 'rgb(253 238 191 / 95%)' },
  klotz: klotzAus({
    farbe: '#b59a86',
    kante: '#75604f',
    rundung: 22,
    muster: sprenkle(['rgb(255 245 230 / 35%)', 'rgb(80 60 55 / 22%)']),
  }),
  deko: {
    palme: {
      masse: { breite: 360, hoehe: 490 },
      male: (stift) => stellePalme(stift, 180, 484, 400),
      wiegt: 0.03,
    },
    schirm: {
      masse: { breite: 260, hoehe: 230 },
      male: (stift) => stelleSchirm(stift, 130, 224, 230),
      wiegt: 0.01,
    },
    burg: { masse: { breite: 260, hoehe: 190 }, male: stelleBurg },
    koralle: { masse: { breite: 180, hoehe: 172 }, male: stelleKoralle, wiegt: 0.05 },
  },
  trampolin: 'ball',
  aufwind: 0xd8_f6_ff,
  wetter: {
    bild: 'bausch',
    farben: [0xff_ff_ff, 0xe8_fb_ff, 0xff_f6_d8],
    groesse: 0.35,
    fall: -0.6,
    dichte: 0.15,
  },
  leben: [
    { bild: 'moewe', art: 'zieht', hoehe: 210, weite: 1500, dauer: 19, mass: 0.5 },
    { bild: 'moewe', art: 'zieht', hoehe: 330, weite: 2300, dauer: 31, mass: 0.35 },
    { bild: 'fisch', art: 'springt', hoehe: 640, weite: 1700, dauer: 3.4, mass: 0.6 },
  ],
};
