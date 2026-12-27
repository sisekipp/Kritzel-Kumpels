import { markiseAus } from '../bretter/gebaut.ts';
import { block, eck, klebe, kuppel, oval, punkt, strich } from '../formen.ts';
import { stelleHaus } from '../haus.ts';
import { haengeSonne, maleWolken, spanneHimmel } from '../himmel.ts';
import { KACHELBREITE, ueberDieNaht } from '../kachel.ts';
import type { Stift } from '../zeichenblatt.ts';
import { schichte } from './ebenen.ts';
import { klotzAus, setzeFenster } from './kloetze.ts';
import { NAHES } from './nahes.ts';
import type { Weltbild } from './weltbild.ts';

/** Blasse Hochhäuser weit hinten. */
function maleHochhaeuser(stift: Stift, hoehe: number): void {
  const reihen = [
    { farbe: '#c9a9cf', fenster: '#e8d3ea', breite: 97, tief: 60 },
    { farbe: '#a78fc4', fenster: '#ffe5a3', breite: 136, tief: 150 },
  ];
  reihen.forEach(({ farbe, fenster, breite, tief }, reihe) => {
    ueberDieNaht(stift, (versetzt) => {
      for (let i = 0; i * breite < KACHELBREITE; i += 1) {
        const [x, oben] = [i * breite + 6, tief + ((i * 71 + reihe * 40) % 110)];
        klebe(versetzt, block([x, oben], breite - 10, hoehe - oben + 40, 2), farbe, 4);
        versetzt.fillStyle = fenster;
        for (let y = oben + 20; y < hoehe; y += 34) {
          versetzt.fillRect(x + 14, y, breite - 40, 13);
        }
      }
    });
  });
}

const HAEUSER = [
  { x: 20, breite: 170, hoehe: 250, wand: '#f7c9a8', seite: '#d99a78', dach: '#b0506a' },
  { x: 230, breite: 150, hoehe: 320, wand: '#cfe6f2', seite: '#93b9d1', dach: '#4d79c0' },
  { x: 430, breite: 180, hoehe: 220, wand: '#fbe9a9', seite: '#dcbf6b', dach: '#e2595b' },
  { x: 660, breite: 150, hoehe: 300, wand: '#d9ecc7', seite: '#a5c98c', dach: '#57a15d' },
  { x: 860, breite: 170, hoehe: 250, wand: '#f3d3e4', seite: '#cf9dbb', dach: '#8a5fb0' },
  { x: 1090, breite: 190, hoehe: 330, wand: '#fbdcae', seite: '#d8ab6c', dach: '#d9743a' },
] as const;

function maleStrasse(stift: Stift, hoehe: number): void {
  ueberDieNaht(stift, (versetzt) => {
    for (const { x, breite, hoehe: hoch, ...farben } of HAEUSER) {
      const rahmen = { x, y: hoehe - 22 - hoch, breite, hoehe: hoch };
      stelleHaus(versetzt, rahmen, { ...farben, band: '#fffaf0' });
    }
  });
  klebe(stift, block([-80, hoehe - 40], KACHELBREITE + 160, 80, 0), '#b9b3c4', 4);
}

function stelleLaterne(stift: Stift): void {
  klebe(stift, block([48, 60], 14, 268, 4), '#4b5a7a', 3);
  klebe(stift, block([34, 314], 42, 16, 4), '#4b5a7a', 3);
  klebe(stift, eck([26, 62], [84, 62], [74, 22], [36, 22]), '#ffe27a', 3);
  klebe(stift, eck([26, 22], [84, 22], [55, 2]), '#4b5a7a', 2);
  punkt(stift, [55, 44], 12, '#fff8d6');
}

function stelleAmpel(stift: Stift): void {
  klebe(stift, block([48, 130], 14, 166, 3), '#6d6a78', 3);
  klebe(stift, block([20, 8], 70, 150, 14), '#3a4254', 4);
  for (const [i, farbe] of ['#e4505a', '#ffd043', '#57b95d'].entries()) {
    klebe(stift, oval([55, 36 + i * 46], 18, 18), farbe, 0);
  }
}

