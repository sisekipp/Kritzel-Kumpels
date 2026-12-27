import { buch } from '../bretter/zimmer.ts';
import { block, klebe, punkt, strich } from '../formen.ts';
import { klebeWatte, spanneHimmel } from '../himmel.ts';
import { kleiner } from '../inselbau.ts';
import { kammhoehe, ueberDieNaht } from '../kachel.ts';
import { stelleHuegel } from '../landschaft.ts';
import type { Stift } from '../zeichenblatt.ts';
import { schichte } from './ebenen.ts';
import { klotzAus } from './kloetze.ts';
import { haengeMond, streueSterne } from './nachthimmel.ts';
import { reiheAuf } from './nahes.ts';
import {
  maleGlobus,
  maleMonster,
  maleSchulbank,
  maleSchulbueschel,
  maleSchulhaus,
  maleTafel,
  pausenhof,
  spitzeStifte,
  stapleBuecher,
} from './schulteile.ts';
import type { Weltbild } from './weltbild.ts';

const HOF = { mitte: 344, hub: 20, wellen: 2, versatz: 0.6 } as const;

/** Papierflieger, der eine Kringelspur hinterlässt. */
function wirfFlieger(stift: Stift, x: number, y: number): void {
  strich(
    stift,
    ['rgb(255 255 255 / 65%)', 4],
    [x - 130, y + 34],
    [x - 90, y + 50],
    [x - 60, y + 22],
  );
  stift.fillStyle = '#ffffff';
  stift.beginPath();
  stift.moveTo(x + 46, y - 12);
  stift.lineTo(x - 40, y - 26);
  stift.lineTo(x - 18, y + 4);
  stift.fill();
  stift.fillStyle = '#c8d0ec';
  stift.beginPath();
  stift.moveTo(x + 46, y - 12);
  stift.lineTo(x - 18, y + 4);
  stift.lineTo(x - 12, y + 24);
  stift.fill();
}

function maleGruenenHimmel(stift: Stift): void {
  ueberDieNaht(stift, (versetzt) => {
    klebeWatte(versetzt, 180, 110, 81);
    wirfFlieger(versetzt, 470, 160);
    klebeWatte(versetzt, 1010, 130, 82);
    wirfFlieger(versetzt, 1240, 210);
    // Ein Zettel, der von Bank zu Bank wandern sollte
    klebe(versetzt, block([690, 90], 74, 60, 3), '#fffaf0', 4);
    for (const y of [106, 120, 134]) {
      strich(versetzt, ['#8a78c0', 4], [700, y], [752, y]);
    }
  });
}

function maleSchulhuegel(stift: Stift, hoehe: number): void {
  ueberDieNaht(stift, (versetzt) => {
    kleiner(0.82, maleSchulhaus)(versetzt, 330, 262);
    kleiner(0.66, maleSchulhaus)(versetzt, 1010, 250);
  });
  const huegel = { mitte: 246, hub: 30, wellen: 2, versatz: 2.4 };
  stelleHuegel(stift, { welle: huegel, hoehe, farbe: '#7a68b8', saat: 381, kante: '#c0a8ec' });
}

/** Unterricht im Freien: Jeder weiß es besser. */
function maleKlasse(stift: Stift, hoehe: number): void {
  const stelle = (versetzt: Stift, x: number, mass: number, male: (s: Stift) => void) =>
    kleiner(mass, male)(versetzt, x, kammhoehe(x, HOF) + 16);
  ueberDieNaht(stift, (versetzt) => {
    stelle(versetzt, 210, 1.1, maleTafel);
    stelle(versetzt, 440, 1.25, (s) => maleMonster(s, '#5ac8c0', 2));
    stelle(versetzt, 640, 1, maleSchulbank);
    stelle(versetzt, 850, 1.45, (s) => maleMonster(s, '#ffb04a', 1));
    stelle(versetzt, 1040, 0.95, maleSchulbank);
    stelle(versetzt, 1240, 1.05, maleGlobus);
    for (const [i, x] of [440, 850].entries()) {
      const oben = kammhoehe(x, HOF) - 214 - i * 26;
      punkt(versetzt, [x + 76, oben + 10], 34, '#fffaf0');
      punkt(versetzt, [x + 46, oben + 48], 8, '#fffaf0');
      versetzt.fillStyle = '#6a4ad0';
      versetzt.font = "800 46px ui-rounded, 'Arial Rounded MT Bold', system-ui, sans-serif";
      versetzt.fillText(i === 0 ? '?' : '!', x + 62, oben + 26);
    }
  });
  stelleHuegel(stift, { welle: HOF, hoehe, farbe: '#96c860', saat: 382, kante: '#e0f8a8' });
}

export const MONSTERSCHULE: Weltbild = {
  ebenen: schichte({
    himmel: (stift, hoehe) => {
      spanneHimmel(stift, hoehe, ['#6a58b8', '#a890e0', '#e8e0b8']);
      streueSterne(stift, 260, 12);
      haengeMond(stift, 1030, 210, 78);
    },
    wolken: maleGruenenHimmel,
    ferne: maleSchulhuegel,
    dorf: maleKlasse,
    nah: reiheAuf(6, pausenhof),
    boden: {
      flaeche: ['#6aa850', '#86c060', '#a8d878'],
      weg: '#f4e8c8',
      saum: '#8a68d0',
      saumlicht: 'rgb(240 225 255 / 75%)',
      pappe: '#6a4a9c',
      saumart: 'fransen',
      baender: ['#ff8a5a', '#5ac8c0'],
    },
  }),
  bueschel: maleSchulbueschel,
  brett: buch,
  huegel: { farbe: '#86c060', weg: 'rgb(248 238 210 / 95%)' },
  klotz: klotzAus({ farbe: '#fff8e4', kante: '#6a4a8c', rundung: 8, muster: stapleBuecher }),
  deko: {
    tafel: {
      masse: { breite: 310, hoehe: 246 },
      male: (stift) => kleiner(1, maleTafel)(stift, 155, 240),
    },
    globus: {
      masse: { breite: 220, hoehe: 250 },
      male: (stift) => kleiner(1, maleGlobus)(stift, 108, 244),
    },
    schulbank: {
      masse: { breite: 230, hoehe: 200 },
      male: (stift) => kleiner(1, maleSchulbank)(stift, 115, 194),
    },
  },
  trampolin: 'ball',
  gefahr: spitzeStifte,
  grund: { art: 'glut', farben: ['#5a3ab8', '#7a58d8'], kante: '#b89aff', tiefe: '#2a1868' },
  aufwind: 0xe0_d0_ff,
  wetter: {
    bild: 'schnipsel',
    farben: [0xff_ff_ff, 0xff_f0_a0, 0xc8_b8_ff],
    groesse: 0.9,
    fall: 0.6,
    dichte: 0.45,
  },
  leben: [
    { bild: 'klecks', art: 'springt', hoehe: 750, weite: 1200, dauer: 3.2, mass: 0.75 },
    { bild: 'fledermaus', art: 'zieht', hoehe: 220, weite: 1900, dauer: 34, mass: 0.7 },
    { bild: 'geist', art: 'zieht', hoehe: 330, weite: 2600, dauer: 58, mass: 0.7 },
  ],
};
