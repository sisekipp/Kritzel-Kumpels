import { kristalle } from '../bretter/natur.ts';
import { eck, klebe, punkt } from '../formen.ts';
import { spanneHimmel } from '../himmel.ts';
import { kleiner } from '../inselbau.ts';
import { KACHELBREITE, kammhoehe, ueberDieNaht } from '../kachel.ts';
import { stelleHuegel } from '../landschaft.ts';
import type { Stift } from '../zeichenblatt.ts';
import { aufgestellt } from './aufgestellt.ts';
import { schichte } from './ebenen.ts';
import { klotzAus, sprenkle } from './kloetze.ts';
import {
  hoehlenrand,
  kristall,
  lassLeuchten,
  leuchtfarbe,
  maleHoehlenbueschel,
  pilz,
  spitzeSteine,
  stellePilzhaus,
  stelleTropfstein,
} from './leuchtteile.ts';
import { reiheAuf } from './nahes.ts';
import type { Weltbild } from './weltbild.ts';

const SOHLE = { mitte: 344, hub: 18, wellen: 3, versatz: 1.4 } as const;

/** Winzige Leuchtpunkte an den Wänden, wie ein Sternenhimmel unter der Erde. */
function maleHoehlenhimmel(stift: Stift, hoehe: number): void {
  spanneHimmel(stift, hoehe, ['#3c3480', '#6458b0', '#8ab8d0']);
  for (let i = 0; i < 26; i += 1) {
    const ort = [(i * 353) % KACHELBREITE, 60 + ((i * 197) % 520)] as const;
    lassLeuchten(stift, ort, 34, leuchtfarbe(i));
    punkt(stift, ort, 4 + (i % 3), '#fffbe8');
  }
}

function haengeZapfen(stift: Stift): void {
  ueberDieNaht(stift, (versetzt) => {
    for (let i = 0; i < 15; i += 1) {
      const [x, lang] = [i * 91, 80 + ((i * 83) % 150)];
      const zapfen = eck(
        [x - 50, 6],
        [x + 52, 6],
        [x + 14, lang * 0.6],
        [x + 2, lang],
        [x - 12, lang * 0.6],
      );
      klebe(versetzt, zapfen, i % 2 === 0 ? '#5a4c9c' : '#4c4088', 5);
      if (i % 3 === 0) {
        lassLeuchten(versetzt, [x + 2, lang + 8], 46, leuchtfarbe(i));
        klebe(
          versetzt,
          eck([x - 8, lang], [x + 2, lang - 16], [x + 12, lang], [x + 2, lang + 26]),
          leuchtfarbe(i),
          2,
        );
      }
    }
  });
}

function maleKristallwald(stift: Stift, hoehe: number): void {
  ueberDieNaht(stift, (versetzt) => {
    for (let i = 0; i < 7; i += 1) {
      kleiner(1, kristall(170 + ((i * 47) % 90), i))(versetzt, 90 + i * 194, 280);
    }
  });
  const wand = { mitte: 262, hub: 28, wellen: 4, versatz: 0.8 };
  stelleHuegel(stift, { welle: wand, hoehe, farbe: '#5448a0', saat: 281, kante: '#a89cf0' });
}

function malePilzdorf(stift: Stift, hoehe: number): void {
  const auf = (x: number) => kammhoehe(x, SOHLE) + 14;
  ueberDieNaht(stift, (versetzt) => {
    kleiner(0.95, stellePilzhaus)(versetzt, 170, auf(170));
    kleiner(1, pilz(200, 0))(versetzt, 400, auf(400));
    kleiner(1, pilz(120, 1))(versetzt, 490, auf(490));
    kleiner(0.9, stelleTropfstein)(versetzt, 640, auf(640));
    kleiner(0.78, stellePilzhaus)(versetzt, 850, auf(850));
    kleiner(1, kristall(190, 3))(versetzt, 1040, auf(1040));
    kleiner(1, pilz(230, 4))(versetzt, 1230, auf(1230));
  });
  stelleHuegel(stift, { welle: SOHLE, hoehe, farbe: '#6a5cb4', saat: 282, kante: '#c0b4ff' });
}

export const LEUCHTHOEHLE: Weltbild = {
  ebenen: schichte({
    himmel: maleHoehlenhimmel,
    wolken: haengeZapfen,
    ferne: maleKristallwald,
    dorf: malePilzdorf,
    nah: reiheAuf(6, hoehlenrand),
    boden: {
      flaeche: ['#54489c', '#6c5eb8', '#8878d0'],
      weg: '#d8c8f8',
      saum: '#5cf0d0',
      saumlicht: 'rgb(230 255 250 / 85%)',
      pappe: '#584894',
      saumart: 'tropfen',
      baender: ['#ff8ad8', '#5cf0d0'],
    },
  }),
  bueschel: maleHoehlenbueschel,
  brett: kristalle,
  huegel: { farbe: '#6c5eb8', weg: 'rgb(216 200 248 / 95%)' },
  klotz: klotzAus({
    farbe: '#9080d8',
    kante: '#443880',
    rundung: 18,
    muster: sprenkle(['rgb(92 240 208 / 75%)', 'rgb(60 44 120 / 30%)', 'rgb(255 138 216 / 65%)']),
  }),
  deko: {
    leuchtpilz: aufgestellt(290, 260, pilz(215, 1)),
    tropfstein: aufgestellt(160, 250, stelleTropfstein),
    leuchtkristall: aufgestellt(290, 230, kristall(190, 0)),
  },
  trampolin: 'tuch',
  sinkt: 'stein',
  gefahr: spitzeSteine,
  aufwind: 0x8c_ff_e8,
  stimmung: 'dunkel',
  wetter: {
    bild: 'bausch',
    farben: [0x5c_f0_d0, 0xff_8a_d8, 0xff_e0_5c],
    groesse: 0.16,
    fall: -0.25,
    dichte: 0.7,
  },
  leben: [
    { bild: 'gluehwurm', art: 'zieht', hoehe: 330, weite: 1100, dauer: 20, mass: 0.7 },
    { bild: 'fledermaus', art: 'zieht', hoehe: 180, weite: 1900, dauer: 27, mass: 0.55 },
    { bild: 'gluehwurm', art: 'springt', hoehe: 740, weite: 1500, dauer: 4.4, mass: 0.6 },
  ],
};
