import type { Hoehenlinie, Kasten, Punkt } from '../welt.ts';
import type {
  Gleis,
  Klangtaste,
  Reise,
  Sinkbrett,
  Stroemung,
  Taktbrett,
  Wippe,
} from './neuteile.ts';

/** Gleichmäßiger Weg zwischen zwei Orten; `weg` führt vom Ort zum Umkehrpunkt. */
export interface Fahrt {
  readonly ort: Punkt;
  readonly weg: Punkt;
  /** Zeitschritte für einmal hin und zurück oder einmal herum. */
  readonly dauer: number;
}

/** Nimmt mit, wer darauf steht. Der Ort ist das linke Ende der Oberkante. */
export interface Fahrbrett extends Fahrt {
  readonly id: string;
  readonly breite: number;
  /** Fährt im Kreis um den Ort statt hin und her; `versatz` ist ein Anteil der Runde. */
  readonly kreis?: { readonly radius: number; readonly versatz: number };
}

/** Riesenrad, dessen Gondeln immer gerade hängen. */
export interface Riesenrad {
  readonly id: string;
  readonly mitte: Punkt;
  readonly radius: number;
  readonly gondeln: number;
  readonly breite: number;
  readonly dauer: number;
}

/** Schwingende Liane; ihr Ort ist die Aufhängung. */
export interface Liane {
  readonly id: string;
  readonly art: 'liane';
  readonly ort: Punkt;
  readonly laenge: number;
  /** Weg des Endes zur Seite, entlang des Bogens gemessen. */
  readonly ausschlag: number;
  readonly dauer: number;
}

export interface Ballon extends Fahrt {
  readonly id: string;
  readonly art: 'ballon';
}

/** Daran hält sich fest, wer im Sprung dagegenfliegt. Ein Sprung lässt wieder los. */
export type Griff = Liane | Ballon | Reise;

/** Trägt, wer auf seinen Rücken springt, bis ans Ende seines Wegs. */
export interface Reittier {
  readonly id: string;
  readonly art: string;
  readonly ort: Punkt;
  readonly laenge: number;
  /** Eine Lore folgt ihren Schienen; ohne Angabe geht es geradeaus. */
  readonly gleis?: Gleis;
}

/** Pustet im Takt nach oben: die erste Hälfte an, die zweite aus. */
export interface Geysir {
  readonly id: string;
  readonly flaeche: Kasten;
  readonly dauer: number;
}

/** Fällt kurz nach dem Betreten herunter und kommt nach einer Weile wieder. */
export interface Broeselbrett {
  readonly id: string;
  readonly links: number;
  readonly rechts: number;
  readonly oben: number;
}

export interface Tier extends Fahrt {
  readonly id: string;
  /** Welches Tier zu sehen ist; für die Regeln sind alle gleich. */
  readonly art: string;
}

/** Federt jeden hoch, der darauf tritt oder fällt; Wackelpudding sanfter als ein Tuch. */
export interface Trampolin {
  readonly id: string;
  readonly art: 'tuch' | 'pudding' | 'wolke' | 'pilz' | 'trommel';
  readonly flaeche: Kasten;
}

/** Schießt jeden, der hineinläuft, in hohem Bogen davon. */
interface Kanone extends Punkt {
  readonly id: string;
  readonly tempo: number;
  readonly hoehe: number;
}

export interface Belag {
  readonly art: 'eis' | 'honig' | 'links' | 'rechts';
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
export type Zauberart = 'mond' | 'flitz' | 'huepf' | 'magnet';

/** Alles im Level, was von selbst etwas tut oder auf Berührung antwortet. */
export interface Bauteile {
  readonly trampoline: readonly Trampolin[];
  /** Auch die Gondeln der Riesenräder. */
  readonly fahrbretter: readonly Fahrbrett[];
  readonly riesenraeder: readonly Riesenrad[];
  readonly griffe: readonly Griff[];
  readonly reittiere: readonly Reittier[];
  readonly geysire: readonly Geysir[];
  readonly broeselbretter: readonly Broeselbrett[];
  readonly tiere: readonly Tier[];
  readonly kanonen: readonly Kanone[];
  readonly belaege: readonly Belag[];
  readonly gewaesser: readonly Kasten[];
  readonly aufwinde: readonly Kasten[];
  readonly stroemungen: readonly Stroemung[];
  readonly wippen: readonly Wippe[];
  readonly sinkbretter: readonly Sinkbrett[];
  readonly klangtasten: readonly Klangtaste[];
  readonly taktbretter: readonly Taktbrett[];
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
  riesenraeder: [],
  griffe: [],
  reittiere: [],
  geysire: [],
  broeselbretter: [],
  tiere: [],
  kanonen: [],
  belaege: [],
  gewaesser: [],
  aufwinde: [],
  stroemungen: [],
  wippen: [],
  sinkbretter: [],
  klangtasten: [],
  taktbretter: [],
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