function stelleHydrant(stift: Stift): void {
  klebe(stift, block([26, 108], 68, 16, 4), '#b3303a', 3);
  klebe(stift, block([36, 44], 48, 70, 6), '#e4505a', 4);
  klebe(stift, oval([30, 72], 13, 11), '#ffd043');
  klebe(stift, oval([91, 72], 13, 11), '#ffd043');
  klebe(stift, kuppel(60, 46, 30, 27), '#e4505a', 3);
  klebe(stift, block([52, 8], 16, 14, 3), '#ffd043');
}

function stelleHuetchen(stift: Stift): void {
  klebe(stift, block([10, 92], 90, 14, 4), '#d9632a', 3);
  klebe(stift, eck([26, 94], [48, 12], [62, 12], [84, 94]), '#f5803a', 3);
  klebe(stift, eck([36, 60], [42, 38], [68, 38], [74, 60]), '#fffaf0', 0);
}

/** Gullydeckel, Blumenkübel und Bordstein vor der Kamera. */
function maleKuebel(stift: Stift, groesse: { breite: number; hoehe: number }, nummer: number) {
  const [mitte, unten] = [groesse.breite / 2, groesse.hoehe];
  for (let i = 0; i < 7; i += 1) {
    const x = mitte - 66 + i * 22;
    const y = unten - 88 - ((i * 23) % 30);
    strich(stift, ['#3d8f4e', 9], [mitte, unten - 40], [x, y]);
    punkt(stift, [x, y], 17, i % 2 === nummer ? '#ef6f7b' : '#ffd043');
  }
  const kuebel = eck(
    [mitte - 72, unten - 50],
    [mitte + 72, unten - 50],
    [mitte + 54, unten + 12],
    [mitte - 54, unten + 12],
  );
  klebe(stift, kuebel, nummer === 0 ? '#c4683f' : '#4d79c0', 4);
}

export const STADT: Weltbild = {
  ebenen: schichte({
    himmel: (stift, hoehe) => {
      spanneHimmel(stift, hoehe, ['#7fb4e8', '#f7cdb8', '#ffe9b8']);
      haengeSonne(stift, 760, 230);
    },
    wolken: maleWolken,
    ferne: maleHochhaeuser,
    dorf: maleStrasse,
    nah: NAHES.stadt,
    boden: {
      flaeche: ['#9a95a8', '#b4afc0', '#cfcad8'],
      weg: '#6e6a7c',
      saum: '#d9d5e0',
      saumlicht: 'rgb(255 255 255 / 75%)',
      pappe: '#a08a78',
      saumart: 'bloecke',
      baender: ['#ffd043', '#e4505a'],
    },
  }),
  bueschel: maleKuebel,
  brett: markiseAus('#e4606a', '#fff3dc'),
  huegel: { farbe: '#b4afc0', weg: 'rgb(110 106 124 / 95%)' },
  klotz: klotzAus({ farbe: '#e8a28a', kante: '#8f5648', rundung: 3, muster: setzeFenster }),
  deko: {
    laterne: { masse: { breite: 110, hoehe: 334 }, male: stelleLaterne },
    ampel: { masse: { breite: 110, hoehe: 300 }, male: stelleAmpel },
    hydrant: { masse: { breite: 120, hoehe: 128 }, male: stelleHydrant },
    huetchen: { masse: { breite: 110, hoehe: 110 }, male: stelleHuetchen },
  },
  trampolin: 'tuch',
  aufwind: 0x9f_dc_ff,
  wetter: {
    bild: 'schnipsel',
    farben: [0xff_ff_ff, 0xff_e0_8a, 0xf7_b9_c8],
    groesse: 0.9,
    fall: 0.8,
    dichte: 0.22,
  },
  leben: [
    { bild: 'taube', art: 'zieht', hoehe: 240, weite: 1700, dauer: 17, mass: 0.5 },
    { bild: 'heissluft', art: 'zieht', hoehe: 200, weite: 2700, dauer: 75, mass: 0.7 },
    { bild: 'maus', art: 'springt', hoehe: 756, weite: 2100, dauer: 3.9, mass: 0.5 },
  ],
};
