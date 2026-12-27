import { lineal } from '../bretter/zimmer.ts';
import { auge, block, eck, klebe, oval, punkt, strich } from '../formen.ts';
import { haengeSchnur } from '../bastelteile.ts';
import { spanneHimmel } from '../himmel.ts';
import { KACHELBREITE, kammhoehe, ueberDieNaht } from '../kachel.ts';
import { stelleHuegel } from '../landschaft.ts';
import type { Stift } from '../zeichenblatt.ts';
import { schichte } from './ebenen.ts';
import { klotzAus } from './kloetze.ts';
import { reiheAuf } from './nahes.ts';
import type { Weltbild } from './weltbild.ts';
import {
  setzeSchlafteddy,
  setzeSchubladen,
  stapleBauturm,
  stapleBuecher,
  stelleLampe,
  streueBausteine,
  zimmerfarbe,
  zimmerrand,
} from './zimmerteile.ts';

const TEPPICH = { mitte: 338, hub: 10, wellen: 2, versatz: 0.7 } as const;

/** Tapete mit Streifen, Sternchen und einem Fenster in den Garten. */
function maleTapete(stift: Stift, hoehe: number): void {
  spanneHimmel(stift, hoehe, ['#a8d4ee', '#c8e6f4', '#ffeede']);
  stift.fillStyle = 'rgb(255 255 255 / 26%)';
  for (let x = 0; x < KACHELBREITE; x += 136) {
    stift.fillRect(x, 0, 68, hoehe);
  }
  for (let i = 0; i < 30; i += 1) {
    punkt(stift, [34 + (i % 10) * 136, 90 + Math.floor(i / 10) * 150], 7, 'rgb(90 150 200 / 38%)');
  }
  klebe(stift, block([860, 70], 330, 300, 10), '#fffaf0', 6);
  klebe(stift, block([878, 88], 294, 264, 4), '#7cc8f4', 0);
  klebe(stift, oval([1110, 140], 30, 30), '#ffd84a', 2);
  klebe(stift, oval([950, 366], 110, 70), '#8fd06a', 0);
  klebe(stift, oval([1110, 372], 100, 58), '#6cbc58', 0);
  klebe(stift, block([1018, 88], 14, 264, 0), '#fffaf0', 2);
  klebe(stift, block([878, 212], 294, 14, 0), '#fffaf0', 2);
  klebe(stift, block([840, 352], 370, 90, 8), '#fffaf0', 6);
  klebe(stift, eck([836, 58], [930, 58], [896, 200], [846, 372], [826, 372]), '#f28a9a', 5);
  klebe(stift, eck([1214, 58], [1120, 58], [1154, 200], [1204, 372], [1224, 372]), '#f28a9a', 5);
  strich(stift, ['#b07a44', 12], [810, 56], [1240, 56]);
}

/** Flugzeug, Mond und Planeten hängen als Mobile von der Decke. */
function haengeMobile(stift: Stift): void {
  ueberDieNaht(stift, (versetzt) => {
    haengeSchnur(versetzt, 330, 70);
    strich(versetzt, ['#b07a44', 8], [190, 74], [470, 66]);
    for (const [i, x] of [200, 330, 460].entries()) {
      const y = 160 + (i % 2) * 46;
      strich(versetzt, ['#fffaf0', 3], [x, 72], [x, y - 26]);
      klebe(versetzt, oval([x, y], 30, 30), zimmerfarbe(i), 4);
      if (i === 1) {
        klebe(versetzt, oval([x, y], 50, 9, -0.2), '#fff0b8', 2);
      }
      auge(versetzt, x + 6, y - 5, 7);
    }
    haengeSchnur(versetzt, 1010, 130);
    klebe(versetzt, eck([940, 150], [918, 116], [942, 118], [964, 142]), '#e4505a', 3);
    klebe(versetzt, block([936, 136], 150, 44, 22), '#e4505a', 5);
    klebe(versetzt, eck([980, 160], [1036, 160], [1000, 212], [964, 212]), '#ffc83a', 4);
    klebe(versetzt, oval([1050, 148], 17, 11), '#dff2ff', 1);
    klebe(versetzt, oval([1092, 158], 6, 32), '#8d97a8', 2);
  });
}

