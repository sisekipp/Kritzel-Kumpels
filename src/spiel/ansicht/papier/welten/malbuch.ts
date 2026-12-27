import { buntstift } from '../bretter/zimmer.ts';
import { eck, oval } from '../formen.ts';
import { spanneHimmel } from '../himmel.ts';
import { huegelpfad, KACHELBREITE, kammhoehe, ueberDieNaht } from '../kachel.ts';
import type { Welle } from '../kachel.ts';
import type { Stift } from '../zeichenblatt.ts';
import { schichte } from './ebenen.ts';
import { klotzAus } from './kloetze.ts';
import { gesicht, krakle, kritzle } from './krakel.ts';
import {
  karopapier,
  krakelrand,
  malfarbe,
  maleKrakelbaum,
  maleStrichhaus,
  maleStrichleute,
  spitzeStifte,
  stelleFarbkasten,
  stelleRadiergummi,
} from './malbuchteile.ts';
import { reiheAuf } from './nahes.ts';
import type { Weltbild } from './weltbild.ts';

const WIESE = { mitte: 334, hub: 26, wellen: 2, versatz: 0.8 } as const;
const BERGE = { mitte: 236, hub: 34, wellen: 3, versatz: 1.4 } as const;

/** Ein weißes Blatt mit Kritzelhimmel, wie aus dem Zeichenblock. */
function maleBlatt(stift: Stift, hoehe: number): void {
  spanneHimmel(stift, hoehe, ['#a8dcff', '#d8f0ff', '#fffdf4']);
  stift.globalAlpha = 0.45;
  for (let i = 0; i < 15; i += 1) {
    const y = 24 + i * 26;
    const links = 30 + ((i * 211) % 300);
    krakle(
      stift,
      ['#6cc0f4', 9],
      [links, y],
      [links + 280, y + 12],
      [links + 560, y - 6],
      [links + 900, y + 10],
    );
  }
  stift.globalAlpha = 1;
  for (let i = 0; i < 11; i += 1) {
    const winkel = 0.1 + (i / 11) * 2 * Math.PI;
    const [quer, hoch] = [Math.cos(winkel), Math.sin(winkel)];
    const [innen, aussen] = [118, i % 2 === 0 ? 176 : 152];
    const ende = [1080 + quer * aussen, 200 + hoch * aussen] as const;
    krakle(stift, ['#ff9a1e', 11], [1080 + quer * innen, 200 + hoch * innen], ende);
  }
  kritzle(stift, oval([1080, 200], 96, 94), '#ffd91e', 7);
  gesicht(stift, 1080, 188, 32);
}

function haengeKringelwolke(stift: Stift, x: number, y: number, mass: number): void {
  const wolke = new Path2D();
  for (const [weit, hoch, radius, von, bis] of [
    [-58, 8, 34, 0.5, 1.5],
    [-22, -26, 38, 1.05, 1.85],
    [30, -22, 34, 1.2, 1.95],
    [62, 10, 32, 1.4, 2.5],
  ] as const) {
    const [mx, my] = [x + weit * mass, y + hoch * mass];
    wolke.arc(mx, my, radius * mass, von * Math.PI, bis * Math.PI);
  }
  wolke.closePath();
  const rahmen = { x: x - 110 * mass, y: y - 80 * mass, breite: 220 * mass, hoehe: 140 * mass };
  kritzle(stift, { pfad: wolke, rahmen }, '#eaf6ff', 5);
}

function legeKrakelhuegel(stift: Stift, welle: Welle, hoehe: number, farbe: string): void {
  const rahmen = { x: -80, y: 0, breite: KACHELBREITE + 160, hoehe: hoehe + 80 };
  kritzle(stift, { pfad: huegelpfad(welle, hoehe), rahmen }, farbe, 6);
}

