import { metallAus } from '../bretter/gebaut.ts';
import { block, eck, klebe, oval, punkt, strich } from '../formen.ts';
import { spanneHimmel } from '../himmel.ts';
import { kammhoehe, ueberDieNaht } from '../kachel.ts';
import { stelleHuegel } from '../landschaft.ts';
import type { Stift } from '../zeichenblatt.ts';
import { schichte } from './ebenen.ts';
import { klotzAus } from './kloetze.ts';
import { haengeMond, streueSterne } from './nachthimmel.ts';
import { reiheAuf } from './nahes.ts';
import {
  fuehreGassi,
  neonfarbe,
  spruehe,
  stelleAntenne,
  stelleLadesaeule,
  stelleNeonturm,
  strassenneon,
  verdrahte,
} from './roboterteile.ts';
import type { Weltbild } from './weltbild.ts';

const STRASSE = { mitte: 340, hub: 8, wellen: 3, versatz: 0.4 } as const;

/** Fliegendes Auto mit Leuchtspur. */
function haengeFlugauto(stift: Stift, x: number, y: number, farbe: string): void {
  strich(stift, [`${farbe}66`, 11], [x - 150, y + 6], [x - 54, y + 6]);
  strich(stift, ['rgb(255 255 255 / 60%)', 4], [x - 124, y + 6], [x - 54, y + 6]);
  klebe(
    stift,
    eck([x - 30, y - 6], [x - 14, y - 32], [x + 22, y - 32], [x + 38, y - 6]),
    '#cfeaff',
    2,
  );
  klebe(stift, block([x - 58, y - 10], 118, 28, 14), farbe, 5);
  klebe(stift, oval([x - 28, y + 20], 20, 7), '#ffe45a', 1);
  klebe(stift, oval([x + 30, y + 20], 20, 7), '#ffe45a', 1);
  punkt(stift, [x + 54, y + 2], 6, '#fffbe0');
}

/** Hochbahn vor der Silhouette der Stadt. */
function maleSilhouette(stift: Stift, hoehe: number): void {
  ueberDieNaht(stift, (versetzt) => {
    for (const [i, [x, breite, oben]] of (
      [
        [20, 110, 120],
        [150, 90, 60],
        [262, 130, 150],
        [420, 100, 34],
        [548, 140, 110],
        [716, 90, 70],
        [830, 120, 140],
        [976, 100, 44],
        [1100, 130, 116],
        [1250, 90, 80],
      ] as const
    ).entries()) {
      klebe(
        versetzt,
        block([x, oben], breite, 330 - oben, 6),
        i % 2 === 0 ? '#6a74b8' : '#7a68b4',
        5,
      );
      for (let fenster = 0; fenster < 9; fenster += 1) {
        const [weit, hoch] = [16 + (fenster % 3) * 28, 22 + Math.floor(fenster / 3) * 44];
        versetzt.fillStyle = fenster % 4 === i % 4 ? '#4c5494' : neonfarbe(fenster + i);
        versetzt.fillRect(x + weit, oben + hoch, 15, 22);
      }
    }
  });
  const dunst = { mitte: 292, hub: 6, wellen: 4, versatz: 1 };
  stelleHuegel(stift, { welle: dunst, hoehe, farbe: '#8a84cc', saat: 341, kante: '#c4c0f0' });
}

function maleNeonviertel(stift: Stift, hoehe: number): void {
  const auf = (x: number) => kammhoehe(x, STRASSE) + 14;
  ueberDieNaht(stift, (versetzt) => {
    stelleNeonturm(versetzt, { x: 40, breite: 150, oben: 76, unten: 372 }, 0);
    stelleNeonturm(versetzt, { x: 214, breite: 108, oben: 176, unten: 372 }, 1);
    fuehreGassi(versetzt, 380, auf(380), '#ff9a6a');
    stelleNeonturm(versetzt, { x: 560, breite: 126, oben: 116, unten: 372 }, 2);
    stelleNeonturm(versetzt, { x: 712, breite: 160, oben: 170, unten: 372 }, 3);
    stelleAntenne(versetzt, 950, auf(950), 0.92);
    stelleNeonturm(versetzt, { x: 1040, breite: 120, oben: 130, unten: 372 }, 4);
    fuehreGassi(versetzt, 1212, auf(1212), '#8fd0f0');
  });
  stelleHuegel(stift, { welle: STRASSE, hoehe, farbe: '#525c98', saat: 342, kante: '#6ff0e4' });
}

export const ROBOTERSTADT: Weltbild = {
  ebenen: schichte({
    himmel: (stift, hoehe) => {
      spanneHimmel(stift, hoehe, ['#3c4494', '#8874cc', '#f4a8d4']);
      streueSterne(stift, 330, 45);
      haengeMond(stift, 720, 170, 74);
    },
    wolken: (stift) => {
      ueberDieNaht(stift, (versetzt) => {
        haengeFlugauto(versetzt, 230, 130, '#ff7ac8');
        haengeFlugauto(versetzt, 610, 238, '#5ac8f0');
        haengeFlugauto(versetzt, 1090, 110, '#9cd85a');
      });
    },
    ferne: maleSilhouette,
    dorf: maleNeonviertel,
    nah: reiheAuf(6, strassenneon),
    boden: {
      flaeche: ['#4c5894', '#6070ac', '#7c8cc8'],
      weg: '#d8e6ff',
      saum: '#6ff0e4',
      saumlicht: 'rgb(235 255 252 / 80%)',
      pappe: '#444c80',
      saumart: 'bloecke',
      baender: ['#ff7ac8', '#ffe45a'],
    },
  }),
  bueschel: (stift, { breite, hoehe }, nummer) =>
    strassenneon(stift, breite / 2, hoehe, nummer * 2),
  brett: metallAus('#8fa3c8', '#ff8ad0'),
  huegel: { farbe: '#6070ac', weg: 'rgb(216 230 255 / 95%)' },
  klotz: klotzAus({ farbe: '#38406a', kante: '#1f2448', rundung: 10, muster: verdrahte }),
  deko: {
    neonturm: {
      masse: { breite: 190, hoehe: 370 },
      male: (stift) => stelleNeonturm(stift, { x: 16, breite: 156, oben: 56, unten: 364 }, 3),
    },
    antenne: {
      masse: { breite: 220, hoehe: 330 },
      male: (stift) => stelleAntenne(stift, 90, 324, 1),
    },
    ladesaeule: { masse: { breite: 220, hoehe: 240 }, male: stelleLadesaeule },
  },
  trampolin: 'ball',
  grund: { art: 'glut', farben: ['#4a7ae0', '#6ff0e4'], kante: '#e8fffc', tiefe: '#2c3a88' },
  gefahr: spruehe,
  aufwind: 0x8f_f4_ff,
  wetter: {
    bild: 'schnipsel',
    farben: [0x6f_f0_e4, 0xff_7a_c8, 0xff_e4_5a],
    groesse: 0.5,
    fall: -0.35,
    dichte: 0.45,
  },
  leben: [
    { bild: 'drohne', art: 'zieht', hoehe: 270, weite: 1600, dauer: 34, mass: 0.75 },
    { bild: 'blechling', art: 'springt', hoehe: 750, weite: 1500, dauer: 4, mass: 0.7 },
    { bild: 'zeppelin', art: 'zieht', hoehe: 170, weite: 3100, dauer: 82, mass: 0.6 },
  ],
};
