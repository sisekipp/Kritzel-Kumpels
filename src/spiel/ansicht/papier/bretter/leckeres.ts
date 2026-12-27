import { block, eck, klebe, oval, punkt, strich } from '../formen.ts';
import { legePappe } from '../papier.ts';
import { erzeugeZufall } from '../../../kern/zufall.ts';
import { messe, reihe } from './masse.ts';
import type { Brettmaler } from './masse.ts';

const BUNT = ['#ef6f7b', '#ffd043', '#4fb3d9', '#7ecb6a', '#b48ae0'] as const;
const bunt = (i: number) => BUNT[i % BUNT.length] ?? '#fff';

/** Keks mit Zuckerguss und Streuseln. */
export const keks: Brettmaler = (stift, groesse) => {
  const m = messe(groesse);
  klebe(stift, block([m.links, m.oben + 6], m.breite, m.hoehe - 6, 10), '#d99a56', 4);
  reihe(m, 26, (x, i) => klebe(stift, oval([x, m.oben + 13], 13, 6 + (i % 3) * 3), '#ffb0d0', 0));
  klebe(stift, block([m.links - 3, m.oben], m.breite + 6, 13, 6), '#ffb0d0', 1);
  reihe(m, 22, (x, i) =>
    strich(stift, [bunt(i), 4], [x - 3, m.oben + 6 + (i % 2) * 5], [x + 4, m.oben + 8 - (i % 2)]),
  );
};

/** Nudelholz mit Griffen. */
export const nudelholz: Brettmaler = (stift, groesse) => {
  const m = messe(groesse);
  for (const x of [m.links - 9, m.rechts - 17]) {
    klebe(stift, block([x, m.mitte - 6], 26, 13, 6), '#e2604f', 2);
  }
  klebe(stift, block([m.links + 13, m.oben], m.breite - 26, m.hoehe, 9), '#ecc083', 4);
  strich(
    stift,
    ['rgb(255 255 255 / 60%)', 4],
    [m.links + 26, m.oben + 7],
    [m.rechts - 26, m.oben + 7],
  );
  strich(stift, ['#cf9a58', 3], [m.links + 30, m.unten - 7], [m.rechts - 44, m.unten - 7]);
};

/** Geschenk mit Schleife und Schnee darauf. */
export const geschenk: Brettmaler = (stift, groesse) => {
  const m = messe(groesse);
  klebe(stift, block([m.links, m.oben + 3], m.breite, m.hoehe - 3, 3), '#d63a48', 4);
  reihe(m, 74, (x) => klebe(stift, block([x - 6, m.oben + 3], 12, m.hoehe - 3, 0), '#ffd76a', 0));
  strich(stift, ['#ffd76a', 6], [m.links + 2, m.mitte + 4], [m.rechts - 2, m.mitte + 4]);
  reihe(m, 28, (x, i) => klebe(stift, oval([x, m.oben + 5], 15, 5 + (i % 2) * 3), '#ffffff', 0));
};

/** Eisscholle mit Zapfen. */
export const eisscholle: Brettmaler = (stift, groesse) => {
  const m = messe(groesse);
  reihe(m, 25, (x, i) =>
    klebe(
      stift,
      eck([x - 9, m.mitte], [x + 9, m.mitte], [x, m.unten + 2 + (i % 3) * 4]),
      '#bfe8fa',
      1,
    ),
  );
  klebe(stift, block([m.links, m.oben + 2], m.breite, m.hoehe - 12, 5), '#a5dcf5', 3);
  reihe(m, 32, (x, i) => klebe(stift, oval([x, m.oben + 5], 17, 5 + (i % 2) * 2), '#ffffff', 0));
};

/** Surfbrett mit Streifen und Finne. */
export const surfbrett: Brettmaler = (stift, groesse) => {
  const m = messe(groesse);
  klebe(
    stift,
    eck([m.rechts - 60, m.mitte], [m.rechts - 32, m.mitte], [m.rechts - 30, m.unten + 10]),
    '#ef6f7b',
    2,
  );
  const pfad = new Path2D();
  pfad.moveTo(m.links - 9, m.oben + 1);
  pfad.lineTo(m.rechts + 9, m.oben + 1);
  pfad.bezierCurveTo(
    m.rechts - 12,
    m.unten + 1,
    m.links + 30,
    m.unten + 3,
    m.links - 9,
    m.oben + 1,
  );
  const rahmen = { x: m.links - 9, y: m.oben, breite: m.breite + 18, hoehe: m.hoehe };
  legePappe(stift, { pfad, rahmen, farbe: '#fff6df', dicke: 4, zufall: erzeugeZufall(m.breite) });
  strich(stift, ['#4fc0c9', 6], [m.links + 18, m.oben + 8], [m.rechts - 18, m.oben + 8]);
  strich(stift, ['#ff9a5c', 4], [m.links + 38, m.oben + 15], [m.rechts - 38, m.oben + 15]);
};

/** Balken mit bunten Glühbirnen. */
export const lichterkette: Brettmaler = (stift, groesse) => {
  const m = messe(groesse);
  klebe(stift, block([m.links - 3, m.oben], m.breite + 6, m.hoehe - 10, 4), '#c8364a', 4);
  reihe(m, 26, (x, i) => {
    punkt(stift, [x, m.unten - 5], 9, 'rgb(255 240 170 / 45%)');
    klebe(stift, oval([x, m.unten - 5], 6, 7), bunt(i + 1), 1);
  });
  strich(stift, ['#ffe08a', 3], [m.links + 5, m.oben + 9], [m.rechts - 5, m.oben + 9]);
};

/** Dünner Balken, an dem Wimpel hängen. */
export const wimpel: Brettmaler = (stift, groesse) => {
  const m = messe(groesse);
  reihe(m, 28, (x, i) =>
    klebe(stift, eck([x - 13, m.oben + 7], [x + 13, m.oben + 7], [x, m.unten + 6]), bunt(i), 1),
  );
  klebe(stift, block([m.links - 4, m.oben], m.breite + 8, 11, 5), '#fff3d6', 3);
};
