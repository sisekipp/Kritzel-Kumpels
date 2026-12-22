import type { Stufe } from '../kern/leinwand.ts';
import { Qualitaetswaechter } from '../kern/qualitaet.ts';

/** Überwacht die Bildrate. Eine in der Adresse gewählte Stufe bleibt fest, etwa für Messläufe. */
export class Qualitaet {
  readonly #waechter: Qualitaetswaechter;
  readonly #fest: boolean;
  readonly #setzeAufloesung: (stufe: Stufe) => void;
  #stufe: Stufe;

  constructor(stufe: Stufe, fest: boolean, setzeAufloesung: (stufe: Stufe) => void) {
    this.#stufe = stufe;
    this.#fest = fest;
    this.#waechter = new Qualitaetswaechter(stufe);
    this.#setzeAufloesung = setzeAufloesung;
  }

  get stufe(): Stufe {
    return this.#stufe;
  }

  /** Einmal je Bild; ruft `schalte` nur, wenn sich die Stufe ändert. */
  pruefe(abstandMs: number, schalte: (stufe: Stufe) => void): void {
    const stufe = this.#fest ? this.#stufe : this.#waechter.merke(abstandMs);
    if (stufe !== this.#stufe) {
      this.#stufe = stufe;
      schalte(stufe);
      this.#setzeAufloesung(stufe);
    }
  }
}
