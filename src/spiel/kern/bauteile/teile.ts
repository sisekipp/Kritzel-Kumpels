import type { Hoehenlinie, Kasten, Punkt } from '../welt.ts';

/** Fährt gleichmäßig zwischen zwei Orten hin und her und nimmt mit, wer darauf steht. */
export interface Fahrbrett {
  readonly id: string;
  /** Anfang der Oberkante; `weg` führt von hier zum Umkehrpunkt. */
  readonly ort: Punkt;
  readonly breite: number;
  readonly weg: Punkt;
  /** Zeitschritte für einmal hin und zurück. */
  readonly dauer: number;
}

/** Fällt kurz nach dem Betreten herunter und kommt nach einer Weile wieder. */
export interface Broeselbrett {
  readonly id: string;
  readonly links: number;
  readonly rechts: number;
  readonly oben: number;
}

export interface Tier {
  readonly id: string;
  /** Welches Tier zu sehen ist; für die Regeln sind alle gleich. */
  readonly art: string;
  readonly ort: Punkt;
  readonly weg: Punkt;
  readonly dauer: number;
}

/** Federt jeden hoch, der darauf tritt oder fällt. */
interface Trampolin {
  readonly id: string;
  readonly flaeche: Kasten;
}

/** Schießt jeden, der hineinläuft, in hohem Bogen davon. */
interface Kanone extends Punkt {
  readonly id: string;
  readonly tempo: number;
  readonly hoehe: number;
}

export interface Belag {
  readonly art: 'eis' | 'links' | 'rechts';
  readonly flaeche: Kasten;
}

/** Kiste mit Fragezeichen: Ein Stoß von unten holt heraus, was darin steckt. */
export interface Wunderkiste {
  readonly id: string;
  readonly flaeche: Kasten;
  /** Kennungen der Buntstifte darin. Sie zählen wie die im Level liegenden. */
  readonly stifte: readonly string[];
  readonly stern?: string;
}

/** Ein Schalter öffnet alle Tore derselben Gruppe, und zwar für immer. */
interface Schalter extends Punkt {
  readonly gruppe: string;
}

interface Tor {
  readonly gruppe: string;
  readonly flaeche: Kasten;
}

interface Goldstern extends Punkt {
  readonly id: string;
}

/** Bemaltes Schild mit einem kurzen Rat, der beim Vorbeilaufen erscheint. */
interface Hinweis extends Punkt {
  readonly id: string;
  readonly text: string;
}

/** Was der Zauberstern für kurze Zeit mit der Figur macht. */
export type Zauberart = 'mond' | 'flitz' | 'huepf';

/** Alles im Level, was von selbst etwas tut oder auf Berührung antwortet. */
export interface Bauteile {
  readonly trampoline: readonly Trampolin[];
  readonly fahrbretter: readonly Fahrbrett[];
  readonly broeselbretter: readonly Broeselbrett[];
  readonly tiere: readonly Tier[];
  readonly kanonen: readonly Kanone[];
  readonly belaege: readonly Belag[];
  readonly gewaesser: readonly Kasten[];
  readonly aufwinde: readonly Kasten[];
  readonly wunderkisten: readonly Wunderkiste[];
  readonly schalter: readonly Schalter[];
  readonly tore: readonly Tor[];
  readonly sterne: readonly Goldstern[];
  /** Wer ihn berührt, ist eine Weile verzaubert. Danach ist er wieder da. */
  readonly zaubersterne: readonly Punkt[];
  /** Trägt nur, solange der Zauber wirkt. */
  readonly zauberbretter: readonly Hoehenlinie[];
  readonly hinweise: readonly Hinweis[];
  readonly zauber: Zauberart;
  /** Anteil der gewöhnlichen Schwerkraft; im Weltraum weniger als 1. */
  readonly schwerkraft: number;
}

export const KEINE_BAUTEILE: Bauteile = {
  trampoline: [],
  fahrbretter: [],
  broeselbretter: [],
  tiere: [],
  kanonen: [],
  belaege: [],
  gewaesser: [],
  aufwinde: [],
  wunderkisten: [],
  schalter: [],
  tore: [],
  sterne: [],
  zaubersterne: [],
  zauberbretter: [],
  hinweise: [],
  zauber: 'mond',
  schwerkraft: 1,
};
