import { mauerAus } from '../bretter/gebaut.ts';
import { block, eck, klebe, kuppel, oval, strich } from '../formen.ts';
import { klebeWatte, spanneHimmel } from '../himmel.ts';
import { KACHELBREITE, ueberDieNaht } from '../kachel.ts';
import { stelleHuegel } from '../landschaft.ts';
import type { Stift } from '../zeichenblatt.ts';
import { schichte } from './ebenen.ts';
import { klotzAus, mauere } from './kloetze.ts';
import { haengeMond, streueSterne } from './nachthimmel.ts';
import { NAHES } from './nahes.ts';
import type { Weltbild } from './weltbild.ts';

interface Turm {
  readonly x: number;
  readonly breite: number;
  readonly oben: number;
  readonly wand: string;
  readonly dach: string;
}

export function stelleTurm(
  stift: Stift,
  { x, breite, oben, wand, dach }: Turm,
  unten: number,
): void {
  klebe(stift, block([x, oben], breite, unten - oben, 2), wand, 5);
  const spitze = eck(
    [x - 14, oben + 4],
    [x + breite / 2, oben - breite],
    [x + breite + 14, oben + 4],
  );
  klebe(stift, spitze, dach, 4);
  for (let y = oben + 34; y < unten - 40; y += 84) {
    klebe(stift, kuppel(x + breite / 2, y + 30, 13, 28), '#ffd86b', 0);
  }
}

function maleFernesSchloss(stift: Stift, hoehe: number): void {
  const wand = '#6a5b94';
  ueberDieNaht(stift, (versetzt) => {
    for (const [x, breite, oben] of [
      [420, 60, 150],
      [560, 84, 90],
      [720, 60, 140],
      [1150, 70, 170],
    ] as const) {
      stelleTurm(versetzt, { x, breite, oben, wand, dach: '#4c3f74' }, hoehe);
    }
  });
  const welle = { mitte: 236, hub: 40, wellen: 2, versatz: 1.2 };
  stelleHuegel(stift, { welle, hoehe, farbe: '#54497c', saat: 73, kante: '#8f80bd' });
}

/** Burgmauer mit Zinnen, Türmen und Wimpeln. */
function maleBurgmauer(stift: Stift, hoehe: number): void {
  const mauer = hoehe - 170;
  ueberDieNaht(stift, (versetzt) => {
    klebe(versetzt, block([0, mauer], KACHELBREITE, 200, 0), '#7d7391', 5);
    for (let x = 10; x < KACHELBREITE; x += 68) {
      klebe(versetzt, block([x, mauer - 30], 40, 34, 2), '#7d7391', 4);
    }
    mauere('rgb(60 48 84 / 28%)', 'rgb(255 255 255 / 9%)')(versetzt, {
      x: 0,
      y: mauer,
      breite: KACHELBREITE,
      hoehe: 180,
    });
    for (const [x, oben, dach] of [
      [150, 130, '#b0506a'],
      [640, 128, '#4d79c0'],
      [1080, 150, '#57a15d'],
    ] as const) {
      stelleTurm(versetzt, { x, breite: 110, oben, wand: '#9086a6', dach }, hoehe);
      strich(versetzt, ['#d8c9a8', 5], [x + 55, oben - 108], [x + 55, oben - 70]);
      klebe(versetzt, eck([x + 57, oben - 108], [x + 96, oben - 98], [x + 57, oben - 86]), dach);
    }
  });
}

function maleNebel(stift: Stift): void {
  ueberDieNaht(stift, (versetzt) => {
    versetzt.globalAlpha = 0.35;
    klebeWatte(versetzt, 300, 150, 31);
    klebeWatte(versetzt, 980, 220, 32);
  });
}

function stelleFackel(stift: Stift): void {
  klebe(stift, eck([42, 96], [78, 96], [68, 236], [52, 236]), '#8a5a34', 4);
  klebe(stift, block([36, 84], 48, 18, 4), '#5b5470', 3);
  klebe(stift, eck([60, 2], [88, 56], [78, 88], [42, 88], [32, 56]), '#f5803a', 2);
  klebe(stift, eck([60, 30], [75, 66], [68, 88], [52, 88], [45, 66]), '#ffd84d', 0);
}

