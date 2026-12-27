import { markiseAus } from '../bretter/gebaut.ts';
import { block, klebe, kuppel, oval, punkt, strich } from '../formen.ts';
import { KACHELBREITE, kammhoehe, ueberDieNaht } from '../kachel.ts';
import { stelleHuegel } from '../landschaft.ts';
import type { Stift } from '../zeichenblatt.ts';
import { schichte } from './ebenen.ts';
import { buntes, haengeLichter, stelleZelt } from './jahrmarktteile.ts';
import { klotzAus } from './kloetze.ts';
import {
  beklebeTrommel,
  setzeLoewen,
  stelleClown,
  stelleClownkiste,
  stelleNagelbrett,
  stellePodest,
} from './manegenteile.ts';
import { manegenrand } from './manegenrand.ts';
import { reiheAuf } from './nahes.ts';
import type { Weltbild } from './weltbild.ts';
import { haengeTrapez, spannePlane } from './zeltkuppel.ts';

const MANEGE = { mitte: 342, hub: 6, wellen: 2, versatz: 0.4 } as const;

/** Ränge voller Publikum. */
function maleRaenge(stift: Stift, hoehe: number): void {
  for (let reihe = 0; reihe < 3; reihe += 1) {
    const y = 176 + reihe * 58;
    ueberDieNaht(stift, (versetzt) => {
      for (let i = 0; i < 17; i += 1) {
        const x = i * 80 + (reihe % 2) * 40 + 20;
        klebe(versetzt, kuppel(x, y + 24, 30, 36), buntes(i * 3 + reihe), 3);
        const haut = ['#ffd8b0', '#c88a5c', '#f0b888'][(i + reihe) % 3] ?? '#ffd8b0';
        klebe(versetzt, oval([x, y - 26], 19, 20), haut, 3);
        klebe(
          versetzt,
          kuppel(x, y - 32, 20, 16),
          ['#6a4024', '#ffc83a', '#3a2c34', '#d8602c'][(i * 5 + reihe) % 4] ?? '#6a4024',
          1,
        );
      }
    });
    klebe(
      stift,
      block([-60, y + 16], KACHELBREITE + 120, 48, 0),
      reihe % 2 === 0 ? '#b8485c' : '#a03c54',
      4,
    );
  }
  const bande = { mitte: 330, hub: 2, wellen: 4, versatz: 0 };
  stelleHuegel(stift, { welle: bande, hoehe, farbe: '#8a3048', saat: 351, kante: '#ffd98a' });
}

function maleManege(stift: Stift, hoehe: number): void {
  const auf = (x: number) => kammhoehe(x, MANEGE) + 12;
  ueberDieNaht(stift, (versetzt) => {
    haengeLichter(versetzt, [60, 40], [740, 40], 46);
    haengeLichter(versetzt, [740, 40], [1420, 40], 46);
    for (const x of [60, 740]) {
      strich(versetzt, ['#ffd98a', 17], [x, auf(x)], [x, 20]);
      strich(
        versetzt,
        ['#e4505a', 6],
        [x - 6, auf(x)],
        [x + 6, 290],
        [x - 6, 210],
        [x + 6, 130],
        [x - 6, 40],
      );
    }
    stellePodest(versetzt, 230, auf(230), 1);
    setzeLoewen(versetzt, 230, auf(230) - 106);
    stelleClown(versetzt, 490, auf(490));
    stellePodest(versetzt, 940, auf(940), 0.8);
    // Der Feuerreifen ist aus Krepppapier
    klebe(versetzt, oval([940, auf(940) - 176], 82, 82), '#ff8a2c', 5);
    klebe(versetzt, oval([940, auf(940) - 176], 62, 62), '#ffe0a0', 0);
    for (let i = 0; i < 10; i += 1) {
      const winkel = (i / 10) * 2 * Math.PI;
      punkt(
        versetzt,
        [940 + Math.cos(winkel) * 73, auf(940) - 176 + Math.sin(winkel) * 73],
        7,
        '#ffe04a',
      );
    }
    stelleClown(versetzt, 1190, auf(1190));
  });
  stelleHuegel(stift, { welle: MANEGE, hoehe, farbe: '#d89a5c', saat: 352, kante: '#ffe4b4' });
}

export const ZIRKUS: Weltbild = {
  ebenen: schichte({
    himmel: spannePlane,
    wolken: (stift) => {
      ueberDieNaht(stift, (versetzt) => {
        haengeTrapez(versetzt, 330, 200);
        haengeTrapez(versetzt, 1010, 160);
      });
    },
    ferne: maleRaenge,
    dorf: maleManege,
    nah: reiheAuf(6, manegenrand),
    boden: {
      flaeche: ['#c8803c', '#dc9a54', '#ecb474'],
      weg: '#ffeac0',
      saum: '#e4505a',
      saumlicht: 'rgb(255 236 200 / 75%)',
      pappe: '#8a3048',
      saumart: 'tropfen',
      baender: ['#ffd043', '#3d94d6'],
    },
  }),
  bueschel: (stift, { breite, hoehe }, nummer) => {
    if (nummer === 0) {
      stellePodest(stift, breite / 2, hoehe, 0.72);
      return;
    }
    manegenrand(stift, breite / 2, hoehe, 1);
  },
  brett: markiseAus('#e4505a', '#ffd84d'),
  huegel: { farbe: '#dc9a54', weg: 'rgb(255 234 192 / 95%)' },
  klotz: klotzAus({ farbe: '#fff6e0', kante: '#8a3048', rundung: 8, muster: beklebeTrommel }),
  deko: {
    zirkuszelt: {
      masse: { breite: 330, hoehe: 316 },
      male: (stift) => stelleZelt(stift, { x: 165, y: 310, mass: 1.05, farbe: '#3d94d6' }),
    },
    podest: {
      masse: { breite: 210, hoehe: 266 },
      male: (stift) => {
        stellePodest(stift, 104, 260, 1);
        setzeLoewen(stift, 104, 154);
      },
    },
    clownkiste: { masse: { breite: 316, hoehe: 208 }, male: stelleClownkiste },
  },
  trampolin: 'tuch',
  grund: { art: 'watte', farben: ['#6c3458', '#a04c78'], kante: '#e08ab0', tiefe: '#4c2444' },
  gefahr: stelleNagelbrett,
  aufwind: 0xff_f0_b8,
  wetter: {
    bild: 'schnipsel',
    farben: [0xe4_50_5a, 0xff_d0_43, 0x3d_94_d6, 0x57_b9_5d, 0xf2_8b_c0],
    groesse: 0.9,
    fall: 0.8,
    dichte: 0.5,
  },
  leben: [
    { bild: 'seehund', art: 'springt', hoehe: 750, weite: 1500, dauer: 4.2, mass: 0.8 },
    { bild: 'ballonhund', art: 'zieht', hoehe: 280, weite: 2100, dauer: 46, mass: 0.7 },
    { bild: 'heissluft', art: 'steigt', hoehe: 0, weite: 2700, dauer: 44, mass: 0.55 },
  ],
};
