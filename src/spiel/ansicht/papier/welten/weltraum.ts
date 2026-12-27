import { metallAus } from '../bretter/gebaut.ts';
import { haengeSchnur } from '../bastelteile.ts';
import { block, eck, klebe, kuppel, oval, punkt, strich } from '../formen.ts';
import { spanneHimmel } from '../himmel.ts';
import { kammhoehe, ueberDieNaht } from '../kachel.ts';
import { stelleHuegel } from '../landschaft.ts';
import type { Stift } from '../zeichenblatt.ts';
import { schichte } from './ebenen.ts';
import { klotzAus, sprenkle } from './kloetze.ts';
import { streueSterne } from './nachthimmel.ts';
import { NAHES } from './nahes.ts';
import type { Weltbild } from './weltbild.ts';

const EBENE = { mitte: 330, hub: 22, wellen: 3, versatz: 0.4 } as const;

function haengeErde(stift: Stift, x: number, y: number): void {
  haengeSchnur(stift, x, y - 100);
  klebe(stift, oval([x, y], 104, 104), '#3d94d6', 6);
  klebe(stift, oval([x - 34, y - 34], 42, 28, 0.4), '#57b95d', 0);
  klebe(stift, oval([x + 38, y + 14], 34, 44, 0.3), '#57b95d', 0);
  klebe(stift, oval([x - 40, y + 50], 24, 16), '#57b95d', 0);
}

/** Planet mit Ring: erst die hintere Hälfte des Rings, dann die Kugel, dann die vordere. */
function haengeRingplanet(stift: Stift, x: number, y: number): void {
  haengeSchnur(stift, x, y - 60);
  const ring = (von: number, bis: number) => {
    stift.strokeStyle = '#ffd98a';
    stift.lineWidth = 15;
    stift.beginPath();
    stift.ellipse(x, y, 118, 28, -0.25, von, bis);
    stift.stroke();
  };
  ring(Math.PI, 2 * Math.PI);
  klebe(stift, oval([x, y], 64, 64), '#ef8f6b', 5);
  strich(stift, ['rgb(255 225 180 / 60%)', 9], [x - 54, y - 18], [x + 56, y - 24]);
  strich(stift, ['rgb(180 80 80 / 45%)', 9], [x - 52, y + 28], [x + 50, y + 22]);
  ring(0, Math.PI);
}

function malePlaneten(stift: Stift): void {
  ueberDieNaht(stift, (versetzt) => {
    haengeSchnur(versetzt, 240, 100);
    klebe(versetzt, oval([240, 140], 40, 40), '#c79be0', 4);
    haengeSchnur(versetzt, 900, 40);
    klebe(versetzt, oval([900, 70], 30, 30), '#8fd8b4', 4);
  });
}

function maleMondberge(stift: Stift, hoehe: number): void {
  const hinten = { mitte: 120, hub: 58, wellen: 3, versatz: 2 };
  const vorne = { mitte: 224, hub: 42, wellen: 4, versatz: 0.8 };
  stelleHuegel(stift, { welle: hinten, hoehe, farbe: '#5a5694', saat: 74, kante: '#8f8bd0' });
  stelleHuegel(stift, { welle: vorne, hoehe, farbe: '#7672b0', saat: 75, kante: '#a9a5e0' });
}

function stelleRakete(stift: Stift, x: number, unten: number, mass: number): void {
  stift.save();
  stift.translate(x, unten);
  stift.scale(mass, mass);
  klebe(stift, eck([-50, 0], [-28, -86], [-28, -14]), '#e4505a', 3);
  klebe(stift, eck([50, 0], [28, -86], [28, -14]), '#e4505a', 3);
  klebe(stift, block([-34, -226], 68, 216, 26), '#fffaf0', 5);
  klebe(stift, kuppel(0, -206, 35, 76), '#e4505a', 4);
  klebe(stift, oval([0, -160], 21, 21), '#4b5a7a', 2);
  klebe(stift, oval([0, -160], 14, 14), '#9fdcff', 0);
  strich(stift, ['#3d94d6', 11], [-30, -90], [30, -90]);
  strich(stift, ['#ffd043', 11], [-30, -72], [30, -72]);
  stift.restore();
}

