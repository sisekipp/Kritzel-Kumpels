import { auge, block, eck, klebe, kuppel, laechle, oval, punkt, strich } from './formen.ts';
import { RAND } from './pappteile.ts';
import type { Groesse } from './pappteile.ts';
import type { Stift } from './zeichenblatt.ts';

type Federmaler = (stift: Stift, groesse: Groesse) => void;

/** Dicke Watte mit Schlafgesicht; die flache Stelle oben federt. */
const maleFederwolke: Federmaler = (stift, { breite, hoehe }) => {
  const mitte = RAND + breite / 2;
  const tief = Math.min(hoehe, 96);
  for (const [quer, hoch, dick] of [
    [0.16, 0.62, 0.42],
    [0.84, 0.62, 0.42],
    [0.36, 0.66, 0.5],
    [0.64, 0.66, 0.5],
  ] as const) {
    const [x, y] = [RAND + breite * quer, RAND + tief * hoch];
    klebe(stift, oval([x, y], breite * 0.2, tief * dick), '#dcebfa', 3);
  }
  klebe(stift, block([RAND + 4, RAND], breite - 8, tief * 0.62, tief * 0.3), '#ffffff', 3);
  for (const seite of [-1, 1]) {
    strich(
      stift,
      ['#6b7a9a', 4],
      [mitte + seite * 26 - 9, RAND + tief * 0.36],
      [mitte + seite * 26, RAND + tief * 0.42],
      [mitte + seite * 26 + 9, RAND + tief * 0.36],
    );
    punkt(stift, [mitte + seite * 46, RAND + tief * 0.5], 7, 'rgb(245 150 170 / 55%)');
  }
  laechle(stift, mitte, RAND + tief * 0.44, 8);
};

/** Fliegenpilz: Der Hut gibt nach, der Stiel steht fest. */
const malePilz: Federmaler = (stift, { breite, hoehe }) => {
  const mitte = RAND + breite / 2;
  const hut = Math.min(70, hoehe * 0.62);
  klebe(
    stift,
    block([mitte - breite * 0.16, RAND + hut - 14], breite * 0.32, hoehe - hut + 14, 12),
    '#fff3dc',
    3,
  );
  strich(stift, ['#e6d3ae', 4], [mitte - 12, RAND + hut + 8], [mitte - 10, RAND + hoehe - 6]);
  klebe(stift, oval([mitte, RAND + hut - 6], breite * 0.42, 12), '#f0d9b4', 0);
  klebe(stift, kuppel(mitte, RAND + hut, breite / 2, hut), '#e4505a', 5);
  for (const [quer, hoch, dick] of [
    [-0.3, 0.6, 11],
    [-0.05, 0.28, 14],
    [0.24, 0.5, 12],
    [0.4, 0.82, 7],
    [-0.42, 0.88, 6],
  ] as const) {
    punkt(stift, [mitte + breite * quer, RAND + hut * hoch], dick, '#fffaf0');
  }
  auge(stift, mitte - 12, RAND + hut + 12, 6);
  auge(stift, mitte + 14, RAND + hut + 12, 6);
  laechle(stift, mitte + 2, RAND + hut + 20, 7);
};

/** Große Trommel; das Fell schwingt, wenn jemand darauf hüpft. */
const maleTrommel: Federmaler = (stift, { breite, hoehe }) => {
  const mitte = RAND + breite / 2;
  klebe(stift, block([RAND + 6, RAND + 10], breite - 12, hoehe - 12, 16), '#3d7fc4', 5);
  const zacken = 5;
  for (let i = 0; i < zacken; i += 1) {
    const [links, weite] = [RAND + 12 + (i * (breite - 24)) / zacken, (breite - 24) / zacken];
    const [oben, unten] = [RAND + 24, RAND + hoehe - 14];
    strich(stift, ['#ffe27a', 5], [links, oben], [links + weite / 2, unten], [links + weite, oben]);
  }
  klebe(stift, block([RAND, RAND + hoehe - 18], breite, 18, 8), '#f5b32c', 3);
  klebe(stift, block([RAND, RAND + 8], breite, 18, 8), '#f5b32c', 3);
  klebe(stift, oval([mitte, RAND + 10], breite / 2 - 5, 10), '#fffaf0', 2);
};

export const FEDERMALER = {
  wolke: maleFederwolke,
  pilz: malePilz,
  trommel: maleTrommel,
} as const;