function stelleRuestung(stift: Stift): void {
  klebe(stift, block([48, 190], 26, 62, 4), '#8e99ad', 3);
  klebe(stift, block([84, 190], 26, 62, 4), '#8e99ad', 3);
  klebe(stift, eck([38, 90], [120, 90], [110, 196], [48, 196]), '#b7c1d1', 5);
  klebe(stift, oval([34, 108], 16, 24), '#8e99ad', 3);
  klebe(stift, oval([124, 108], 16, 24), '#8e99ad', 3);
  klebe(stift, block([54, 24], 50, 62, 18), '#b7c1d1', 4);
  strich(stift, ['#3a2f45', 8], [62, 54], [98, 54]);
  klebe(stift, eck([79, 26], [66, 0], [112, 6]), '#e4505a', 2);
  strich(stift, ['#d8c9a8', 7], [146, 252], [146, 30]);
  klebe(stift, eck([134, 34], [146, 6], [158, 34]), '#dfe5ee', 2);
}

/** Kürbisse und Ranken vor der Kamera. */
function maleKuerbis(stift: Stift, groesse: { breite: number; hoehe: number }, nummer: number) {
  const [mitte, unten] = [groesse.breite / 2, groesse.hoehe];
  for (const seite of [-1, 1]) {
    const x = mitte + seite * 96;
    strich(
      stift,
      ['#3f6a4c', 10],
      [mitte, unten + 4],
      [x, unten - 34],
      [x + seite * 22, unten - 80],
    );
  }
  for (const weit of [-34, 34, 0]) {
    klebe(stift, oval([mitte + weit, unten - 22], 40, 50), nummer === 0 ? '#f08a35' : '#e0702c', 2);
  }
  strich(stift, ['#4d7a45', 13], [mitte, unten - 70], [mitte + 10, unten - 94]);
}

export const BURG: Weltbild = {
  ebenen: schichte({
    himmel: (stift, hoehe) => {
      spanneHimmel(stift, hoehe, ['#2c2a5c', '#5b4a8e', '#c98aa8']);
      streueSterne(stift, 460, 26);
      haengeMond(stift, 1040, 210, 104);
    },
    wolken: maleNebel,
    ferne: maleFernesSchloss,
    dorf: maleBurgmauer,
    nah: NAHES.burg,
    boden: {
      flaeche: ['#6f6786', '#8b82a3', '#a9a0bf'],
      weg: '#b8596b',
      saum: '#9a91b2',
      saumlicht: 'rgb(225 215 245 / 55%)',
      pappe: '#7d6a72',
      saumart: 'bloecke',
      baender: ['#9a62c4', '#f59b32'],
    },
  }),
  bueschel: maleKuerbis,
  brett: mauerAus('#8d84a8', '#9a62c4'),
  huegel: { farbe: '#8b82a3', weg: 'rgb(184 89 107 / 95%)' },
  klotz: klotzAus({
    farbe: '#9a91b2',
    kante: '#51486b',
    rundung: 4,
    muster: mauere('rgb(58 46 84 / 45%)', 'rgb(255 255 255 / 14%)'),
  }),
  deko: {
    fackel: { masse: { breite: 120, hoehe: 240 }, male: stelleFackel, wiegt: 0.015 },
    ruestung: { masse: { breite: 170, hoehe: 256 }, male: stelleRuestung },
  },
  trampolin: 'tuch',
  aufwind: 0xd9_b8_ff,
  wetter: {
    bild: 'bausch',
    farben: [0xff_e4_8a, 0xc8_ff_a8],
    groesse: 0.2,
    fall: -0.35,
    dichte: 0.25,
  },
  leben: [
    { bild: 'fledermaus', art: 'zieht', hoehe: 220, weite: 1500, dauer: 14, mass: 0.5 },
    { bild: 'fledermaus', art: 'zieht', hoehe: 360, weite: 2100, dauer: 21, mass: 0.35 },
    { bild: 'geist', art: 'steigt', hoehe: 0, weite: 1900, dauer: 23, mass: 0.7 },
  ],
};