/** Regenbogen aus Wachsstift, dahinter Zackenberge. */
function maleZackenberge(stift: Stift, hoehe: number): void {
  ueberDieNaht(stift, (versetzt) => {
    for (let i = 0; i < 6; i += 1) {
      versetzt.strokeStyle = malfarbe(i);
      versetzt.lineWidth = 15;
      versetzt.beginPath();
      versetzt.arc(430, 300, 262 - i * 16, Math.PI, 2 * Math.PI);
      versetzt.stroke();
    }
    for (const [x, hoch, farbe] of [
      [820, 250, '#a858e0'],
      [1010, 200, '#3a9cf0'],
      [1190, 240, '#a858e0'],
    ] as const) {
      const spitze = 290 - hoch;
      kritzle(versetzt, eck([x - 150, 300], [x, spitze], [x + 150, 300]), farbe, 6);
      const schnee = [x + 44, spitze + 74] as const;
      kritzle(
        versetzt,
        eck(
          [x - 44, spitze + 74],
          [x, spitze],
          schnee,
          [x + 14, spitze + 58],
          [x - 14, spitze + 78],
        ),
        '#ffffff',
        5,
      );
    }
  });
  legeKrakelhuegel(stift, BERGE, hoehe, '#8fd86a');
}

function maleFamilienbild(stift: Stift, hoehe: number): void {
  const auf = (x: number) => kammhoehe(x, WIESE) + 14;
  ueberDieNaht(stift, (versetzt) => {
    maleStrichhaus(versetzt, 210, auf(210), { mass: 0.92, nummer: 0 });
    maleStrichleute(versetzt, 370, auf(430), 4);
    maleKrakelbaum(versetzt, 740, auf(740), 1.1);
    maleStrichhaus(versetzt, 1000, auf(1000), { mass: 0.72, nummer: 3 });
    maleKrakelbaum(versetzt, 1160, auf(1160), 0.72);
    maleStrichleute(versetzt, 1250, auf(1270), 2);
  });
  legeKrakelhuegel(stift, WIESE, hoehe, '#5ccf4e');
}

export const MALBUCH: Weltbild = {
  ebenen: schichte({
    himmel: maleBlatt,
    wolken: (stift) => {
      ueberDieNaht(stift, (versetzt) => {
        haengeKringelwolke(versetzt, 190, 130, 0.95);
        haengeKringelwolke(versetzt, 640, 210, 0.75);
        haengeKringelwolke(versetzt, 1010, 110, 0.85);
      });
    },
    ferne: maleZackenberge,
    dorf: maleFamilienbild,
    nah: reiheAuf(6, krakelrand),
    boden: {
      flaeche: ['#4cb848', '#6cd45a', '#a4ec7c'],
      weg: '#fff2b8',
      saum: '#26202e',
      saumlicht: 'rgb(255 255 255 / 70%)',
      pappe: '#fffdf4',
      saumart: 'fransen',
      baender: ['#f2404c', '#3a9cf0'],
    },
  }),
  bueschel: (stift, { breite, hoehe }, nummer) => {
    const mitte = breite / 2;
    if (nummer === 0) {
      maleKrakelbaum(stift, mitte, hoehe, 0.56);
      return;
    }
    krakelrand(stift, mitte, hoehe, nummer);
  },
  brett: buntstift,
  huegel: { farbe: '#6cd45a', weg: 'rgb(255 242 184 / 95%)' },
  klotz: klotzAus({ farbe: '#fffdf6', kante: '#6a6472', rundung: 5, muster: karopapier }),
  deko: {
    strichhaus: {
      masse: { breite: 264, hoehe: 330 },
      male: (stift) => maleStrichhaus(stift, 132, 324, { mass: 1, nummer: 1 }),
    },
    farbkasten: { masse: { breite: 284, hoehe: 186 }, male: stelleFarbkasten },
    radiergummi: { masse: { breite: 226, hoehe: 146 }, male: stelleRadiergummi },
  },
  trampolin: 'ball',
  grund: { art: 'wellen', farben: ['#3a9cf0', '#7cc4ff'], kante: '#26202e', tiefe: '#2a78d0' },
  gefahr: spitzeStifte,
  stimmung: 'wirdBunt',
  aufwind: 0xff_f4_b0,
  wetter: {
    bild: 'schnipsel',
    farben: [0xf2_40_4c, 0xff_d9_1e, 0x4c_c2_4a, 0x3a_9c_f0, 0xa8_58_e0],
    groesse: 0.8,
    fall: 0.6,
    dichte: 0.35,
  },
  leben: [
    { bild: 'krikelvogel', art: 'zieht', hoehe: 230, weite: 1700, dauer: 40, mass: 0.8 },
    { bild: 'strichtier', art: 'springt', hoehe: 752, weite: 1300, dauer: 3.9, mass: 0.75 },
    { bild: 'heissluft', art: 'steigt', hoehe: 0, weite: 2600, dauer: 46, mass: 0.7 },
  ],
};
