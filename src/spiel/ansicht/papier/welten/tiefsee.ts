import { muschelbankAus } from '../bretter/natur.ts';
import { klebe, kuppel, oval, punkt } from '../formen.ts';
import { spanneHimmel } from '../himmel.ts';
import { kleiner } from '../inselbau.ts';
import { KACHELBREITE, kammhoehe, ueberDieNaht } from '../kachel.ts';
import { stelleHuegel } from '../landschaft.ts';
import type { Stift } from '../zeichenblatt.ts';
import { schichte } from './ebenen.ts';
import { klotzAus } from './kloetze.ts';
import { reiheAuf } from './nahes.ts';
import {
  maleAmphore,
  maleLeuchtkoralle,
  maleSaeule,
  maleTauchboot,
  maleTempel,
  maleTiefenbueschel,
  meissle,
  setzeLeuchtigel,
  tiefenrand,
} from './tiefseeteile.ts';
import type { Weltbild } from './weltbild.ts';

const GRABEN = { mitte: 344, hub: 24, wellen: 2, versatz: 2.1 } as const;

/** Schmale Lichtbündel, die sich nach unten verlieren. */
function wirfLicht(stift: Stift, hoehe: number): void {
  for (const [oben, breit, schraeg] of [
    [180, 60, -140],
    [420, 130, -60],
    [700, 80, 60],
    [930, 150, 160],
  ] as const) {
    const strahl = stift.createLinearGradient(0, 0, 0, hoehe * 0.85);
    strahl.addColorStop(0, 'rgb(170 240 255 / 38%)');
    strahl.addColorStop(1, 'rgb(170 240 255 / 0%)');
    stift.fillStyle = strahl;
    stift.beginPath();
    stift.moveTo(oben, 0);
    stift.lineTo(oben + breit, 0);
    stift.lineTo(oben + breit * 2 + schraeg, hoehe);
    stift.lineTo(oben - breit + schraeg, hoehe);
    stift.fill();
  }
}

function maleSchwebendes(stift: Stift): void {
  ueberDieNaht(stift, (versetzt) => {
    kleiner(0.8, maleTauchboot)(versetzt, 380, 170);
    for (let i = 0; i < 46; i += 1) {
      const ort = [(i * 283) % KACHELBREITE, 24 + ((i * 131) % 290)] as const;
      const farbe = i % 3 === 0 ? '#8affea' : '#a8d8ff';
      punkt(versetzt, ort, 8, 'rgb(140 240 255 / 18%)');
      punkt(versetzt, ort, 2 + (i % 3), farbe);
    }
    for (const [x, y] of [
      [900, 120],
      [980, 190],
      [1050, 100],
    ] as const) {
      klebe(versetzt, oval([x, y], 24, 10), '#5a8ad8', 2);
      klebe(versetzt, oval([x - 26, y], 8, 13), '#5a8ad8', 1);
      punkt(versetzt, [x + 12, y - 2], 3.5, '#fff6b0');
    }
  });
}

/** Umrisse der Stadt, dahinter nur noch Dunkelheit. */
function maleStadtImDunst(stift: Stift, hoehe: number): void {
  ueberDieNaht(stift, (versetzt) => {
    for (const [x, breit, hoch] of [
      [130, 60, 190],
      [330, 90, 150],
      [620, 70, 250],
      [860, 110, 170],
      [1160, 80, 220],
    ] as const) {
      versetzt.fillStyle = '#2f629c';
      versetzt.fillRect(x - breit, hoehe - hoch, breit * 2, hoch);
      klebe(versetzt, kuppel(x, hoehe - hoch + 4, breit, breit * 0.8), '#3a72ac', 5);
      for (let i = 0; i < 3; i += 1) {
        klebe(
          versetzt,
          kuppel(x - breit * 0.6 + i * breit * 0.6, hoehe - hoch + 76, 13, 38),
          '#9ae8e0',
          0,
        );
      }
    }
  });
  const dunst = { mitte: 282, hub: 24, wellen: 3, versatz: 1.4 };
  stelleHuegel(stift, { welle: dunst, hoehe, farbe: '#27558c', saat: 361, kante: '#5a9ac8' });
}

