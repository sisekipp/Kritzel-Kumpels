import { bohlenAus } from '../bretter/gebaut.ts';
import { eck, klebe, punkt, strich } from '../formen.ts';
import { spanneHimmel } from '../himmel.ts';
import { KACHELBREITE, kammhoehe, ueberDieNaht } from '../kachel.ts';
import { stelleHuegel } from '../landschaft.ts';
import type { Stift } from '../zeichenblatt.ts';
import {
  edelfarbe,
  grubenrand,
  maleGrubenbueschel,
  stelleFoerderrad,
  stelleFuhre,
  stelleKristalle,
  stelleLampe,
  stelleStollen,
} from './bergteile.ts';
import { schichte } from './ebenen.ts';
import { klotzAus, sprenkle } from './kloetze.ts';
import { reiheAuf } from './nahes.ts';
import type { Weltbild } from './weltbild.ts';

const SOHLE = { mitte: 340, hub: 16, wellen: 3, versatz: 0.9 } as const;

/** Tropfsteine und Lampen hängen von der Decke der Höhle. */
function haengeDecke(stift: Stift): void {
  ueberDieNaht(stift, (versetzt) => {
    for (let i = 0; i < 17; i += 1) {
      const [x, lang] = [i * 80, 90 + ((i * 67) % 130)];
      const farbe = i % 3 === 0 ? '#4a4068' : '#5a4f7a';
      klebe(versetzt, eck([x - 52, 6], [x + 52, 6], [x + 8, lang], [x - 6, lang]), farbe, 5);
    }
    for (const x of [280, 700, 1130]) {
      strich(versetzt, ['#2f2846', 5], [x, 8], [x, 206]);
      stelleLampe(versetzt, x, 226);
    }
  });
}

function maleHoehlenwand(stift: Stift, hoehe: number): void {
  ueberDieNaht(stift, (versetzt) => {
    for (let i = 0; i < 9; i += 1) {
      const x = 70 + i * 151;
      const farbe = edelfarbe(i);
      stelleKristalle(versetzt, { x, y: 268, hoehe: 100 + ((i * 53) % 110), farbe });
    }
  });
  const wand = { mitte: 244, hub: 26, wellen: 4, versatz: 0.2 };
  stelleHuegel(stift, { welle: wand, hoehe, farbe: '#4a4070', saat: 121, kante: '#8a7ab8' });
}

function maleGrube(stift: Stift, hoehe: number): void {
  const auf = (x: number) => kammhoehe(x, SOHLE) + 16;
  ueberDieNaht(stift, (versetzt) => {
    stelleStollen(versetzt, 210, auf(210));
    stelleKristalle(versetzt, { x: 430, y: auf(430), hoehe: 200, farbe: '#5fd8e8' });
    stelleFoerderrad(versetzt, 660, auf(660));
    stelleKristalle(versetzt, { x: 860, y: auf(860), hoehe: 150, farbe: '#ffd35a' });
    stelleStollen(versetzt, 1050, auf(1050));
    stelleKristalle(versetzt, { x: 1255, y: auf(1255), hoehe: 220, farbe: '#ff7ab0' });
  });
  stelleHuegel(stift, { welle: SOHLE, hoehe, farbe: '#6a5a80', saat: 122, kante: '#a898c8' });
}

export const BERGWERK: Weltbild = {
  ebenen: schichte({
    himmel: (stift, hoehe) => {
      spanneHimmel(stift, hoehe, ['#2a2444', '#4a3f70', '#8a6a90']);
      for (let i = 0; i < 90; i += 1) {
        const ort = [(i * 157) % KACHELBREITE, 40 + ((i * 211) % 720)] as const;
        punkt(stift, ort, 2 + (i % 3), `rgb(255 255 255 / ${20 + (i % 4) * 12}%)`);
      }
    },
    wolken: haengeDecke,
    ferne: maleHoehlenwand,
    dorf: maleGrube,
    nah: reiheAuf(7, grubenrand),
    boden: {
      flaeche: ['#5a4a5e', '#74607a', '#8f7a92'],
      weg: '#d8b88a',
      saum: '#a898c8',
      saumlicht: 'rgb(230 215 255 / 60%)',
      pappe: '#5f4a48',
      saumart: 'bloecke',
      baender: ['#5fd8e8', '#ffd35a'],
    },
  }),
  bueschel: maleGrubenbueschel,
  brett: bohlenAus('#a97a4b', '#5d4630'),
  huegel: { farbe: '#74607a', weg: 'rgb(216 184 138 / 95%)' },
  klotz: klotzAus({
    farbe: '#7a6a90',
    kante: '#443a5c',
    rundung: 16,
    muster: sprenkle(['rgb(120 230 245 / 65%)', 'rgb(50 40 80 / 28%)', 'rgb(255 215 110 / 60%)']),
  }),
  deko: {
    kristalle: {
      masse: { breite: 240, hoehe: 260 },
      male: (stift) => stelleKristalle(stift, { x: 120, y: 254, hoehe: 230, farbe: '#a88af0' }),
    },
    fuhre: { masse: { breite: 240, hoehe: 172 }, male: stelleFuhre },
    laterne: {
      masse: { breite: 130, hoehe: 260 },
      male: (stift) => {
        strich(stift, ['#6d4a2e', 17], [40, 256], [40, 30], [84, 30]);
        strich(stift, ['#b07f4c', 10], [40, 256], [40, 30], [84, 30]);
        strich(stift, ['#3a3050', 4], [82, 32], [82, 54]);
        stelleLampe(stift, 78, 76);
      },
    },
  },
  trampolin: 'tuch',
  sinkt: 'stein',
  aufwind: 0xd8_c8_ff,
  wetter: {
    bild: 'bausch',
    farben: [0xff_e0_90, 0x9f_e8_f8, 0xe0_b0_ff],
    groesse: 0.13,
    fall: 0.25,
    dichte: 0.5,
  },
  leben: [
    { bild: 'fledermaus', art: 'zieht', hoehe: 250, weite: 1500, dauer: 22, mass: 0.6 },
    { bild: 'fledermaus', art: 'zieht', hoehe: 170, weite: 2300, dauer: 35, mass: 0.42 },
    { bild: 'maulwurf', art: 'springt', hoehe: 752, weite: 1900, dauer: 5.5, mass: 0.7 },
  ],
};
