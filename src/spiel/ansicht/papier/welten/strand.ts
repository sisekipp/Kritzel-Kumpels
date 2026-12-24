import { erzeugeZufall } from '../../../kern/zufall.ts';
import { haengeBallon } from '../ballon.ts';
import { stelleRolle } from '../bastelteile.ts';
import { block, eck, klebe, kuppel, oval, punkt, strich } from '../formen.ts';
import { haengeSonne, maleWolken, spanneHimmel } from '../himmel.ts';
import { KACHELBREITE, kammhoehe, ueberDieNaht } from '../kachel.ts';
import { stelleHuegel } from '../landschaft.ts';
import type { Stift } from '../zeichenblatt.ts';
import { schichte } from './ebenen.ts';
import { klotzAus, sprenkle } from './kloetze.ts';
import type { Weltbild } from './weltbild.ts';

const DUENE = { mitte: 318, hub: 30, wellen: 2, versatz: 0.6 } as const;

/** Der Fuß steht bei (x, y), wie bei allen Kulissenteilen dieser Welt. */
function stellePalme(stift: Stift, x: number, y: number, hoehe: number): void {
  const breite = hoehe * 0.09;
  stelleRolle(stift, { x: x - breite / 2, y: y - hoehe * 0.78, breite, hoehe: hoehe * 0.76 });
  const oben = y - hoehe * 0.78;
  for (const [winkel, farbe] of [
    [0.55, '#2f9a56'],
    [2.6, '#2f9a56'],
    [0.05, '#45b364'],
    [3.1, '#45b364'],
    [-0.5, '#6cc96f'],
    [-2.65, '#6cc96f'],
    [-1.35, '#6cc96f'],
  ] as const) {
    const laenge = hoehe * 0.21;
    const mitte = [x + Math.cos(winkel) * laenge, oben + Math.sin(winkel) * laenge] as const;
    klebe(stift, oval([mitte[0], mitte[1]], laenge, hoehe * 0.055, winkel), farbe);
  }
  punkt(stift, [x - hoehe * 0.03, oben + 6], hoehe * 0.035, '#8a5a34');
  punkt(stift, [x + hoehe * 0.04, oben + 8], hoehe * 0.035, '#8a5a34');
}

function stelleSchirm(stift: Stift, x: number, y: number, breite: number): void {
  const oben = y - breite * 0.86;
  strich(stift, ['#fffaf0', 9], [x, y - 4], [x, oben]);
  const halb = breite / 2;
  klebe(stift, kuppel(x, oben + halb * 0.6, halb, halb * 0.72), '#e4505a', 3);
  for (const [von, bis] of [
    [-0.6, -0.2],
    [0.2, 0.6],
  ] as const) {
    const [links, rechts] = [x + von * halb, x + bis * halb];
    const streifen = eck([x, oben - 4], [rechts, oben + halb * 0.59], [links, oben + halb * 0.59]);
    klebe(stift, streifen, '#fffaf0', 0);
  }
}

function setzeBoot(stift: Stift, x: number, y: number): void {
  strich(stift, ['#a87d52', 6], [x, y], [x, y - 88]);
  klebe(stift, eck([x + 5, y - 86], [x + 52, y - 18], [x + 5, y - 18]), '#fffaf0');
  klebe(stift, eck([x - 5, y - 70], [x - 36, y - 18], [x - 5, y - 18]), '#ffd043');
  klebe(
    stift,
    eck([x - 52, y - 10], [x + 60, y - 10], [x + 38, y + 18], [x - 34, y + 18]),
    '#e4505a',
  );
}

function maleMeer(stift: Stift, hoehe: number): void {
  const farben = ['#8fd8e4', '#5cbfd8', '#3da6cc', '#2f8fbd'];
  farben.forEach((farbe, i) => {
    const welle = { mitte: 66 + i * 66, hub: 13, wellen: 9 + i, versatz: i * 1.7 };
    stelleHuegel(stift, { welle, hoehe, farbe, saat: 60 + i, kante: '#eafaff' });
    ueberDieNaht(stift, (versetzt) => {
      if (i < 2) {
        setzeBoot(versetzt, 340 + i * 640, 96 + i * 70);
      }
    });
  });
}

function maleDuenen(stift: Stift, hoehe: number): void {
  const auf = (x: number) => kammhoehe(x, DUENE) + 18;
  ueberDieNaht(stift, (versetzt) => {
    stellePalme(versetzt, 130, auf(130), 270);
    stelleSchirm(versetzt, 400, auf(400), 190);
    stellePalme(versetzt, 700, auf(700), 250);
    stellePalme(versetzt, 800, auf(800), 275);
    stelleSchirm(versetzt, 1120, auf(1120), 160);
  });
  stelleHuegel(stift, { welle: DUENE, hoehe, farbe: '#f3d999', saat: 71, kante: '#c99f62' });
}

