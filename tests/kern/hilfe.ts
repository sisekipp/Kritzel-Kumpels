import type { Figurkennung } from '../../src/protokoll/figuren.ts';
import { RUHE } from '../../src/spiel/kern/eingabe.ts';
import type { Eingabe } from '../../src/spiel/kern/eingabe.ts';
import { bewege, stelleAuf } from '../../src/spiel/kern/koerper.ts';
import type { Koerper } from '../../src/spiel/kern/koerper.ts';
import type { Level } from '../../src/spiel/kern/level.ts';
import type { Kasten, Welt } from '../../src/spiel/kern/welt.ts';

const BODEN: Kasten = { links: 0, rechts: 4000, unten: -150, oben: 0 };

/** Ebene Welt mit durchgehendem Boden, ergänzt um Hindernisse. */
export function welt(teile: Partial<Welt> = {}, ...hindernisse: Kasten[]): Welt {
  return { breite: 4000, decke: 872, linien: [], kaesten: [BODEN, ...hindernisse], ...teile };
}

export const LEVEL: Level = {
  welt: welt(),
  boden: [BODEN],
  kisten: [],
  muell: [],
  gefahren: [],
  stifte: [],
  verstecke: [],
  ruecksetzpunkte: [],
  deko: [],
  start: { x: 500, y: 0 },
  ziel: { x: 3900, y: 0 },
};

export const taste = (teil: Partial<Eingabe>): Eingabe => ({ ...RUHE, ...teil });

export const steht = (kennung: Figurkennung, x = 500, y = 0): Koerper =>
  stelleAuf(kennung, { x, y });

/** Alle Zwischenstände, der erste ist der Anfang. */
export function spiele(
  anfang: Koerper,
  eingaben: readonly Partial<Eingabe>[],
  ort: Welt = welt(),
): [Koerper, ...Koerper[]] {
  const verlauf: [Koerper, ...Koerper[]] = [anfang];
  let koerper = anfang;
  for (const eingabe of eingaben) {
    koerper = bewege(koerper, taste(eingabe), ort);
    verlauf.push(koerper);
  }
  return verlauf;
}

export const mal = (anzahl: number, eingabe: Partial<Eingabe> = {}): Partial<Eingabe>[] =>
  Array.from({ length: anzahl }, () => eingabe);

export const letzter = (verlauf: readonly [Koerper, ...Koerper[]]): Koerper =>
  verlauf.at(-1) ?? verlauf[0];

export const gipfel = (verlauf: readonly Koerper[]): number =>
  Math.max(...verlauf.map(({ y }) => y));