/** Regal, in dem sich Dino und Rakete den Platz teilen. */
function maleRegal(stift: Stift, hoehe: number): void {
  ueberDieNaht(stift, (versetzt) => {
    for (const links of [40, 720]) {
      klebe(versetzt, block([links, 60], 500, 260, 6), '#d8a468', 7);
      klebe(versetzt, block([links + 16, 76], 468, 104, 2), '#9a6a40', 0);
      klebe(versetzt, block([links + 16, 196], 468, 104, 2), '#9a6a40', 0);
      for (let i = 0; i < 9; i += 1) {
        const hoch = 66 + ((i * 17) % 28);
        const buch = block([links + 26 + i * 25, 180 - hoch], 22, hoch, 2);
        klebe(versetzt, buch, zimmerfarbe(i * 5 + links), 2);
      }
      klebe(versetzt, eck([links + 340, 100], [links + 362, 82], [links + 384, 100]), '#e4505a', 2);
      klebe(versetzt, block([links + 342, 100], 40, 70, 4), '#fffaf0', 3);
      punkt(versetzt, [links + 362, 126], 11, '#4fb3d9');
      klebe(
        versetzt,
        eck([links + 330, 180], [links + 394, 180], [links + 362, 150]),
        '#e4505a',
        2,
      );
      for (const [i, weit] of [70, 180, 300, 410].entries()) {
        klebe(versetzt, block([links + weit - 40, 226], 84, 74, 8), zimmerfarbe(i + 2), 4);
        punkt(versetzt, [links + weit + 2, 262], 12, '#fffaf0');
      }
    }
  });
  const leiste = { mitte: 322, hub: 3, wellen: 4, versatz: 0 };
  stelleHuegel(stift, { welle: leiste, hoehe, farbe: '#fff4e4', saat: 331, kante: '#ffffff' });
}

function maleSpielecke(stift: Stift, hoehe: number): void {
  const auf = (x: number) => kammhoehe(x, TEPPICH) + 16;
  ueberDieNaht(stift, (versetzt) => {
    setzeSchlafteddy(versetzt, 210, auf(210), 0.96);
    stapleBauturm(versetzt, 520, auf(520), 0.86);
    stapleBuecher(versetzt, 800, auf(800));
    stapleBauturm(versetzt, 1010, auf(1010), 0.58);
    // Schaukelpferd
    const fuss = auf(1200);
    strich(
      versetzt,
      ['#b07a44', 11],
      [1100, fuss - 24],
      [1150, fuss - 4],
      [1240, fuss - 4],
      [1290, fuss - 24],
    );
    strich(versetzt, ['#c48e54', 13], [1152, fuss - 12], [1166, fuss - 78]);
    strich(versetzt, ['#c48e54', 13], [1238, fuss - 12], [1224, fuss - 78]);
    klebe(versetzt, oval([1194, fuss - 88], 56, 29), '#e8b878', 5);
    klebe(
      versetzt,
      eck([1226, fuss - 88], [1242, fuss - 164], [1270, fuss - 160], [1252, fuss - 76]),
      '#e8b878',
      4,
    );
    klebe(versetzt, oval([1270, fuss - 158], 32, 18, 0.35), '#e8b878', 4);
    strich(versetzt, ['#e4505a', 11], [1240, fuss - 176], [1230, fuss - 130], [1218, fuss - 106]);
    klebe(versetzt, oval([1190, fuss - 110], 28, 11), '#e4505a', 3);
    auge(versetzt, 1266, fuss - 164, 7);
  });
  stelleHuegel(stift, { welle: TEPPICH, hoehe, farbe: '#e8a07c', saat: 332, kante: '#ffe0c8' });
}

export const KINDERZIMMER: Weltbild = {
  ebenen: schichte({
    himmel: maleTapete,
    wolken: haengeMobile,
    ferne: maleRegal,
    dorf: maleSpielecke,
    nah: reiheAuf(6, zimmerrand),
    boden: {
      flaeche: ['#c88450', '#dc9c64', '#ecb47c'],
      weg: '#ffeccc',
      saum: '#f28a9a',
      saumlicht: 'rgb(255 240 235 / 70%)',
      pappe: '#a8683c',
      saumart: 'tropfen',
      baender: ['#4fb3d9', '#ffc83a'],
    },
  }),
  bueschel: (stift, { breite, hoehe }, nummer) => zimmerrand(stift, breite / 2, hoehe, nummer),
  brett: lineal,
  huegel: { farbe: '#78bcd8', weg: 'rgb(255 244 220 / 95%)' },
  klotz: klotzAus({ farbe: '#e8bc84', kante: '#7d5230', rundung: 8, muster: setzeSchubladen }),
  deko: {
    bauturm: {
      masse: { breite: 210, hoehe: 332 },
      male: (stift) => stapleBauturm(stift, 104, 326, 1),
    },
    buecher: {
      masse: { breite: 240, hoehe: 204 },
      male: (stift) => stapleBuecher(stift, 122, 198),
    },
    lampe: { masse: { breite: 262, hoehe: 314 }, male: stelleLampe },
  },
  trampolin: 'ball',
  grund: { art: 'watte', farben: ['#b8a0c8', '#e4d0ec'], kante: '#8c74a4', tiefe: '#7c6698' },
  gefahr: streueBausteine,
  aufwind: 0xe0_f6_ff,
  wetter: {
    bild: 'bausch',
    farben: [0xff_ff_ff, 0xff_f0_c8],
    groesse: 0.16,
    fall: 0.12,
    dichte: 0.4,
  },
  leben: [
    { bild: 'spielzeugauto', art: 'springt', hoehe: 752, weite: 1500, dauer: 4.2, mass: 0.7 },
    { bild: 'gummiente', art: 'springt', hoehe: 750, weite: 2200, dauer: 3.3, mass: 0.6 },
    { bild: 'zeppelin', art: 'zieht', hoehe: 250, weite: 3000, dauer: 76, mass: 0.55 },
  ],
};