function maleTempelstadt(stift: Stift, hoehe: number): void {
  const stelle = (versetzt: Stift, x: number, mass: number, male: (s: Stift) => void) =>
    kleiner(mass, male)(versetzt, x, kammhoehe(x, GRABEN) + 16);
  ueberDieNaht(stift, (versetzt) => {
    stelle(versetzt, 230, 1.05, maleTempel);
    stelle(versetzt, 470, 0.9, maleLeuchtkoralle);
    stelle(versetzt, 650, 1.05, maleSaeule);
    stelle(versetzt, 780, 0.8, maleSaeule);
    stelle(versetzt, 1010, 0.82, maleTempel);
    stelle(versetzt, 1220, 1.1, maleLeuchtkoralle);
  });
  stelleHuegel(stift, { welle: GRABEN, hoehe, farbe: '#3a7aa8', saat: 362, kante: '#8fd8e0' });
}

export const TIEFSEE: Weltbild = {
  ebenen: schichte({
    himmel: (stift, hoehe) => {
      spanneHimmel(stift, hoehe, ['#3a86c8', '#1f4f96', '#183870']);
      wirfLicht(stift, hoehe);
    },
    wolken: maleSchwebendes,
    ferne: maleStadtImDunst,
    dorf: maleTempelstadt,
    nah: reiheAuf(6, tiefenrand),
    boden: {
      flaeche: ['#5a90b8', '#78aecb', '#9accda'],
      weg: '#dcf4ec',
      saum: '#3fc8b8',
      saumlicht: 'rgb(220 255 250 / 80%)',
      pappe: '#33689a',
      saumart: 'bloecke',
      baender: ['#ffd76a', '#ff8ab8'],
    },
  }),
  bueschel: maleTiefenbueschel,
  brett: muschelbankAus('#4f9fb8', '#b8a5f0'),
  huegel: { farbe: '#78aecb', weg: 'rgb(226 248 240 / 95%)' },
  klotz: klotzAus({ farbe: '#b4d8dc', kante: '#4a7a9c', rundung: 6, muster: meissle }),
  deko: {
    tempelsaeule: {
      masse: { breite: 150, hoehe: 290 },
      male: (stift) => kleiner(1, maleSaeule)(stift, 75, 284),
    },
    amphore: {
      masse: { breite: 160, hoehe: 190 },
      male: (stift) => kleiner(1, maleAmphore)(stift, 80, 184),
    },
    leuchtkoralle: {
      masse: { breite: 270, hoehe: 270 },
      male: (stift) => kleiner(1, maleLeuchtkoralle)(stift, 135, 264),
      wiegt: 0.02,
    },
  },
  trampolin: 'ball',
  gefahr: setzeLeuchtigel,
  grund: { art: 'wellen', farben: ['#1f5a94', '#2c74ac'], kante: '#7ad8e8', tiefe: '#10305c' },
  aufwind: 0xb0_f4_ff,
  wetter: {
    bild: 'bausch',
    farben: [0x9a_f4_ff, 0xd8_ff_f8, 0x7a_c8_ff],
    groesse: 0.17,
    fall: -1.1,
    dichte: 0.8,
  },
  leben: [
    { bild: 'anglerfisch', art: 'zieht', hoehe: 280, weite: 2100, dauer: 52, mass: 0.9 },
    { bild: 'qualle', art: 'steigt', hoehe: 700, weite: 900, dauer: 20, mass: 0.75 },
    { bild: 'wal', art: 'zieht', hoehe: 190, weite: 3400, dauer: 110, mass: 0.7 },
    { bild: 'oktopus', art: 'springt', hoehe: 742, weite: 1900, dauer: 4.4, mass: 0.8 },
  ],
};
