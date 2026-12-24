import karte1 from '../../../karten/level1.json';
import karte2 from '../../../karten/level2.json';
import karte3 from '../../../karten/level3.json';
import karte4 from '../../../karten/level4.json';
import karte5 from '../../../karten/level5.json';
import karte6 from '../../../karten/level6.json';
import { leseKarte } from '../kern/karte.ts';
import type { Level } from '../kern/level.ts';
import type { Leveleintrag } from '../kern/levelverzeichnis.ts';

const LEVEL = [karte1, karte2, karte3, karte4, karte5, karte6].map((karte) => leseKarte(karte));

export function liesLevel({ nummer, name }: Leveleintrag): Level {
  const level = LEVEL[nummer - 1];
  if (level === undefined) {
    throw new Error(`Für das Level „${name}“ fehlt die Karte`);
  }
  return level;
}

/** Welches Level gerade gespielt oder als Nächstes geladen wird. */
export class Levelwahl {
  #eintrag: Leveleintrag;

  constructor(eintrag: Leveleintrag) {
    this.#eintrag = eintrag;
  }

  get eintrag(): Leveleintrag {
    return this.#eintrag;
  }

  get level(): Level {
    return liesLevel(this.#eintrag);
  }

  waehle(eintrag: Leveleintrag): void {
    this.#eintrag = eintrag;
  }
}
