import { block, eck, klebe, oval, punkt, strich } from '../formen.ts';
import { messe, reihe } from './masse.ts';
import type { Brettmaler } from './masse.ts';

const METALLSCHATTEN = 'rgb(30 40 70 / 40%)';

/** Mauerstück mit Zinnen nach unten. */
export const mauerAus =
  (stein: string, kante: string): Brettmaler =>
  (stift, groesse) => {
    const m = messe(groesse);
    reihe(m, 42, (x) => klebe(stift, block([x - 11, m.unten - 11], 22, 17, 2), stein, 2));
    klebe(stift, block([m.links, m.oben], m.breite, m.hoehe - 7, 2), stein, 4);
    klebe(stift, block([m.links - 4, m.oben], m.breite + 8, 8, 2), kante, 2);
    reihe(m, 42, (x) => strich(stift, [METALLSCHATTEN, 2], [x, m.oben + 10], [x, m.unten - 10]));
  };

/** Metallplatte mit Nieten und Lämpchen. */
export const metallAus =
  (blech: string, licht: string): Brettmaler =>
  (stift, groesse) => {
    const m = messe(groesse);
    klebe(
      stift,
      eck(
        [m.links + 14, m.mitte],
        [m.rechts - 14, m.mitte],
        [m.rechts - 34, m.unten + 5],
        [m.links + 34, m.unten + 5],
      ),
      '#56617f',
      2,
    );
    klebe(stift, block([m.links, m.oben], m.breite, m.hoehe - 9, 9), blech, 4);
    reihe(m, 46, (x) => {
      punkt(stift, [x, m.oben + 11], 6, METALLSCHATTEN);
      punkt(stift, [x, m.oben + 11], 4.5, licht);
    });
  };

/** Stahlträger im Doppel-T mit Kreuzstreben. */
export const stahltraeger: Brettmaler = (stift, groesse) => {
  const m = messe(groesse);
  reihe(m, 36, (x) => {
    strich(stift, ['#c97a14', 5], [x - 15, m.oben + 5], [x + 15, m.unten - 3]);
    strich(stift, ['#e8951f', 5], [x + 15, m.oben + 5], [x - 15, m.unten - 3]);
  });
  klebe(stift, block([m.links - 3, m.oben], m.breite + 6, 9, 2), '#ffb52e', 3);
  klebe(stift, block([m.links - 3, m.unten - 7], m.breite + 6, 8, 2), '#ffb52e', 3);
};

/** Liegende Feuerwehrleiter. */
export const leiter: Brettmaler = (stift, groesse) => {
  const m = messe(groesse);
  reihe(m, 26, (x) => klebe(stift, block([x - 3, m.oben + 5], 6, m.hoehe - 8, 2), '#cfd6e2', 1));
  klebe(stift, block([m.links - 4, m.oben], m.breite + 8, 9, 4), '#e2474b', 3);
  klebe(stift, block([m.links - 4, m.unten - 7], m.breite + 8, 8, 4), '#e2474b', 3);
};

/** Dickes Rohr mit Muffen. */
export const rohr: Brettmaler = (stift, groesse) => {
  const m = messe(groesse);
  klebe(stift, block([m.links, m.oben + 2], m.breite, m.hoehe - 4, 11), '#6fa88a', 4);
  strich(
    stift,
    ['rgb(255 255 255 / 55%)', 4],
    [m.links + 16, m.oben + 9],
    [m.rechts - 16, m.oben + 9],
  );
  for (const x of [m.links - 3, m.links + m.breite / 2 - 9, m.rechts - 15]) {
    klebe(stift, block([x, m.oben], 18, m.hoehe, 4), '#4c8069', 3);
  }
  klebe(stift, oval([m.links + m.breite * 0.3, m.unten + 3], 5, 8), '#a6e05a', 1);
};

/** Förderband mit Rollen. */
export const foerderband: Brettmaler = (stift, groesse) => {
  const m = messe(groesse);
  klebe(stift, block([m.links - 3, m.oben], m.breite + 6, m.hoehe, m.hoehe / 2), '#46506e', 4);
  reihe(m, 34, (x) => {
    klebe(stift, oval([x, m.mitte], 8, 8), '#f5b942', 1);
    punkt(stift, [x, m.mitte], 2.5, '#6b4b1e');
  });
};

/** Messingschiene, unter der sich Zahnräder drängen. */
export const zahnschiene: Brettmaler = (stift, groesse) => {
  const m = messe(groesse);
  reihe(m, 48, (x, i) => {
    const farbe = i % 2 === 0 ? '#d99a3e' : '#3fa8a0';
    for (let k = 0; k < 8; k += 1) {
      const winkel = (k * Math.PI) / 4 + (i % 2) * 0.4;
      punkt(stift, [x + Math.cos(winkel) * 15, m.mitte + 4 + Math.sin(winkel) * 13], 4, farbe);
    }
    klebe(stift, oval([x, m.mitte + 4], 14, 12), farbe, 2);
    punkt(stift, [x, m.mitte + 5], 4, '#5a3d22');
  });
  klebe(stift, block([m.links - 3, m.oben], m.breite + 6, 10, 3), '#f0c566', 3);
};

/** Zusammengebundene Bohlen. */
export const bohlenAus =
  (holz: string, seil: string): Brettmaler =>
  (stift, groesse) => {
    const m = messe(groesse);
    reihe(m, 31, (x, i) =>
      klebe(stift, block([x - 14, m.oben + (i % 2)], 28, m.hoehe - 5 + (i % 3) * 3, 2), holz, 3),
    );
    strich(stift, [seil, 5], [m.links + 3, m.mitte], [m.rechts - 3, m.mitte]);
    reihe(m, 31, (x) => punkt(stift, [x, m.mitte], 3.5, seil));
  };

/** Markise mit bunten Bögen. */
export const markiseAus =
  (eine: string, andere: string): Brettmaler =>
  (stift, groesse) => {
    const m = messe(groesse);
    const anzahl = Math.max(3, Math.round(m.breite / 32));
    const weit = m.breite / anzahl;
    for (let i = 0; i < anzahl; i += 1) {
      const farbe = i % 2 === 0 ? eine : andere;
      const x = m.links + i * weit;
      klebe(stift, oval([x + weit / 2, m.unten - 6], weit / 2, 11), farbe, 2);
      klebe(stift, block([x, m.oben + 5], weit, m.hoehe - 11, 1), farbe, 0);
    }
    klebe(stift, block([m.links - 5, m.oben], m.breite + 10, 9, 4), '#a8703f', 3);
  };
