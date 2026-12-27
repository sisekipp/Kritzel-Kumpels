import { glutstein } from '../bretter/natur.ts';
import { spanneHimmel } from '../himmel.ts';
import { klebe, oval } from '../formen.ts';
import { KACHELBREITE, kammhoehe, ueberDieNaht } from '../kachel.ts';
import { stelleHuegel } from '../landschaft.ts';
import type { Rahmen } from '../papier.ts';
import type { Stift } from '../zeichenblatt.ts';
import { schichte } from './ebenen.ts';
import { klotzAus, sprenkle } from './kloetze.ts';
import {
  lassLavaFallen,
  lavarand,
  lodere,
  maleLavabueschel,
  stelleBasalt,
  stelleFeuerberg,
  stelleFeuerstein,
  stelleRauchfang,
} from './lavateile.ts';
import { reiheAuf } from './nahes.ts';
import type { Weltbild } from './weltbild.ts';

const KRUSTE = { mitte: 340, hub: 20, wellen: 3, versatz: 2.1 } as const;

/** Rauchwolken, von unten orange angestrahlt. */
function maleRauch(stift: Stift): void {
  ueberDieNaht(stift, (versetzt) => {
    for (let i = 0; i < 18; i += 1) {
      const [x, y] = [(i * 233) % KACHELBREITE, 50 + ((i * 71) % 190)];
      const radius = 40 + ((i * 29) % 40);
      klebe(versetzt, oval([x + 4, y + 8], radius, radius * 0.6), '#d9785a', 2);
      klebe(versetzt, oval([x, y], radius, radius * 0.6), i % 2 === 0 ? '#7a5a7e' : '#8f6a88', 2);
    }
  });
}

function maleFeuerberge(stift: Stift, hoehe: number): void {
  ueberDieNaht(stift, (versetzt) => {
    stelleFeuerberg(versetzt, 300, 318, 0.66);
    stelleFeuerberg(versetzt, 960, 330, 0.7);
  });
  const grat = { mitte: 276, hub: 24, wellen: 5, versatz: 0.7 };
  stelleHuegel(stift, { welle: grat, hoehe, farbe: '#7a4a62', saat: 171, kante: '#ff9a6a' });
}

function maleLavaland(stift: Stift, hoehe: number): void {
  const auf = (x: number) => kammhoehe(x, KRUSTE) + 16;
  ueberDieNaht(stift, (versetzt) => {
    stelleBasalt(versetzt, 110, auf(110), 230);
    lassLavaFallen(versetzt, 330, auf(330), 210);
    stelleFeuerberg(versetzt, 640, auf(640), 0.74);
    stelleBasalt(versetzt, 880, auf(880), 180);
    lassLavaFallen(versetzt, 1060, auf(1060), 250);
    stelleBasalt(versetzt, 1250, auf(1250), 260);
  });
  stelleHuegel(stift, { welle: KRUSTE, hoehe, farbe: '#5f4660', saat: 172, kante: '#ff8a4a' });
}

const sprenkleAsche = sprenkle(['rgb(255 200 180 / 22%)', 'rgb(40 20 40 / 30%)']);

/** Abgekühltes Gestein, unter dem es noch glüht. */
function zeigeGlut(stift: Stift, rahmen: Rahmen): void {
  const { x, y, breite, hoehe } = rahmen;
  sprenkleAsche(stift, rahmen);
  for (const [farbe, dick] of [
    ['#e8481c', 10],
    ['#ffb84a', 4],
  ] as const) {
    stift.strokeStyle = farbe;
    stift.lineWidth = dick;
    for (let i = 0; i * 74 < breite + 40; i += 1) {
      stift.beginPath();
      stift.moveTo(x + i * 74 + 18, y + hoehe);
      stift.lineTo(x + i * 74 + 36, y + hoehe * 0.72);
      stift.lineTo(x + i * 74 + 14, y + hoehe * 0.5);
      stift.lineTo(x + i * 74 + 30, y + hoehe * 0.3);
      stift.stroke();
    }
  }
}

export const VULKAN: Weltbild = {
  ebenen: schichte({
    himmel: (stift, hoehe) => {
      spanneHimmel(stift, hoehe, ['#4a3468', '#c85a5a', '#ffb870']);
    },
    wolken: maleRauch,
    ferne: maleFeuerberge,
    dorf: maleLavaland,
    nah: reiheAuf(6, lavarand),
    boden: {
      flaeche: ['#4a3a50', '#64506a', '#806a86'],
      weg: '#d8b0a0',
      saum: '#ff7a2c',
      saumlicht: 'rgb(255 225 150 / 80%)',
      pappe: '#5a3440',
      saumart: 'tropfen',
      baender: ['#ffd35a', '#ff5a3c'],
    },
  }),
  bueschel: maleLavabueschel,
  brett: glutstein,
  huegel: { farbe: '#64506a', weg: 'rgb(232 190 170 / 95%)' },
  klotz: klotzAus({ farbe: '#6d5670', kante: '#3a2840', rundung: 14, muster: zeigeGlut }),
  deko: {
    feuerstein: { masse: { breite: 220, hoehe: 182 }, male: stelleFeuerstein },
    rauchfang: { masse: { breite: 190, hoehe: 206 }, male: stelleRauchfang },
    basalt: {
      masse: { breite: 170, hoehe: 280 },
      male: (stift) => stelleBasalt(stift, 85, 276, 255),
    },
  },
  trampolin: 'tuch',
  sinkt: 'stein',
  gefahr: lodere,
  grund: { art: 'glut', farben: ['#ff7a2a', '#ff9a38'], kante: '#ffd76a', tiefe: '#a8201a' },
  aufwind: 0xff_e0_b0,
  wetter: {
    bild: 'bausch',
    farben: [0xff_b0_40, 0xff_70_30, 0xff_e0_90],
    groesse: 0.13,
    fall: -0.9,
    dichte: 0.7,
  },
  leben: [
    { bild: 'drache', art: 'zieht', hoehe: 240, weite: 2600, dauer: 48, mass: 0.8 },
    { bild: 'salamander', art: 'springt', hoehe: 752, weite: 1500, dauer: 4.6, mass: 0.7 },
  ],
};
