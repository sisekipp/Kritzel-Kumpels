import { baue, baueZeichen } from './seitenteile.ts';

const STERNZEICHEN = 'M50 6 L62 37 L95 39 L69 60 L78 92 L50 74 L22 92 L31 60 L5 39 L38 37 Z';

/** Drei Sterne nebeneinander; gefundene leuchten golden. */
export class Sternreihe {
  readonly #sterne = [0, 1, 2].map(() => baueZeichen(STERNZEICHEN));
  readonly element = baue('span', 'sternreihe', ...this.#sterne);

  constructor() {
    this.element.role = 'img';
    this.zeige(0);
  }

  /** `bits` wie im Spielstand: ein Bit je Stern. */
  zeige(bits: number): this {
    const gefunden = this.#sterne.map((_, i) => ((bits >> i) & 1) === 1);
    this.#sterne.forEach((stern, i) => stern.classList.toggle('gold', gefunden[i]));
    this.element.ariaLabel = `${gefunden.filter(Boolean).length} von 3 Sternen`;
    return this;
  }
}