function stelleBurg(stift: Stift): void {
  for (const [x, breite, hoehe] of [
    [30, 54, 112],
    [174, 54, 112],
    [92, 74, 152],
  ] as const) {
    klebe(stift, block([x, 182 - hoehe], breite, hoehe - 4, 4), '#eac77f', 4);
    for (let zinne = 0; zinne < 3; zinne += 1) {
      const links = x + (zinne * breite) / 3 + 2;
      klebe(stift, block([links, 170 - hoehe], breite / 3 - 5, 16, 1), '#eac77f');
    }
  }
  klebe(stift, kuppel(129, 178, 19, 38), '#8a6238', 0);
  strich(stift, ['#a87d52', 5], [129, 22], [129, 2]);
  klebe(stift, eck([131, 2], [164, 10], [131, 19]), '#3d94d6');
}

function stelleKoralle(stift: Stift): void {
  const zufall = erzeugeZufall(5);
  for (const [x, farbe] of [
    [58, '#ef6f7b'],
    [118, '#f59b32'],
    [88, '#e77fa8'],
  ] as const) {
    for (const seite of [-1, 0, 1]) {
      const spitze = [x + seite * 32, 26 + zufall() * 44] as const;
      strich(stift, ['rgb(60 30 60 / 35%)', 18], [x + 3, 164], [x + seite * 22 + 3, 104], spitze);
      strich(stift, [farbe, 15], [x, 162], [x + seite * 22, 102], spitze);
      punkt(stift, spitze, 11, farbe);
    }
  }
}

/** Seesterne, Muscheln und Strandhafer dicht vor der Kamera. */
function maleStrandgut(stift: Stift, groesse: { breite: number; hoehe: number }, nummer: number) {
  const { breite, hoehe } = groesse;
  for (let i = 0; i < 8; i += 1) {
    const x = breite / 2 - 90 + i * 24;
    const spitze = [x + (i - 4) * 9, hoehe - 70 - ((i * 37) % 50)] as const;
    strich(stift, [i % 2 === 0 ? '#9db85a' : '#c3cf73', 11], [x, hoehe + 6], spitze);
  }
  const [x, y] = [breite / 2 + 40, hoehe - 34];
  if (nummer === 0) {
    klebe(stift, kuppel(x, y + 20, 44, 46), '#f7b9c8');
    [-24, 0, 24].forEach((weit) => strich(stift, ['#e4808f', 4], [x, y + 18], [x + weit, y - 14]));
  } else {
    const arme = Array.from({ length: 10 }, (_, i) => {
      const [winkel, weite] = [(i / 10) * 2 * Math.PI, i % 2 === 0 ? 48 : 21];
      return [x + Math.sin(winkel) * weite, y - Math.cos(winkel) * weite] as const;
    });
    klebe(stift, eck(...arme), '#f59b32');
  }
}

export const STRAND: Weltbild = {
  ebenen: schichte({
    himmel: (stift, hoehe) => {
      spanneHimmel(stift, hoehe, ['#38b6e8', '#9fe3f2', '#fff3cf']);
      haengeSonne(stift, 260, 200);
      haengeBallon(stift, KACHELBREITE - 330, 270, 66);
    },
    wolken: maleWolken,
    ferne: maleMeer,
    dorf: maleDuenen,
    boden: {
      flaeche: ['#e3bd72', '#f0d08a', '#fae3a8'],
      weg: '#fdeebf',
      saum: '#f0d08a',
      saumlicht: 'rgb(255 250 220 / 80%)',
      pappe: '#c99a5c',
      saumart: 'tropfen',
      baender: ['#3d94d6', '#ef6f7b'],
    },
  }),
  bueschel: maleStrandgut,
  belag: '#4fc0c9',
  huegel: { farbe: '#f0d08a', weg: 'rgb(253 238 191 / 95%)' },
  klotz: klotzAus({
    farbe: '#b59a86',
    kante: '#75604f',
    rundung: 22,
    muster: sprenkle(['rgb(255 245 230 / 35%)', 'rgb(80 60 55 / 22%)']),
  }),
  deko: {
    palme: {
      masse: { breite: 360, hoehe: 490 },
      male: (stift) => stellePalme(stift, 180, 484, 400),
      wiegt: 0.03,
    },
    schirm: {
      masse: { breite: 260, hoehe: 230 },
      male: (stift) => stelleSchirm(stift, 130, 224, 230),
      wiegt: 0.01,
    },
    burg: { masse: { breite: 260, hoehe: 190 }, male: stelleBurg },
    koralle: { masse: { breite: 180, hoehe: 172 }, male: stelleKoralle, wiegt: 0.05 },
  },
  trampolin: 'ball',
  aufwind: 0xd8_f6_ff,
  wetter: {
    bild: 'bausch',
    farben: [0xff_ff_ff, 0xe8_fb_ff, 0xff_f6_d8],
    groesse: 0.35,
    fall: -0.6,
    dichte: 0.15,
  },
};
