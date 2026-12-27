import { klaviertasten } from '../bretter/zimmer.ts';
import { spanneHimmel } from '../himmel.ts';
import { KACHELBREITE, kammhoehe, ueberDieNaht } from '../kachel.ts';
import { stelleHuegel } from '../landschaft.ts';
import type { Stift } from '../zeichenblatt.ts';
import { schichte } from './ebenen.ts';
import {
  buehnenrand,
  haengeNote,
  legeTasten,
  maleKlangbueschel,
  notiere,
  stapleBoxen,
  stelleGitarre,
  stelleTrommel,
  stelleTrompete,
  tonfarbe,
} from './klangteile.ts';
import { klotzAus } from './kloetze.ts';
import { reiheAuf } from './nahes.ts';
import type { Weltbild } from './weltbild.ts';

const BUEHNE = { mitte: 342, hub: 12, wellen: 2, versatz: 0.8 } as const;

/** Scheinwerfer aus Transparentpapier. */
function leuchte(stift: Stift, hoehe: number): void {
  for (let i = 0; i < 6; i += 1) {
    const x = 90 + i * 236;
    const kegel = stift.createLinearGradient(0, 0, 0, hoehe * 0.8);
    kegel.addColorStop(0, `${tonfarbe(i)}99`);
    kegel.addColorStop(1, `${tonfarbe(i)}00`);
    stift.fillStyle = kegel;
    const schraeg = i % 2 === 0 ? 120 : -120;
    stift.beginPath();
    stift.moveTo(x - 16, 0);
    stift.lineTo(x + 16, 0);
    stift.lineTo(x + schraeg + 130, hoehe * 0.8);
    stift.lineTo(x + schraeg - 130, hoehe * 0.8);
    stift.fill();
  }
}

/** Notenlinien, die wie Bänder durch den Himmel wehen. */
function spanneNotenlinien(stift: Stift): void {
  const welle = { mitte: 120, hub: 34, wellen: 2, versatz: 0.4 };
  for (let linie = 0; linie < 5; linie += 1) {
    stift.strokeStyle = 'rgb(255 255 255 / 75%)';
    stift.lineWidth = 4;
    stift.beginPath();
    for (let x = 0; x <= KACHELBREITE; x += 8) {
      stift.lineTo(x, kammhoehe(x, welle) + linie * 22);
    }
    stift.stroke();
  }
  ueberDieNaht(stift, (versetzt) => {
    for (let i = 0; i < 9; i += 1) {
      const x = 70 + i * 148;
      const y = kammhoehe(x, welle) + ((i * 2) % 5) * 22;
      haengeNote(versetzt, [x, y], tonfarbe(i), i % 3 === 1);
    }
  });
}

function maleKlavier(stift: Stift, hoehe: number): void {
  const bogen = { mitte: 150, hub: 46, wellen: 1, versatz: 0.2 };
  legeTasten(stift, KACHELBREITE, (x) => kammhoehe(x, bogen));
  const saal = { mitte: 304, hub: 16, wellen: 5, versatz: 0 };
  stelleHuegel(stift, { welle: saal, hoehe, farbe: '#8a6ac8', saat: 191, kante: '#d8c0ff' });
}

function maleOrchester(stift: Stift, hoehe: number): void {
  const auf = (x: number) => kammhoehe(x, BUEHNE) + 14;
  ueberDieNaht(stift, (versetzt) => {
    stelleGitarre(versetzt, 150, auf(150), 0.86);
    stapleBoxen(versetzt, 370, auf(370), 1.05);
    stelleTrompete(versetzt, 590, auf(590));
    stelleGitarre(versetzt, 850, auf(850), 0.8);
    stelleTrompete(versetzt, 1030, auf(1030));
    stapleBoxen(versetzt, 1250, auf(1250), 1.12);
  });
  stelleHuegel(stift, { welle: BUEHNE, hoehe, farbe: '#5f58a8', saat: 192, kante: '#ffd86b' });
}

export const MUSIKLAND: Weltbild = {
  ebenen: schichte({
    himmel: (stift, hoehe) => {
      spanneHimmel(stift, hoehe, ['#5a4fb0', '#c878c8', '#ffd0a8']);
      leuchte(stift, hoehe);
    },
    wolken: spanneNotenlinien,
    ferne: maleKlavier,
    dorf: maleOrchester,
    nah: reiheAuf(6, buehnenrand),
    boden: {
      flaeche: ['#5a4a98', '#7a68b8', '#9a8ad8'],
      weg: '#ffe6b0',
      saum: '#ff8fb0',
      saumlicht: 'rgb(255 235 245 / 70%)',
      pappe: '#4a3f80',
      saumart: 'bloecke',
      baender: ['#ffd84d', '#5fb8f0'],
    },
  }),
  bueschel: maleKlangbueschel,
  brett: klaviertasten,
  huegel: { farbe: '#7a68b8', weg: 'rgb(255 232 188 / 95%)' },
  klotz: klotzAus({ farbe: '#fffaf0', kante: '#6a5aa8', rundung: 8, muster: notiere }),
  deko: {
    gitarre: {
      masse: { breite: 210, hoehe: 420 },
      male: (stift) => stelleGitarre(stift, 105, 412, 1.04),
      wiegt: 0.02,
    },
    boxen: {
      masse: { breite: 180, hoehe: 290 },
      male: (stift) => stapleBoxen(stift, 88, 280, 1.1),
    },
    trommel: { masse: { breite: 240, hoehe: 206 }, male: stelleTrommel },
  },
  trampolin: 'ball',
  aufwind: 0xff_e4_ff,
  wetter: {
    bild: 'schnipsel',
    farben: [0xff_6f_7d, 0xff_d8_4d, 0x5f_b8_f0, 0x6f_d0_8a],
    groesse: 1,
    fall: 1,
    dichte: 0.45,
  },
  leben: [
    { bild: 'grille', art: 'springt', hoehe: 750, weite: 1300, dauer: 3.2, mass: 0.75 },
    { bild: 'heissluft', art: 'steigt', hoehe: 700, weite: 2100, dauer: 24, mass: 0.5 },
    { bild: 'papagei', art: 'zieht', hoehe: 270, weite: 1900, dauer: 28, mass: 0.6 },
  ],
};
