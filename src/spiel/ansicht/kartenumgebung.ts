import type { Eingabe } from '../kern/eingabe.ts';
import type { Fortschritt } from '../netz/fortschritt.ts';
import type { Anhalter } from './anhalter.ts';
import type { Klangquelle } from './geraeusch.ts';
import type { Levelwahl } from './levelwahl.ts';
import type { Qualitaet } from './qualitaetssteuerung.ts';
import type { Steuerung } from './steuerung.ts';

/** Was außerhalb der Szene auf die Karte reagiert: Menüs und Hinweise. */
export interface Kartenbeobachter {
  karteBeginnt(): void;
  versperrt(grund: string): void;
  oeffneAlbum(): void;
}

/** Was die Karte zum Spielen braucht. */
export interface Kartenumgebung {
  readonly beobachter: Kartenbeobachter;
  readonly klang: Klangquelle;
  readonly anhalter: Anhalter;
  readonly qualitaet: Qualitaet;
  readonly steuerung: Steuerung;
  readonly tasten: { naechste(): Eingabe };
  readonly fortschritt: Fortschritt;
  readonly wahl: Levelwahl;
}
