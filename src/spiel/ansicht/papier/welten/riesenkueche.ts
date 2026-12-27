import { nudelholz } from '../bretter/leckeres.ts';
import { block, eck, klebe, oval, punkt, strich } from '../formen.ts';
import { spanneHimmel } from '../himmel.ts';
import { kleiner } from '../inselbau.ts';
import { KACHELBREITE, kammhoehe, ueberDieNaht } from '../kachel.ts';
import { stelleHuegel } from '../landschaft.ts';
import type { Stift } from '../zeichenblatt.ts';
import { schichte } from './ebenen.ts';
import { klotzAus } from './kloetze.ts';
import {
  kuechenrand,
  maleHerd,
  maleKochtopf,
  maleKuechenbueschel,
  malePfeffermuehle,
  maleRegal,
  maleRiesentasse,
  stelleGabeln,
  verziere,
} from './kuechenteile.ts';
import { reiheAuf } from './nahes.ts';
import type { Weltbild } from './weltbild.ts';

const TISCH = { mitte: 346, hub: 10, wellen: 2, versatz: 0.8 } as const;

/** Gekachelte Wand mit einem Fenster, durch das die Sonne scheint. */
function kachleWand(stift: Stift, hoehe: number): void {
  spanneHimmel(stift, hoehe, ['#b4e0dc', '#d4f0e8', '#fff0dc']);
  stift.strokeStyle = 'rgb(255 255 255 / 75%)';
  stift.lineWidth = 5;
  for (let x = 0; x <= KACHELBREITE; x += 85) {
    stift.beginPath();
    stift.moveTo(x, 0);
    stift.lineTo(x, hoehe);
    stift.stroke();
  }
  for (let y = 0; y < hoehe; y += 85) {
    stift.beginPath();
    stift.moveTo(0, y);
    stift.lineTo(KACHELBREITE, y);
    stift.stroke();
  }
  for (let i = 0; i < 16; i += 1) {
    const ort = [42 + ((i * 5) % 16) * 85, 42 + ((i * 3) % 7) * 85] as const;
    punkt(stift, ort, 13, i % 2 === 0 ? '#f0a890' : '#8accc0');
  }
  klebe(stift, block([500, 130], 380, 270, 10), '#fffaf0', 8);
  klebe(stift, block([524, 154], 332, 222, 4), '#8cd4f8', 0);
  punkt(stift, [780, 210], 40, '#ffe27a');
  klebe(stift, block([682, 150], 16, 230, 2), '#fffaf0', 3);
  for (const seite of [-1, 1]) {
    const x = 690 + seite * 180;
    klebe(
      stift,
      eck(
        [x + seite * 26, 120],
        [x - seite * 110, 120],
        [x - seite * 20, 390],
        [x + seite * 26, 390],
      ),
      '#f08a7a',
      5,
    );
  }
}

/** Kellen, Pfannen und Würste baumeln an einer Stange. */
function haengeKellen(stift: Stift): void {
  ueberDieNaht(stift, (versetzt) => {
    klebe(versetzt, block([-10, 26], KACHELBREITE + 20, 14, 5), '#c89050', 4);
    for (const [x, laenge, farbe] of [
      [120, 130, '#8a9ab8'],
      [610, 110, '#b87848'],
      [1010, 150, '#8a9ab8'],
    ] as const) {
      strich(versetzt, [farbe, 11], [x, 30], [x, 30 + laenge]);
      klebe(versetzt, oval([x, 44 + laenge], 38, 28), farbe, 5);
    }
    for (const x of [330, 860]) {
      strich(versetzt, ['#46546e', 12], [x, 30], [x, 110]);
      klebe(versetzt, oval([x, 162], 58, 58), '#46546e', 6);
      klebe(versetzt, oval([x, 162], 42, 42), '#6a7a98', 0);
    }
    for (let i = 0; i < 4; i += 1) {
      const ort = [1140 + i * 46, 72 + (i % 3) * 16 + (i === 1 ? 14 : 0)] as const;
      klebe(versetzt, oval(ort, 29, 13, i % 2 === 0 ? 0.4 : -0.3), '#d0584a', 3);
    }
  });
}

