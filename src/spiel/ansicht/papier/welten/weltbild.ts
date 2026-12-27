import type { Lebewesen } from '../../../kern/kulissenleben.ts';
import type { Grund } from '../abgrund.ts';
import type { Brettmaler } from '../bretter/masse.ts';
import type { Sinkart } from '../federteile.ts';
import type { Groesse } from '../pappteile.ts';
import type { Blattmasse, Stift } from '../zeichenblatt.ts';

export interface Ebene {
  readonly name: string;
  readonly oben: number;
  readonly hoehe: number;
  /** Anteil der Kamerabewegung: 0 steht still, 1 läuft mit der Spielebene. */
  readonly tempo: number;
  /** Nur die Spielebene ist scharf, alles davor und dahinter verschwimmt wie bei einem Modellfoto. */
  readonly unschaerfe?: number;
  readonly male: (stift: Stift, hoehe: number) => void;
}

/** Aufstellbares Bastelteil in der Kulisse, sein Fuß steht in der Mitte der Unterkante. */
interface Dekobild {
  readonly masse: Blattmasse;
  readonly male: (stift: Stift) => void;
  /** So weit wiegt es sich im Wind, im Bogenmaß. */
  readonly wiegt?: number;
}

/** Was durch die Luft fliegt: Farben, Größe und Richtung. */
export interface Wetter {
  readonly bild: 'schnipsel' | 'bausch';
  readonly farben: readonly number[];
  readonly groesse: number;
  /** Fallgeschwindigkeit; negativ steigt es auf. */
  readonly fall: number;
  readonly dichte: number;
}

/** Ein Reittier ohne Beine und ein einzelnes Bein; bei Fahrzeugen ist das Bein ein Rad. */
export interface Reittierbild {
  /** Gemalt auf `DINOBLATT`, der Rücken liegt 124 über der Unterkante. */
  readonly rumpf: (stift: Stift) => void;
  /** Gemalt auf `DINOBEIN`; ein Rad liegt mit seiner Mitte in der Mitte des Blatts. */
  readonly bein: (stift: Stift) => void;
  readonly rollt?: boolean;
}

/** Wie eine Welt aussieht. Alles andere am Level ist überall gleich. */
export interface Weltbild {
  /** Von hinten nach vorne; die letzte Ebene ist der Boden. */
  readonly ebenen: readonly Ebene[];
  readonly bueschel: (stift: Stift, groesse: Groesse, nummer: number) => void;
  /** Woraus feste, fahrende und bröselnde Bretter hier gebaut sind. */
  readonly brett: Brettmaler;
  readonly huegel: { readonly farbe: string; readonly weg: string };
  readonly klotz: (stift: Stift, groesse: Groesse) => void;
  readonly deko: Readonly<Record<string, Dekobild>>;
  readonly trampolin: 'tuch' | 'ball';
  /** Woran man sich festhält, wo die Karte einen Ballon vorsieht. */
  readonly ballon?: 'ballon' | 'saurier';
  /** Worauf man hier reitet; ohne Angabe ein Dino. */
  readonly reittier?: Reittierbild;
  /** Der Wagen auf den Schienen, gemalt auf `LORENBLATT`; ohne Angabe eine Lore. */
  readonly lore?: (stift: Stift) => void;
  /** Licht und Farbe im ganzen Bild: nur rund um die Figur hell oder erst nach und nach bunt. */
  readonly stimmung?: 'dunkel' | 'wirdBunt';
  /** Woraus Bretter sind, die unter Gewicht einsinken; ohne Angabe aus Stein. */
  readonly sinkt?: Sinkart;
  /** Was unten in den Lücken wogt; ohne Angabe ist es dort nur dunkel. */
  readonly grund?: Grund;
  /** Was hier piekst oder brennt; ohne Angabe sind es Reißzwecken. */
  readonly gefahr?: (stift: Stift, breite: number, hoehe: number) => void;
  /** Farbe der Luftsäule, die nach oben trägt. */
  readonly aufwind: number;
  readonly wetter: Wetter;
  readonly leben: readonly Lebewesen[];
}
