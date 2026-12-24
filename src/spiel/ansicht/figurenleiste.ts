import type { Figurkennung } from '../../protokoll/figuren.ts';
import { figurdaten } from '../kern/figurendaten.ts';
import { Figurenbild } from './figurenbild.ts';
import { baue, baueKnopf } from './seitenteile.ts';

/** Bei zwei Figuren genügt der Wechselknopf. */
const AB = 3;

/** Was die Anzeige über die Figuren eines Durchgangs wissen muss. */
export interface Figurenstand {
  readonly aktuelle: Figurkennung;
  readonly naechste: Figurkennung;
  readonly auswahl: readonly Figurkennung[];
  /** Ohne diese Figur geht es hier nicht weiter. */
  readonly gebraucht: Figurkennung | undefined;
}

/** Alle Figuren nebeneinander: Ein Tipp genügt, um genau diese zu nehmen. */
export class Figurenleiste {
  readonly element = baue('div', 'figurenleiste');
  readonly #nimm: (kennung: Figurkennung) => void;
  #knoepfe: ReadonlyMap<Figurkennung, HTMLButtonElement> = new Map();

  constructor(nimm: (kennung: Figurkennung) => void) {
    this.#nimm = nimm;
    this.element.hidden = true;
  }

  zeige({ aktuelle, auswahl, gebraucht }: Figurenstand): void {
    if (auswahl.join() !== [...this.#knoepfe.keys()].join()) {
      this.#knoepfe = new Map(auswahl.map((kennung) => [kennung, this.#baueKnopf(kennung)]));
      this.element.replaceChildren(...this.#knoepfe.values());
    }
    this.element.hidden = auswahl.length < AB;
    for (const [kennung, knopf] of this.#knoepfe) {
      knopf.ariaPressed = String(kennung === aktuelle);
      knopf.classList.toggle('gebraucht', kennung === gebraucht);
    }
  }

  #baueKnopf(kennung: Figurkennung): HTMLButtonElement {
    const knopf = baueKnopf('', () => this.#nimm(kennung), 'figurenknopf');
    knopf.append(new Figurenbild(1).zeige(kennung).element);
    knopf.ariaLabel = `${figurdaten(kennung).name} nehmen`;
    // Sonst löst die Leertaste nach einem Klick den Knopf aus statt eines Sprungs
    knopf.tabIndex = -1;
    knopf.addEventListener('click', () => knopf.blur());
    return knopf;
  }
}
