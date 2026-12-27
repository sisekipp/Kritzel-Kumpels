import type { Durchgang } from '../kern/durchgang.ts';
import type { Wettlauf } from '../kern/wettlauf.ts';
import type { Anhalter } from './anhalter.ts';
import type { Klangquelle } from './geraeusch.ts';
import type { Levelmelder } from './levelmeldung.ts';
import type { Levelwahl } from './levelwahl.ts';
import type { Qualitaet } from './qualitaetssteuerung.ts';

/** Was außerhalb der Szene auf Anfang und Ende eines Durchgangs reagiert. */
export interface Levelbeobachter {
  beginnt(durchgang: Durchgang): void;
  geschafft(): void;
  angekommen(durchgang: Durchgang): void;
}

/** Was ein Level zum Spielen braucht. */
export interface Levelumgebung {
  readonly wahl: Levelwahl;
  readonly neuerDurchgang: () => Durchgang;
  /** Wer um die Wette mitläuft; in den meisten Leveln niemand. */
  readonly neuerWettlauf: () => Wettlauf | undefined;
  readonly beobachter: Levelbeobachter;
  readonly melder: Levelmelder;
  readonly klang: Klangquelle;
  readonly anhalter: Anhalter;
  readonly qualitaet: Qualitaet;
}
