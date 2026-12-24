import type { Auftritt } from './antrieb.ts';

const SPUREN = ['laufstaub', 'blaeschen', 'glitzer'] as const;
/** Kleine Spuren, die eine Figur hinter sich lässt. */
export type Spur = (typeof SPUREN)[number];

export type Spurlage = Pick<
  Auftritt,
  'x' | 'amBoden' | 'schwimmt' | 'sichtbar' | 'rutscht' | 'laeuft'
>;

/** Alle so viele Welteinheiten setzt ein Fuß auf. */
const SCHRITTWEITE = 82;
/** Weiter kommt keine Figur in einem Zeitschritt; dann wurde sie versetzt. */
const SPRUNGWEITE = 100;
const BLASENTAKT = 20;
const GLITZERTAKT = 5;

const istZuFuss = ({ laeuft, amBoden, schwimmt }: Spurlage): boolean =>
  laeuft && amBoden && !schwimmt;

/** Sammelt an und meldet, wenn wieder eine Portion voll ist. */
class Zaehler {
  readonly #portion: number;
  #stand = 0;

  constructor(portion: number) {
    this.#portion = portion;
  }

  /** Ohne `zuwachs` fängt das Zählen von vorne an. */
  istVoll(zuwachs: number | undefined): boolean {
    this.#stand = zuwachs === undefined ? 0 : this.#stand + zuwachs;
    const voll = this.#stand >= this.#portion;
    this.#stand -= voll ? this.#portion : 0;
    return voll;
  }
}

/** Zählt Wege und Zeitschritte mit und sagt, wann es staubt, blubbert oder glitzert. */
export class Bewegungsspur {
  readonly #zaehler: Readonly<Record<Spur, Zaehler>> = {
    laufstaub: new Zaehler(SCHRITTWEITE),
    blaeschen: new Zaehler(BLASENTAKT),
    glitzer: new Zaehler(GLITZERTAKT),
  };

  /** Einmal je Zeitschritt. */
  folge(vorher: Spurlage, jetzt: Spurlage, zaubert: boolean): readonly Spur[] {
    if (!jetzt.sichtbar || jetzt.rutscht) {
      return [];
    }
    const schritt = Math.abs(jetzt.x - vorher.x);
    const zuwachs = {
      laufstaub: istZuFuss(jetzt) && schritt < SPRUNGWEITE ? schritt : undefined,
      blaeschen: jetzt.schwimmt ? 1 : undefined,
      glitzer: zaubert ? 1 : undefined,
    };
    return SPUREN.filter((spur) => this.#zaehler[spur].istVoll(zuwachs[spur]));
  }
}