/** Buntes Wippbrett mit Griffen; gedreht wird es um seine Mitte. */
export function maleWippbrett(stift: Stift, { breite, hoehe }: Groesse): void {
  klebe(stift, block([RAND, RAND], breite, hoehe, 10), '#f59b32', 5);
  for (let i = 0; i < 6; i += 1) {
    const x = RAND + 18 + (i * (breite - 36)) / 6;
    const farbe = i % 2 === 0 ? '#ffe27a' : '#e4505a';
    klebe(stift, block([x, RAND + 7], (breite - 36) / 6 - 6, hoehe - 14, 4), farbe, 0);
  }
}

/** Dreieckiger Bock unter der Wippe. */
export function maleWippbock(stift: Stift, { breite, hoehe }: Groesse): void {
  const mitte = RAND + breite / 2;
  klebe(
    stift,
    eck([mitte, RAND], [RAND + breite, RAND + hoehe], [RAND, RAND + hoehe]),
    '#3d94d6',
    5,
  );
  klebe(stift, oval([mitte, RAND + 14], 13, 13), '#fffaf0', 3);
  punkt(stift, [mitte, RAND + 14], 5, '#3a2f45');
}

/** Woraus ein Brett ist, das unter Gewicht einsinkt. */
export type Sinkart = 'stein' | 'blatt' | 'wolke';

const maleStein: Federmaler = (stift, { breite, hoehe }) => {
  klebe(
    stift,
    eck(
      [RAND, RAND],
      [RAND + breite, RAND],
      [RAND + breite * 0.94, RAND + hoehe * 0.6],
      [RAND + breite * 0.72, RAND + hoehe],
      [RAND + breite * 0.26, RAND + hoehe * 0.94],
      [RAND + breite * 0.05, RAND + hoehe * 0.55],
    ),
    '#6b5a66',
    5,
  );
  strich(stift, ['#a58f9b', 7], [RAND + 8, RAND + 5], [RAND + breite - 8, RAND + 5]);
  for (const x of [0.3, 0.56, 0.78]) {
    const links = RAND + breite * x;
    strich(
      stift,
      ['#ff9a3c', 4],
      [links, RAND + 16],
      [links - 8, RAND + hoehe * 0.5],
      [links + 5, RAND + hoehe * 0.72],
    );
  }
};

const maleSeerose: Federmaler = (stift, { breite, hoehe }) => {
  const mitte = RAND + breite / 2;
  strich(stift, ['#3f8a50', 8], [mitte, RAND + 16], [mitte - 6, RAND + hoehe]);
  klebe(stift, oval([mitte, RAND + 15], breite / 2, 15), '#57b95d', 4);
  klebe(stift, oval([mitte, RAND + 11], breite / 2 - 10, 9), '#8fd676', 0);
  for (const quer of [-0.34, -0.12, 0.12, 0.34]) {
    strich(stift, ['#57b95d', 3], [mitte, RAND + 17], [mitte + breite * quer, RAND + 6]);
  }
};

const maleSinkwolke: Federmaler = (stift, { breite, hoehe }) => {
  for (const [quer, dick] of [
    [0.14, 0.3],
    [0.34, 0.42],
    [0.6, 0.46],
    [0.84, 0.32],
  ] as const) {
    const ort = [RAND + breite * quer, RAND + hoehe * 0.5] as const;
    klebe(stift, oval(ort, breite * 0.17, hoehe * dick), '#d3c8ee', 2);
  }
  klebe(stift, block([RAND, RAND], breite, hoehe * 0.5, 16), '#f3eeff', 3);
};

export const SINKMALER: Readonly<Record<Sinkart, Federmaler>> = {
  stein: maleStein,
  blatt: maleSeerose,
  wolke: maleSinkwolke,
};

const TASTENFARBEN = [
  '#e4505a',
  '#f59b32',
  '#ffd043',
  '#7fce5e',
  '#3fb6a8',
  '#3d94d6',
  '#8a6fd0',
  '#e85fa8',
] as const;

/** Klaviertaste in der Farbe ihres Tons. */
export function maleKlangtaste(stift: Stift, { breite, hoehe }: Groesse, ton: number): void {
  const farbe = TASTENFARBEN[(ton - 1) % TASTENFARBEN.length] ?? TASTENFARBEN[0];
  klebe(stift, block([RAND + 2, RAND], breite - 4, hoehe, 10), '#fffaf0', 4);
  klebe(stift, block([RAND + 8, RAND + 6], breite - 16, 16, 7), farbe, 0);
  punkt(stift, [RAND + breite / 2, RAND + hoehe - 18], 9, farbe);
}

/** Note, die beim Anschlagen aufsteigt; gefärbt wird sie erst beim Zeichnen. */
export function maleNote(stift: Stift): void {
  klebe(stift, oval([24, 56], 15, 11, -0.3), '#ffffff', 2);
  strich(stift, ['#ffffff', 6], [37, 54], [37, 12], [54, 22]);
}