function maleVorraete(stift: Stift, hoehe: number): void {
  ueberDieNaht(stift, (versetzt) => {
    maleRegal(versetzt, 60, 110);
    maleRegal(versetzt, 500, 200);
    maleRegal(versetzt, 960, 120);
  });
  const borte = { mitte: 286, hub: 8, wellen: 4, versatz: 0.3 };
  stelleHuegel(stift, { welle: borte, hoehe, farbe: '#e8b48c', saat: 391, kante: '#fff0dc' });
}

function maleKochstelle(stift: Stift, hoehe: number): void {
  const stelle = (versetzt: Stift, x: number, mass: number, male: (s: Stift) => void) =>
    kleiner(mass, male)(versetzt, x, kammhoehe(x, TISCH) + 10);
  ueberDieNaht(stift, (versetzt) => {
    stelle(versetzt, 230, 0.98, maleHerd);
    stelle(versetzt, 500, 1.1, malePfeffermuehle);
    stelle(versetzt, 700, 1.15, maleRiesentasse);
    stelle(versetzt, 960, 1.15, maleKochtopf);
    // Ein Turm aus Pfannkuchen, der gleich umkippt
    for (let i = 0; i < 9; i += 1) {
      const ort = [1210 + Math.sin(i * 1.3) * 9 + i * 2, 330 - i * 20] as const;
      klebe(versetzt, oval(ort, 82, 16), i % 2 === 0 ? '#f0b860' : '#ffd088', 3);
    }
    klebe(versetzt, oval([1232, 150], 40, 12), '#a8501c', 2);
    klebe(versetzt, block([1220, 132], 28, 18, 4), '#fff4a8', 2);
  });
  stelleHuegel(stift, { welle: TISCH, hoehe, farbe: '#f08a7a', saat: 392, kante: '#fff4e4' });
}

export const RIESENKUECHE: Weltbild = {
  ebenen: schichte({
    himmel: kachleWand,
    wolken: haengeKellen,
    ferne: maleVorraete,
    dorf: maleKochstelle,
    nah: reiheAuf(6, kuechenrand),
    boden: {
      flaeche: ['#4fa89c', '#6ac0b0', '#90d8c8'],
      weg: '#fff8e8',
      saum: '#f06a5a',
      saumlicht: 'rgb(255 235 225 / 80%)',
      pappe: '#b8784a',
      saumart: 'bloecke',
      baender: ['#ffd043', '#fffaf0'],
    },
  }),
  bueschel: maleKuechenbueschel,
  brett: nudelholz,
  huegel: { farbe: '#6ac0b0', weg: 'rgb(255 250 236 / 95%)' },
  klotz: klotzAus({ farbe: '#d08c4c', kante: '#80502c', rundung: 18, muster: verziere }),
  deko: {
    kochtopf: {
      masse: { breite: 290, hoehe: 296 },
      male: (stift) => kleiner(1, maleKochtopf)(stift, 145, 290),
    },
    pfeffermuehle: {
      masse: { breite: 130, hoehe: 246 },
      male: (stift) => kleiner(1, malePfeffermuehle)(stift, 65, 240),
    },
    riesentasse: {
      masse: { breite: 280, hoehe: 214 },
      male: (stift) => kleiner(1, maleRiesentasse)(stift, 130, 200),
    },
  },
  trampolin: 'tuch',
  gefahr: stelleGabeln,
  grund: { art: 'glut', farben: ['#e0603c', '#f07a48'], kante: '#ffd09a', tiefe: '#a03424' },
  aufwind: 0xff_ff_ff,
  wetter: {
    bild: 'bausch',
    farben: [0xff_ff_ff, 0xff_f4_e0],
    groesse: 0.12,
    fall: 0.4,
    dichte: 0.6,
  },
  leben: [
    { bild: 'tomate', art: 'springt', hoehe: 752, weite: 1300, dauer: 3, mass: 0.8 },
    { bild: 'salzstreuer', art: 'springt', hoehe: 752, weite: 2100, dauer: 3.8, mass: 0.8 },
    { bild: 'marienkaefer', art: 'zieht', hoehe: 280, weite: 2400, dauer: 46, mass: 0.6 },
  ],
};