function maleStation(stift: Stift, hoehe: number): void {
  const auf = (x: number) => kammhoehe(x, EBENE) + 14;
  ueberDieNaht(stift, (versetzt) => {
    klebe(versetzt, kuppel(240, auf(240), 120, 116), '#bfe6f7', 5);
    klebe(versetzt, kuppel(240, auf(240), 32, 60), '#4b5a7a', 0);
    klebe(versetzt, kuppel(424, auf(424), 74, 74), '#d9d2f2', 5);
    stelleRakete(versetzt, 760, auf(760), 1);
    klebe(versetzt, block([1040, auf(1060) - 110], 12, 116, 2), '#c9c4dc', 3);
    klebe(versetzt, oval([1046, auf(1060) - 124], 58, 26, -0.5), '#fffaf0', 4);
  });
  stelleHuegel(stift, { welle: EBENE, hoehe, farbe: '#a9a4c8', saat: 76, kante: '#d9d4f0' });
}

function stelleFahne(stift: Stift): void {
  strich(stift, ['#d9d4e8', 8], [24, 210], [24, 8]);
  klebe(stift, eck([28, 12], [140, 22], [128, 50], [140, 82], [28, 80]), '#ef6f7b', 3);
  punkt(stift, [78, 47], 17, '#ffd043');
}

function stelleKrater(stift: Stift): void {
  klebe(stift, oval([125, 42], 112, 30), '#c4bfdc', 5);
  klebe(stift, oval([125, 38], 82, 18), '#6a6592', 0);
}

/** Leuchtende Mondkristalle vor der Kamera. */
function maleKristalle(stift: Stift, groesse: { breite: number; hoehe: number }, nummer: number) {
  const [mitte, unten] = [groesse.breite / 2, groesse.hoehe];
  const farben = nummer === 0 ? ['#7fe0d4', '#4fb3c9'] : ['#e69af0', '#b06fd0'];
  for (const [weit, hoch, i] of [
    [-62, 74, 1],
    [58, 88, 1],
    [-6, 128, 0],
  ] as const) {
    const x = mitte + weit;
    const spitze = eck(
      [x - 24, unten + 6],
      [x - 20, unten - hoch * 0.6],
      [x + weit * 0.2, unten - hoch],
      [x + 22, unten - hoch * 0.55],
      [x + 24, unten + 6],
    );
    klebe(stift, spitze, farben[i] ?? '#fff', 3);
  }
}

export const WELTRAUM: Weltbild = {
  ebenen: schichte({
    himmel: (stift, hoehe) => {
      spanneHimmel(stift, hoehe, ['#141338', '#2c2768', '#6a4f9e']);
      streueSterne(stift, 620, 34);
      haengeErde(stift, 330, 240);
      haengeRingplanet(stift, 1040, 250);
    },
    wolken: malePlaneten,
    ferne: maleMondberge,
    dorf: maleStation,
    nah: NAHES.weltraum,
    boden: {
      flaeche: ['#8f8ab0', '#aaa5c9', '#c9c4e0'],
      weg: '#dcd8ec',
      saum: '#aaa5c9',
      saumlicht: 'rgb(240 236 255 / 70%)',
      pappe: '#77708f',
      saumart: 'tropfen',
      baender: ['#7fe0d4', '#ffd043'],
    },
  }),
  bueschel: maleKristalle,
  brett: metallAus('#b9c4de', '#7fe0d4'),
  huegel: { farbe: '#aaa5c9', weg: 'rgb(220 216 236 / 95%)' },
  klotz: klotzAus({
    farbe: '#aaa5c9',
    kante: '#5f5a85',
    rundung: 14,
    muster: sprenkle(['rgb(90 84 130 / 35%)', 'rgb(255 255 255 / 25%)']),
  }),
  deko: {
    rakete: {
      masse: { breite: 130, hoehe: 300 },
      male: (stift) => stelleRakete(stift, 65, 294, 1),
    },
    fahne: { masse: { breite: 160, hoehe: 214 }, male: stelleFahne, wiegt: 0.03 },
    krater: { masse: { breite: 250, hoehe: 80 }, male: stelleKrater },
  },
  trampolin: 'tuch',
  aufwind: 0xa8_ff_b0,
  wetter: {
    bild: 'bausch',
    farben: [0xff_ff_ff, 0xbf_e6_ff, 0xff_ec_a8],
    groesse: 0.14,
    fall: 0.15,
    dichte: 0.3,
  },
  leben: [
    { bild: 'ufo', art: 'zieht', hoehe: 230, weite: 1900, dauer: 26, mass: 0.55 },
    { bild: 'ufo', art: 'zieht', hoehe: 380, weite: 2700, dauer: 44, mass: 0.35 },
    { bild: 'mondkalb', art: 'springt', hoehe: 756, weite: 1700, dauer: 5.2, mass: 0.55 },
  ],
};
