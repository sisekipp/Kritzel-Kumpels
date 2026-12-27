import { lichterkette } from '../bretter/leckeres.ts';
import { haengeBallon } from '../ballon.ts';
import { block, eck, klebe, punkt, strich } from '../formen.ts';
import { spanneHimmel } from '../himmel.ts';
import { KACHELBREITE, kammhoehe, ueberDieNaht } from '../kachel.ts';
import { stelleHuegel } from '../landschaft.ts';
import type { Rahmen } from '../papier.ts';
import type { Stift } from '../zeichenblatt.ts';
import { schichte } from './ebenen.ts';
import { klotzAus } from './kloetze.ts';
import { haengeMond, streueSterne } from './nachthimmel.ts';
import type { Weltbild } from './weltbild.ts';
import {
  buntes,
  haengeLichter,
  stelleZelt,
  stelleKarussell,
  stelleLosbude,
  stelleWimpelmast,
  maleNaschwerk,
} from './jahrmarktteile.ts';

const PLATZ = { mitte: 340, hub: 14, wellen: 2, versatz: 0.3 } as const;

/** Gerüst einer Achterbahn am Horizont. */
function maleAchterbahn(stift: Stift, hoehe: number): void {
  const bahn = { mitte: 130, hub: 88, wellen: 3, versatz: 0.8 };
  ueberDieNaht(stift, (versetzt) => {
    for (let x = 0; x < KACHELBREITE; x += 34) {
      strich(versetzt, ['#8a6ab8', 7], [x, kammhoehe(x, bahn)], [x, hoehe]);
      strich(
        versetzt,
        ['#7458a0', 4],
        [x, kammhoehe(x, bahn) + 60],
        [x + 34, kammhoehe(x + 34, bahn) + 10],
      );
    }
    const gleis = Array.from({ length: 171 }, (_, i) => [i * 8, kammhoehe(i * 8, bahn)] as const);
    strich(versetzt, ['#ffd98a', 12], ...gleis);
    for (let wagen = 0; wagen < 4; wagen += 1) {
      const x = 690 + wagen * 44;
      klebe(versetzt, block([x, kammhoehe(x + 18, bahn) - 36], 38, 26, 8), buntes(wagen), 3);
    }
  });
  const stadt = { mitte: 300, hub: 16, wellen: 4, versatz: 0 };
  stelleHuegel(stift, { welle: stadt, hoehe, farbe: '#5d4a90', saat: 96, kante: '#9a84d0' });
}

function maleFestplatz(stift: Stift, hoehe: number): void {
  const auf = (x: number) => kammhoehe(x, PLATZ) + 14;
  ueberDieNaht(stift, (versetzt) => {
    stelleZelt(versetzt, { x: 200, y: auf(200), mass: 1.05, farbe: '#e4505a' });
    stelleKarussell(versetzt, 560, auf(560));
    stelleZelt(versetzt, { x: 880, y: auf(880), mass: 0.8, farbe: '#3d94d6' });
    stelleZelt(versetzt, { x: 1160, y: auf(1160), mass: 0.95, farbe: '#57b95d' });
    haengeLichter(versetzt, [200, 60], [560, 80], 60);
    haengeLichter(versetzt, [560, 80], [880, 120], 50);
    haengeLichter(versetzt, [880, 120], [1160, 80], 50);
    haengeLichter(versetzt, [1160, 80], [1560, 60], 70);
  });
  stelleHuegel(stift, { welle: PLATZ, hoehe, farbe: '#4f8a5a', saat: 97, kante: '#9ad08a' });
}

function streife(stift: Stift, { x, y, breite, hoehe }: Rahmen): void {
  for (let i = 0; i < breite; i += 56) {
    stift.fillStyle = '#e4505a';
    stift.fillRect(x + i, y, 28, hoehe);
  }
  stift.fillStyle = '#ffd043';
  stift.fillRect(x, y, breite, 16);
  stift.fillRect(x, y + hoehe - 12, breite, 12);
  for (let i = 14; i < breite; i += 28) {
    punkt(stift, [x + i, y + 8], 4.5, '#fffaf0');
  }
}

export const JAHRMARKT: Weltbild = {
  ebenen: schichte({
    himmel: (stift, hoehe) => {
      spanneHimmel(stift, hoehe, ['#2c2a6a', '#7a4f9e', '#f59a7a']);
      streueSterne(stift, 420, 22);
      haengeMond(stift, 1090, 170, 74);
    },
    wolken: (stift) => {
      ueberDieNaht(stift, (versetzt) => {
        haengeBallon(versetzt, 260, 150, 60);
        haengeBallon(versetzt, 820, 110, 44);
      });
    },
    ferne: maleAchterbahn,
    dorf: maleFestplatz,
    nah: (stift, hoehe) =>
      ueberDieNaht(stift, (versetzt) => {
        for (let x = 0; x < KACHELBREITE; x += 68) {
          klebe(versetzt, block([x, hoehe - 74], 15, 80, 5), '#fffaf0', 3);
          klebe(
            versetzt,
            eck([x, hoehe - 72], [x + 7, hoehe - 92], [x + 15, hoehe - 72]),
            buntes(x / 68),
            2,
          );
        }
        strich(versetzt, ['#e6dff0', 9], [0, hoehe - 48], [KACHELBREITE, hoehe - 48]);
      }),
    boden: {
      flaeche: ['#4f7a4a', '#669a55', '#86bd64'],
      weg: '#f0d8a8',
      saum: '#e4505a',
      saumlicht: 'rgb(255 230 200 / 70%)',
      pappe: '#8a5ab0',
      saumart: 'bloecke',
      baender: ['#ffd043', '#3d94d6'],
    },
  }),
  bueschel: maleNaschwerk,
  brett: lichterkette,
  huegel: { farbe: '#669a55', weg: 'rgb(240 216 168 / 95%)' },
  klotz: klotzAus({ farbe: '#fffaf0', kante: '#a8343c', rundung: 8, muster: streife }),
  deko: {
    zelt: {
      masse: { breite: 420, hoehe: 390 },
      male: (stift) => stelleZelt(stift, { x: 205, y: 384, mass: 1.3, farbe: '#9a62c4' }),
    },
    losbude: { masse: { breite: 300, hoehe: 256 }, male: stelleLosbude },
    wimpelmast: { masse: { breite: 260, hoehe: 384 }, male: stelleWimpelmast, wiegt: 0.02 },
  },
  trampolin: 'ball',
  aufwind: 0xff_e0_f0,
  wetter: {
    bild: 'schnipsel',
    farben: [0xe4_50_5a, 0xff_d0_43, 0x3d_94_d6, 0x57_b9_5d, 0xf2_8b_c0],
    groesse: 1.1,
    fall: 0.9,
    dichte: 0.5,
  },
  leben: [
    { bild: 'heissluft', art: 'steigt', hoehe: 700, weite: 900, dauer: 19, mass: 0.5 },
    { bild: 'heissluft', art: 'zieht', hoehe: 190, weite: 2600, dauer: 80, mass: 0.8 },
    { bild: 'ballonhund', art: 'steigt', hoehe: 700, weite: 2300, dauer: 27, mass: 0.55 },
  ],
};
