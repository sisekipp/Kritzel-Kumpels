import type { Figurkennung } from '../../protokoll/figuren.ts';
import type { Figurzustand } from '../../protokoll/nachrichten.ts';
import type { Eingabe } from './eingabe.ts';
import type { Umfeld } from './fortgang.ts';
import type { Ereignis } from './level.ts';
import { setzeEin, spieleSchritt } from './spielfigur.ts';
import type { Spielfigur } from './spielfigur.ts';
import { stelleAuf } from './koerperzustand.ts';
import { wechsle } from './wechsel.ts';
import type { Punkt, Welt } from './welt.ts';

/** Alles, was die Ansicht von einer Figur wissen muss, egal wer sie bewegt. */
export interface Auftritt extends Figurzustand {
  readonly kennung: Figurkennung;
  readonly amBoden: boolean;
  readonly einsatz: boolean;
  readonly sichtbar: boolean;
  readonly schwimmt: boolean;
  /** Unterwegs aus der Kanone. */
  readonly fliegt: boolean;
  /** Hält sich an einer Liane oder einem Ballon fest. */
  readonly haengt: boolean;
  /** Saust gerade durch ein Rohr. */
  readonly rutscht: boolean;
  /** Bewegt sich aus eigener Kraft; wer auf einer Lore steht, läuft nicht. */
  readonly laeuft: boolean;
}

/** Bewegt eine Figur Schritt für Schritt: durch Tasten oder durch Zustände von anderswo. */
export interface Antrieb {
  readonly auftritt: Auftritt;
  schreite(lage: Umfeld): readonly Ereignis[];
}

/** Unter diesem Tempo gleitet die Figur auf dem Eis nur noch aus. */
const LANGSAM = 60;

function zeigeAuftritt({ koerper, wartet, schwimmt, rutscht }: Spielfigur): Auftritt {
  const { x, y, blick, kennung, amBoden, einsatz, schwung, wurf, griff } = koerper;
  const sichtbar = wartet === 0;
  return {
    x,
    y,
    blick,
    kennung,
    amBoden,
    einsatz,
    sichtbar,
    schwimmt,
    fliegt: wurf !== 0,
    haengt: griff !== '' && !rutscht,
    rutscht,
    laeuft: sichtbar && Math.abs(schwung) > LANGSAM,
  };
}

/** Eine Figur, die Eingaben folgt. */
export class Eingabeantrieb implements Antrieb {
  readonly #eingaben: { naechste(): Eingabe };
  #figur: Spielfigur;

  constructor(eingaben: { naechste(): Eingabe }, kennung: Figurkennung, start: Punkt) {
    this.#eingaben = eingaben;
    this.#figur = setzeEin(stelleAuf(kennung, start));
  }

  get figur(): Spielfigur {
    return this.#figur;
  }

  get auftritt(): Auftritt {
    return zeigeAuftritt(this.#figur);
  }

  schreite(lage: Umfeld): readonly Ereignis[] {
    // Zuerst die Eingabe: Ein Selbstlauf wechselt dabei womöglich die Figur
    const eingabe = this.#eingaben.naechste();
    const { figur, ereignisse } = spieleSchritt(this.#figur, eingabe, lage);
    this.#figur = figur;
    return ereignisse;
  }

  /** Wechselt die Figur, wenn an dieser Stelle Platz ist. */
  wechsle(zu: Figurkennung, welt: Welt): boolean {
    const koerper = wechsle(this.#figur.koerper, zu, welt);
    if (koerper === undefined || this.#figur.wartet > 0) {
      return false;
    }
    this.#figur = { ...this.#figur, koerper };
    return true;
  }
}

/** Eine Figur, die aufgezeichneten Zuständen folgt. Am Ende bleibt sie stehen. */
export class Zustandsantrieb implements Antrieb {
  readonly #zustaende: Iterator<Auftritt>;
  #auftritt: Auftritt;

  constructor(anfang: Auftritt, zustaende: Iterable<Auftritt>) {
    this.#auftritt = anfang;
    this.#zustaende = zustaende[Symbol.iterator]();
  }

  get auftritt(): Auftritt {
    return this.#auftritt;
  }

  schreite(): readonly Ereignis[] {
    const { done, value } = this.#zustaende.next();
    if (done !== true) {
      this.#auftritt = value;
    }
    return [];
  }
}
