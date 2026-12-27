import { block, eck, klebe, oval, punkt, strich } from '../formen.ts';
import { messe, reihe } from './masse.ts';
import type { Brettmaler } from './masse.ts';

/** Klaviertasten. */
export const klaviertasten: Brettmaler = (stift, groesse) => {
  const m = messe(groesse);
  klebe(stift, block([m.links - 3, m.oben], m.breite + 6, m.hoehe, 3), '#fffdf5', 4);
  reihe(m, 24, (x, i) => {
    strich(stift, ['#8d8798', 2], [x + 12, m.oben + 3], [x + 12, m.unten - 2]);
    if (i % 7 !== 2 && i % 7 !== 6) {
      klebe(stift, block([x + 6, m.oben + 1], 12, m.hoehe * 0.58, 2), '#3a3448', 1);
    }
  });
};

/** Weiches Kissen mit Knöpfen und Quasten. */
export const kissen: Brettmaler = (stift, groesse) => {
  const m = messe(groesse);
  for (const x of [m.links - 3, m.rechts + 3]) {
    klebe(stift, oval([x, m.unten - 4], 5, 10), '#ffd76a', 1);
  }
  klebe(stift, block([m.links - 2, m.oben], m.breite + 4, m.hoehe, 13), '#c9a5f2', 4);
  reihe(m, 48, (x) => {
    strich(
      stift,
      ['rgb(110 70 160 / 35%)', 3],
      [x - 10, m.mitte - 5],
      [x, m.mitte],
      [x + 10, m.mitte - 5],
    );
    punkt(stift, [x, m.mitte], 4, '#ffb3d1');
  });
};

/** Lineal mit Strichen. */
export const lineal: Brettmaler = (stift, groesse) => {
  const m = messe(groesse);
  klebe(stift, block([m.links, m.oben], m.breite, m.hoehe - 2, 3), '#ffd75e', 4);
  reihe(m, 10, (x, i) => {
    const lang = i % 5 === 0 ? 15 : 8;
    strich(stift, [i % 5 === 0 ? '#c23f4a' : '#7c5a2a', 2], [x, m.oben + 2], [x, m.oben + lang]);
  });
};

/** Dickes Buch, das flach liegt. */
export const buch: Brettmaler = (stift, groesse) => {
  const m = messe(groesse);
  klebe(stift, block([m.links + 6, m.oben + 5], m.breite - 6, m.hoehe - 9, 1), '#fff8e2', 1);
  for (const y of [m.mitte - 4, m.mitte, m.mitte + 4]) {
    strich(stift, ['#d9cba6', 1.5], [m.links + 14, y], [m.rechts - 3, y]);
  }
  klebe(stift, block([m.links, m.oben], m.breite + 4, 7, 3), '#7c5bd0', 2);
  klebe(stift, block([m.links, m.unten - 6], m.breite + 4, 7, 3), '#7c5bd0', 2);
  klebe(stift, block([m.links - 4, m.oben], 13, m.hoehe + 1, 6), '#6847ba', 2);
};

/** Riesiger Buntstift mit Spitze. */
export const buntstift: Brettmaler = (stift, groesse) => {
  const m = messe(groesse);
  const hals = m.rechts - 32;
  klebe(stift, eck([hals, m.oben], [m.rechts + 9, m.mitte], [hals, m.unten - 2]), '#f2cf9a', 3);
  klebe(
    stift,
    eck([m.rechts - 5, m.mitte - 6], [m.rechts + 9, m.mitte], [m.rechts - 5, m.mitte + 6]),
    '#f2404c',
    0,
  );
  klebe(stift, block([m.links, m.oben], m.breite - 32, m.hoehe - 2, 2), '#f2404c', 4);
  strich(stift, ['rgb(255 255 255 / 45%)', 4], [m.links + 24, m.oben + 8], [hals - 6, m.oben + 8]);
  strich(stift, ['rgb(90 10 30 / 30%)', 3], [m.links + 24, m.unten - 10], [hals - 6, m.unten - 10]);
  klebe(stift, block([m.links - 5, m.oben], 22, m.hoehe - 2, 6), '#ffb0c4', 2);
};

/** Fliegender Teppich mit Fransen. */
export const teppich: Brettmaler = (stift, groesse) => {
  const m = messe(groesse);
  reihe(m, 9, (x) => strich(stift, ['#ffd76a', 3], [x, m.unten - 10], [x, m.unten + 4]));
  klebe(stift, block([m.links - 5, m.oben], m.breite + 10, m.hoehe - 8, 4), '#b8325a', 4);
  reihe(m, 34, (x, i) =>
    klebe(
      stift,
      eck([x - 11, m.oben + 11], [x, m.oben + 4], [x + 11, m.oben + 11], [x, m.oben + 18]),
      i % 2 === 0 ? '#ffd76a' : '#4fc0b8',
      0,
    ),
  );
};

/** Strohballen mit Bändern. */
export const strohballen: Brettmaler = (stift, groesse) => {
  const m = messe(groesse);
  reihe(m, 13, (x, i) =>
    strich(stift, ['#e0b040', 3], [x, m.unten - 6], [x + (i % 2 === 0 ? 7 : -7), m.unten + 5]),
  );
  klebe(stift, block([m.links, m.oben], m.breite, m.hoehe - 2, 7), '#f2ca5c', 4);
  reihe(m, 17, (x, i) =>
    strich(
      stift,
      ['#c99632', 2],
      [x - 7, m.oben + 7 + (i % 3) * 5],
      [x + 8, m.oben + 10 + (i % 2) * 6],
    ),
  );
  reihe(m, 82, (x) => strich(stift, ['#c8463e', 4], [x, m.oben + 1], [x, m.unten - 3]));
};

/** Bauschige kleine Wolke. */
export const woelkchen: Brettmaler = (stift, groesse) => {
  const m = messe(groesse);
  reihe(m, 34, (x, i) =>
    punkt(stift, [x + 3, m.mitte + 6], 15 + (i % 2) * 3, 'rgb(120 130 165 / 45%)'),
  );
  reihe(m, 34, (x, i) => punkt(stift, [x, m.mitte + 2], 15 + (i % 2) * 3, '#fffdf8'));
  klebe(stift, block([m.links - 2, m.oben], m.breite + 4, 15, 7), '#ffd9e6', 0);
};
