import { block, eck, klebe, kuppel, oval, punkt, strich } from '../formen.ts';
import { messe, reihe } from './masse.ts';
import type { Brettmaler } from './masse.ts';

/** Ast mit Rinde, Schnittflächen und ein paar Blättern. */
export const astAus =
  (rinde: string, blatt: string): Brettmaler =>
  (stift, groesse) => {
    const m = messe(groesse);
    reihe(m, 90, (x, i) => {
      klebe(stift, oval([x + 12, m.unten + 1], 17, 8, i % 2 === 0 ? 0.5 : -0.5), blatt, 2);
    });
    klebe(stift, block([m.links, m.oben], m.breite, m.hoehe - 3, 12), rinde, 4);
    reihe(m, 58, (x, i) =>
      strich(
        stift,
        ['rgb(50 30 20 / 35%)', 3],
        [x - 18, m.mitte + (i % 3) * 4 - 5],
        [x + 16, m.mitte + (i % 2) * 5 - 3],
      ),
    );
    klebe(stift, oval([m.links + 9, m.mitte - 1], 8, m.hoehe / 2 - 3), '#efd3a0', 1);
    klebe(stift, oval([m.links + 9, m.mitte - 1], 4, m.hoehe / 5), '#cfa468', 0);
  };

/** Großes Blatt mit Mittelrippe. */
export const blatt: Brettmaler = (stift, groesse) => {
  const m = messe(groesse);
  const pfad = new Path2D();
  pfad.moveTo(m.links - 8, m.mitte);
  pfad.bezierCurveTo(m.links + 30, m.oben - 3, m.rechts - 60, m.oben - 3, m.rechts + 8, m.oben + 5);
  pfad.bezierCurveTo(m.rechts - 40, m.unten + 8, m.links + 50, m.unten + 8, m.links - 8, m.mitte);
  const rahmen = { x: m.links - 8, y: m.oben, breite: m.breite + 16, hoehe: m.hoehe + 6 };
  klebe(stift, { pfad, rahmen }, '#6cc152', 4);
  strich(stift, ['#dff5b0', 3], [m.links, m.mitte], [m.rechts, m.oben + 7]);
  reihe(m, 34, (x) =>
    strich(stift, ['rgb(223 245 176 / 75%)', 2], [x, m.mitte - 3], [x + 13, m.unten - 1]),
  );
};

/** Riesenknochen mit dicken Enden. */
export const knochen: Brettmaler = (stift, groesse) => {
  const m = messe(groesse);
  for (const x of [m.links + 7, m.rechts - 7]) {
    klebe(stift, oval([x, m.oben + 9], 12, 10), '#fbf1da', 3);
    klebe(stift, oval([x, m.unten - 2], 12, 11), '#fbf1da', 3);
  }
  klebe(stift, block([m.links + 6, m.oben], m.breite - 12, m.hoehe - 6, 6), '#fbf1da', 3);
  reihe(m, 85, (x) =>
    strich(stift, ['#d9c7a0', 3], [x, m.mitte - 6], [x + 9, m.mitte], [x, m.mitte + 5]),
  );
};

/** Koralle mit Muscheln an der Unterseite. */
export const muschelbankAus =
  (koralle: string, muschel: string): Brettmaler =>
  (stift, groesse) => {
    const m = messe(groesse);
    reihe(m, 44, (x, i) => {
      klebe(stift, oval([x, m.unten - 3], 21, 13), i % 2 === 0 ? muschel : '#fff3e0', 2);
      for (const dx of [-9, 0, 9]) {
        strich(stift, ['rgb(120 70 90 / 35%)', 2], [x, m.unten - 8], [x + dx, m.unten + 8]);
      }
    });
    klebe(stift, block([m.links - 3, m.oben], m.breite + 6, 15, 7), koralle, 3);
    reihe(m, 30, (x, i) =>
      punkt(stift, [x, m.oben + 7 + (i % 2) * 3], 2.5, 'rgb(255 255 255 / 75%)'),
    );
  };

/** Gestein mit glühenden Rissen. */
export const glutstein: Brettmaler = (stift, groesse) => {
  const m = messe(groesse);
  const zacken = Array.from({ length: 9 }, (_, i): [number, number] => [
    m.rechts - (i / 8) * m.breite,
    m.unten + (i % 2 === 0 ? -8 : 8),
  ]);
  klebe(stift, eck([m.links, m.oben], [m.rechts, m.oben], ...zacken), '#5b4650', 4);
  reihe(m, 60, (x, i) =>
    strich(
      stift,
      [i % 2 === 0 ? '#ff9b3d' : '#ffd35a', 4],
      [x - 15, m.oben + 5],
      [x - 3, m.mitte],
      [x + 11, m.mitte - 3],
      [x + 18, m.unten - 7],
    ),
  );
};

/** Leuchtende Kristalle, die nach unten wachsen. */
export const kristalle: Brettmaler = (stift, groesse) => {
  const m = messe(groesse);
  const farben = ['#5cf0d0', '#8fb8ff', '#d79bff'];
  reihe(m, 32, (x, i) =>
    klebe(
      stift,
      eck([x - 14, m.oben + 9], [x + 14, m.oben + 9], [x + 3, m.unten + 9 - (i % 3) * 5]),
      farben[i % 3] ?? '#fff',
      2,
    ),
  );
  klebe(stift, block([m.links - 2, m.oben], m.breite + 4, 14, 4), '#3f4a78', 3);
  reihe(m, 45, (x) => punkt(stift, [x, m.oben + 7], 2.5, '#d9fff4'));
};

/** Honigwabe, aus der es tropft. */
export const wabe: Brettmaler = (stift, groesse) => {
  const m = messe(groesse);
  reihe(m, 70, (x, i) => klebe(stift, oval([x, m.unten - 2], 7, 9 + (i % 2) * 4), '#ffb52e', 1));
  klebe(stift, block([m.links, m.oben], m.breite, m.hoehe - 5, 5), '#ffd257', 4);
  reihe(m, 27, (x, i) => {
    const y = m.oben + (i % 2 === 0 ? 9 : 16);
    const ecken = Array.from({ length: 6 }, (_, k): [number, number] => [
      x + Math.cos((k * Math.PI) / 3) * 9,
      y + Math.sin((k * Math.PI) / 3) * 7,
    ]);
    klebe(stift, eck(...ecken), i % 3 === 0 ? '#e88a1c' : '#f5a72c', 0);
  });
};

/** Lange Reihe Pilzhüte. */
export const pilzreihe: Brettmaler = (stift, groesse) => {
  const m = messe(groesse);
  reihe(m, 62, (x, i) => {
    klebe(stift, block([x - 8, m.oben + 14], 16, m.hoehe - 10, 5), '#fff1da', 2);
    klebe(stift, kuppel(x, m.oben + 20, 32, 20), i % 2 === 0 ? '#8d6be0' : '#4fbfa8', 3);
    punkt(stift, [x - 10, m.oben + 12], 3.5, '#fffdf0');
    punkt(stift, [x + 9, m.oben + 9], 4.5, '#fffdf0');
  });
};
