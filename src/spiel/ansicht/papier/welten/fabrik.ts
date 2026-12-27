import { foerderband } from '../bretter/gebaut.ts';
import { block, klebe, kuppel, punkt, strich } from '../formen.ts';
import { spanneHimmel } from '../himmel.ts';
import { KACHELBREITE, kammhoehe, ueberDieNaht } from '../kachel.ts';
import { stelleHuegel } from '../landschaft.ts';
import type { Stift } from '../zeichenblatt.ts';
import { schichte } from './ebenen.ts';
import {
  fabrikrand,
  legeRohr,
  maleFabrikbueschel,
  noppe,
  setzeTeddy,
  spielfarbe,
  stapleWuerfel,
  stelleMaschine,
  stelleZahnrad,
} from './fabrikteile.ts';
import { klotzAus } from './kloetze.ts';
import { reiheAuf } from './nahes.ts';
import type { Weltbild } from './weltbild.ts';

const HALLE = { mitte: 344, hub: 6, wellen: 2, versatz: 0.2 } as const;

/** Hallenwand mit großen Bogenfenstern. */
function maleHallenwand(stift: Stift, hoehe: number): void {
  spanneHimmel(stift, hoehe, ['#ffd9a8', '#ffe8c4', '#fff4dc']);
  for (let x = 0; x < KACHELBREITE; x += 68) {
    stift.fillStyle = x % 136 === 0 ? 'rgb(255 190 130 / 28%)' : 'rgb(255 255 255 / 20%)';
    stift.fillRect(x, 0, 68, hoehe);
  }
  for (const x of [230, 680, 1130]) {
    klebe(stift, kuppel(x, 250, 128, 170), '#d99a6a', 5);
    klebe(stift, block([x - 128, 246], 256, 200, 2), '#d99a6a', 5);
    klebe(stift, kuppel(x, 250, 110, 150), '#a8dcf4', 0);
    klebe(stift, block([x - 110, 246], 220, 184, 2), '#c4e8f8', 0);
    strich(stift, ['#d99a6a', 11], [x, 104], [x, 432]);
    strich(stift, ['#d99a6a', 11], [x - 112, 250], [x + 112, 250]);
    strich(stift, ['#d99a6a', 11], [x - 112, 344], [x + 112, 344]);
  }
}

function haengeKran(stift: Stift): void {
  ueberDieNaht(stift, (versetzt) => {
    legeRohr(versetzt, [60, 60], [360, 60], [360, 180], [760, 180], [760, 80], [1420, 80]);
    for (const [x, tief] of [
      [540, 130],
      [1010, 210],
    ] as const) {
      strich(versetzt, ['#5a6580', 6], [x, 10], [x, tief]);
      klebe(versetzt, block([x - 24, tief - 4], 48, 18, 5), '#ffd043', 3);
      klebe(versetzt, block([x - 34, tief + 16], 68, 54, 5), spielfarbe(x), 4);
      strich(versetzt, ['#fffaf0', 9], [x, tief + 16], [x, tief + 70]);
    }
  });
}

function maleGetriebe(stift: Stift, hoehe: number): void {
  ueberDieNaht(stift, (versetzt) => {
    for (const [x, y, radius, farbe] of [
      [140, 190, 118, '#f0a868'],
      [318, 250, 78, '#8fb8e0'],
      [560, 160, 138, '#b8a0e0'],
      [760, 250, 82, '#f0c868'],
      [980, 170, 124, '#8fd0b0'],
      [1180, 240, 92, '#f09a98'],
    ] as const) {
      stelleZahnrad(versetzt, [x, y], radius, farbe);
    }
  });
  const sockel = { mitte: 292, hub: 5, wellen: 4, versatz: 0 };
  stelleHuegel(stift, { welle: sockel, hoehe, farbe: '#d9b088', saat: 151, kante: '#fff0d8' });
}

function maleMaschinen(stift: Stift, hoehe: number): void {
  const auf = (x: number) => kammhoehe(x, HALLE) + 12;
  ueberDieNaht(stift, (versetzt) => {
    stelleMaschine(versetzt, 180, auf(180), '#4fb0c8');
    stapleWuerfel(versetzt, 410, auf(410), 76);
    stelleMaschine(versetzt, 660, auf(660), '#e4707a');
    legeRohr(versetzt, [770, 300], [860, 300], [860, 190], [960, 190], [960, 300], [1030, 300]);
    stelleMaschine(versetzt, 1130, auf(1130), '#8fc25a');
  });
  stelleHuegel(stift, { welle: HALLE, hoehe, farbe: '#b88a6a', saat: 152, kante: '#f0d0a8' });
}

export const FABRIK: Weltbild = {
  ebenen: schichte({
    himmel: maleHallenwand,
    wolken: haengeKran,
    ferne: maleGetriebe,
    dorf: maleMaschinen,
    nah: reiheAuf(6, fabrikrand),
    boden: {
      flaeche: ['#5f7fa8', '#7a9ac0', '#98b8d8'],
      weg: '#ffe9b8',
      saum: '#ffd043',
      saumlicht: 'rgb(255 250 220 / 70%)',
      pappe: '#c86a5a',
      saumart: 'bloecke',
      baender: ['#57b95d', '#3d94d6'],
    },
  }),
  bueschel: maleFabrikbueschel,
  brett: foerderband,
  huegel: { farbe: '#7a9ac0', weg: 'rgb(255 236 190 / 95%)' },
  klotz: klotzAus({ farbe: '#e4505a', kante: '#7a3040', rundung: 6, muster: noppe }),
  deko: {
    teddy: { masse: { breite: 220, hoehe: 264 }, male: setzeTeddy },
    wuerfel: {
      masse: { breite: 240, hoehe: 210 },
      male: (stift) => stapleWuerfel(stift, 120, 204, 94),
    },
    maschine: {
      masse: { breite: 260, hoehe: 280 },
      male: (stift) => {
        stelleMaschine(stift, 128, 274, '#9a7ad0');
        punkt(stift, [189, 12], 9, 'rgb(255 255 255 / 70%)');
      },
    },
  },
  trampolin: 'ball',
  aufwind: 0xff_f4_d0,
  wetter: {
    bild: 'schnipsel',
    farben: [0xe4_50_5a, 0xff_d0_43, 0x3d_94_d6],
    groesse: 0.7,
    fall: 0.7,
    dichte: 0.3,
  },
  leben: [
    { bild: 'blechling', art: 'springt', hoehe: 750, weite: 1500, dauer: 4.4, mass: 0.7 },
    { bild: 'aufziehmaus', art: 'springt', hoehe: 752, weite: 2100, dauer: 3.1, mass: 0.6 },
    { bild: 'zeppelin', art: 'zieht', hoehe: 230, weite: 3000, dauer: 80, mass: 0.6 },
  ],
};
