import { muschelbankAus } from '../bretter/natur.ts';
import { klebe, kuppel, oval, punkt, strich } from '../formen.ts';
import { spanneHimmel } from '../himmel.ts';
import { KACHELBREITE, kammhoehe, ueberDieNaht } from '../kachel.ts';
import { stelleHuegel } from '../landschaft.ts';
import type { Stift } from '../zeichenblatt.ts';
import { schichte } from './ebenen.ts';
import { klotzAus, sprenkle } from './kloetze.ts';
import { reiheAuf } from './nahes.ts';
import {
  korallenfarbe,
  lassFischeZiehen,
  legeMuschel,
  legeWrack,
  maleRiffbueschel,
  riffrand,
  setzeSeeigel,
  stelleFaecher,
  stelleKoralle,
  stelleSeetang,
} from './riffteile.ts';
import type { Weltbild } from './weltbild.ts';

const SENKE = { mitte: 336, hub: 26, wellen: 2, versatz: 1.1 } as const;

/** Sonnenstrahlen, die von der Oberfläche schräg in die Tiefe fallen. */
function lassLichtEinfallen(stift: Stift, hoehe: number): void {
  for (const [oben, breit, schraeg, deckt] of [
    [90, 120, 210, 20],
    [380, 70, 260, 16],
    [640, 150, 230, 22],
    [940, 80, 300, 15],
    [1180, 110, 200, 18],
  ] as const) {
    const strahl = stift.createLinearGradient(0, 0, 0, hoehe);
    strahl.addColorStop(0, `rgb(255 255 235 / ${deckt * 2}%)`);
    strahl.addColorStop(1, 'rgb(255 255 235 / 0%)');
    stift.fillStyle = strahl;
    stift.beginPath();
    stift.moveTo(oben, 0);
    stift.lineTo(oben + breit, 0);
    stift.lineTo(oben + breit * 1.8 - schraeg, hoehe);
    stift.lineTo(oben - schraeg, hoehe);
    stift.fill();
  }
}

function maleSchwaerme(stift: Stift): void {
  ueberDieNaht(stift, (versetzt) => {
    lassFischeZiehen(versetzt, 170, 150, '#ffd98a');
    lassFischeZiehen(versetzt, 820, 90, '#ff9a8a');
    for (let i = 0; i < 26; i += 1) {
      const ort = [(i * 211) % KACHELBREITE, 40 + ((i * 97) % 270)] as const;
      strich(versetzt, ['rgb(255 255 255 / 60%)', 3], [ort[0] - 4, ort[1] - 5], ort);
      klebe(versetzt, oval(ort, 5 + (i % 4) * 2.5, 5 + (i % 4) * 2.5), '#bfeaf6', 1);
    }
  });
}

function maleFelsnadeln(stift: Stift, hoehe: number): void {
  ueberDieNaht(stift, (versetzt) => {
    for (const [x, breit, hoch] of [
      [150, 110, 250],
      [420, 80, 170],
      [760, 130, 290],
      [1080, 90, 200],
    ] as const) {
      klebe(versetzt, kuppel(x, hoehe - 30, breit, hoch), '#3f7fa8', 6);
      klebe(versetzt, kuppel(x + breit * 0.55, hoehe - 30, breit * 0.6, hoch * 0.56), '#3a739a', 4);
    }
  });
  const tief = { mitte: 262, hub: 30, wellen: 3, versatz: 0.4 };
  stelleHuegel(stift, { welle: tief, hoehe, farbe: '#357299', saat: 111, kante: '#7fc0d8' });
}

function maleKorallengarten(stift: Stift, hoehe: number): void {
  const auf = (x: number) => kammhoehe(x, SENKE) + 20;
  ueberDieNaht(stift, (versetzt) => {
    stelleSeetang(versetzt, 60, auf(60), 270);
    stelleKoralle(versetzt, { x: 210, y: auf(210), hoehe: 190, farbe: korallenfarbe(0) });
    stelleFaecher(versetzt, 360, auf(360), 92);
    legeWrack(versetzt, 610, auf(610));
    stelleKoralle(versetzt, { x: 860, y: auf(860), hoehe: 170, farbe: korallenfarbe(1) });
    stelleSeetang(versetzt, 980, auf(980), 300);
    stelleFaecher(versetzt, 1110, auf(1110), 76);
    stelleKoralle(versetzt, { x: 1250, y: auf(1250), hoehe: 210, farbe: korallenfarbe(2) });
  });
  stelleHuegel(stift, { welle: SENKE, hoehe, farbe: '#4fa8b0', saat: 112, kante: '#a8e4dc' });
}

export const RIFF: Weltbild = {
  ebenen: schichte({
    himmel: (stift, hoehe) => {
      spanneHimmel(stift, hoehe, ['#8fe4ec', '#46b4d8', '#2f7fb8']);
      lassLichtEinfallen(stift, hoehe);
    },
    wolken: maleSchwaerme,
    ferne: maleFelsnadeln,
    dorf: maleKorallengarten,
    nah: reiheAuf(6, riffrand),
    boden: {
      flaeche: ['#d8bf88', '#e8d29c', '#f6e6b8'],
      weg: '#fff4d4',
      saum: '#ff8a8a',
      saumlicht: 'rgb(255 240 220 / 70%)',
      pappe: '#c08a6a',
      saumart: 'tropfen',
      baender: ['#3fb6c8', '#ffb04a'],
    },
  }),
  bueschel: maleRiffbueschel,
  brett: muschelbankAus('#ff9a9a', '#ffc7a0'),
  huegel: { farbe: '#e8d29c', weg: 'rgb(255 248 224 / 95%)' },
  klotz: klotzAus({
    farbe: '#7f98c0',
    kante: '#4a5f8a',
    rundung: 28,
    muster: sprenkle(['rgb(255 154 168 / 70%)', 'rgb(200 230 255 / 40%)', 'rgb(60 80 130 / 25%)']),
  }),
  deko: {
    koralle: {
      masse: { breite: 260, hoehe: 250 },
      male: (stift) => stelleKoralle(stift, { x: 130, y: 244, hoehe: 215, farbe: '#ff7a8a' }),
    },
    seetang: {
      masse: { breite: 180, hoehe: 360 },
      male: (stift) => stelleSeetang(stift, 90, 356, 330),
      wiegt: 0.05,
    },
    muschel: {
      masse: { breite: 200, hoehe: 130 },
      male: (stift) => {
        legeMuschel(stift, 96, 124, 1.6);
        punkt(stift, [96, 112], 14, '#fffaf0');
        punkt(stift, [91, 107], 5, '#ffffff');
      },
    },
  },
  trampolin: 'ball',
  ballon: 'ballon',
  gefahr: setzeSeeigel,
  aufwind: 0xe4_fb_ff,
  wetter: {
    bild: 'bausch',
    farben: [0xff_ff_ff, 0xc8_f0_ff, 0xa0_e0_f0],
    groesse: 0.2,
    fall: -0.9,
    dichte: 0.6,
  },
  leben: [
    { bild: 'wal', art: 'zieht', hoehe: 330, weite: 3000, dauer: 90, mass: 0.9 },
    { bild: 'qualle', art: 'steigt', hoehe: 700, weite: 1300, dauer: 24, mass: 0.7 },
    { bild: 'schildkroete', art: 'zieht', hoehe: 230, weite: 2300, dauer: 60, mass: 0.8 },
  ],
};
