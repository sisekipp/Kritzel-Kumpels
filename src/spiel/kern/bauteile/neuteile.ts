import type { Hoehenlinie, Kasten, Punkt } from '../welt.ts';
import type { Fahrt } from './teile.ts';

/**
 * Nimmt eine Figur einmal mit und lässt sie am Ende des Wegs wieder frei: Seifenblase und
 * Pusteblume warten in der Luft, in ein Rohr läuft man hinein und wird am anderen Ende ausgespuckt.
 */
export interface Reise extends Fahrt {
  readonly id: string;
  readonly art: 'blase' | 'pusteblume' | 'rohr';
}

/** Brett auf einem Bock; es neigt sich zu der Seite, auf der jemand steht. */
export interface Wippe {
  readonly id: string;
  readonly drehpunkt: Punkt;
  readonly breite: number;
}

/** Gibt unter dem Gewicht nach und steigt wieder auf, sobald es frei ist. */
export interface Sinkbrett {
  readonly id: string;
  readonly links: number;
  readonly rechts: number;
  readonly oben: number;
  /** So weit sinkt es höchstens. */
  readonly tiefe: number;
}

/** Seitenwind oder Strömung im Wasser; `tempo` ist nach rechts positiv. */
export interface Stroemung {
  readonly flaeche: Kasten;
  readonly tempo: number;
}

/** Taste eines Riesenklaviers, die beim Betreten erklingt. */
export interface Klangtaste {
  readonly id: string;
  readonly links: number;
  readonly rechts: number;
  readonly oben: number;
  /** Stufe der Tonleiter ab 1. */
  readonly ton: number;
}

/** Schienen einer Lore, gemessen in Höhen über dem Boden. */
export type Gleis = Hoehenlinie;
