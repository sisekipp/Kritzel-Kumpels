import karte1 from '../../../karten/level1.json';
import karte2 from '../../../karten/level2.json';
import karte3 from '../../../karten/level3.json';
import karte4 from '../../../karten/level4.json';
import karte5 from '../../../karten/level5.json';
import karte6 from '../../../karten/level6.json';
import karte7 from '../../../karten/level7.json';
import karte8 from '../../../karten/level8.json';
import karte9 from '../../../karten/level9.json';
import karte10 from '../../../karten/level10.json';
import karte11 from '../../../karten/level11.json';
import karte12 from '../../../karten/level12.json';
import karte13 from '../../../karten/level13.json';
import karte14 from '../../../karten/level14.json';
import karte15 from '../../../karten/level15.json';
import karte16 from '../../../karten/level16.json';
import karte17 from '../../../karten/level17.json';
import karte18 from '../../../karten/level18.json';
import karte19 from '../../../karten/level19.json';
import karte20 from '../../../karten/level20.json';
import { leseKarte } from '../kern/karte.ts';
import type { Level } from '../kern/level.ts';
import type { Leveleintrag } from '../kern/levelverzeichnis.ts';

const LEVEL = [
  karte1,
  karte2,
  karte3,
  karte4,
  karte5,
  karte6,
  karte7,
  karte8,
  karte9,
  karte10,
  karte11,
  karte12,
  karte13,
  karte14,
  karte15,
  karte16,
  karte17,
  karte18,
  karte19,
  karte20,
].map((karte) => leseKarte(karte));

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
