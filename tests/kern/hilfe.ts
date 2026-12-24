import type { Figurkennung } from '../../src/protokoll/figuren.ts';
import { KEINE_BAUTEILE } from '../../src/spiel/kern/bauteile/teile.ts';
import type { Bauteile } from '../../src/spiel/kern/bauteile/teile.ts';
import { RUHE } from '../../src/spiel/kern/eingabe.ts';
import type { Eingabe } from '../../src/spiel/kern/eingabe.ts';
import { bewege } from '../../src/spiel/kern/koerper.ts';
import { stelleAuf } from '../../src/spiel/kern/koerperzustand.ts';
import type { Koerper } from '../../src/spiel/kern/koerperzustand.ts';
import { beginneLevel, begehbareWelt, wendeAn } from '../../src/spiel/kern/level.ts';
import type { Level } from '../../src/spiel/kern/level.ts';
import { setzeEin, spieleSchritt } from '../../src/spiel/kern/spielfigur.ts';
import type { Spielfigur } from '../../src/spiel/kern/spielfigur.ts';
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
  hindernisse: [],
  team: [],
  kumpelstellen: [],
  gefahren: [],
  stifte: [],
  verstecke: [],
  ruecksetzpunkte: [],
  deko: [],
  spielzeug: [],
  teile: KEINE_BAUTEILE,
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

/** Ein Level nur aus Boden und den genannten Bauteilen. */
export const mitTeilen = (teile: Partial<Bauteile>, rest: Partial<Level> = {}): Level => ({
  ...LEVEL,
  ...rest,
  teile: { ...KEINE_BAUTEILE, ...teile },
});

/** Spielt mit der Startfigur und gibt nach jedem Schritt Auftritt, Figur und Zustand zurück. */
export function fuehreVor(
  level: Level,
  eingaben: readonly Partial<Eingabe>[],
  beginn: Spielfigur = setzeEin(steht('original1')),
) {
  let [figur, zustand] = [beginn, beginneLevel()];
  return eingaben.map((eingabe, i) => {
    const umfeld = { level, zustand, welt: begehbareWelt(level, zustand), uhr: i + 1 };
    const folge = spieleSchritt(figur, taste(eingabe), umfeld);
    ({ figur } = folge);
    zustand = folge.ereignisse.reduce(wendeAn, zustand);
    return { figur, zustand, ereignisse: folge.ereignisse, ...figur.koerper };
  });
}
