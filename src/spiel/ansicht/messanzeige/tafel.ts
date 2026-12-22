import type { Bericht } from '../../kern/bericht.ts';

export interface Umstaende {
  readonly stufe: number;
  readonly aufloesung: string;
  readonly zeichenaufrufe: number;
  readonly umlaufzeitMs: number | undefined;
}

const zahl = (wert: number, stellen = 1) => wert.toFixed(stellen).replace('.', ',');

function zeilen(bericht: Bericht, umstaende: Umstaende): string[] {
  const { umlaufzeitMs } = umstaende;
  return [
    `Bilder je Sekunde   ${zahl(bericht.bildrate)}`,
    `Bilder über 20 ms   ${zahl(bericht.anteilLange * 100, 2)} %`,
    `Längstes Bild       ${zahl(bericht.laengstesBildMs)} ms`,
    `Rechenzeit (95 %)   ${zahl(bericht.rechenzeitMs)} ms`,
    `Zeichenaufrufe      ${umstaende.zeichenaufrufe}`,
    `Auflösung, Stufe    ${umstaende.aufloesung}, ${umstaende.stufe}`,
    `Netz-Umlauf         ${umlaufzeitMs === undefined ? '–' : `${zahl(umlaufzeitMs)} ms`}`,
  ];
}

/** Textfeld über dem Spiel. Am Ende bleibt das Ergebnis stehen, damit man es abfotografieren kann. */
export class Tafel {
  readonly #feld = document.createElement('output');

  constructor() {
    this.#feld.className = 'messtafel';
    this.#feld.textContent = 'Messung läuft …';
    document.body.append(this.#feld);
  }

  zeigeErgebnis(bericht: Bericht, umstaende: Umstaende): void {
    const urteil = bericht.bestanden ? 'BESTANDEN' : 'NICHT BESTANDEN';
    this.#feld.textContent = [`Messung: ${urteil}`, ...zeilen(bericht, umstaende)].join('\n');
    this.#feld.dataset['ergebnis'] = bericht.bestanden ? 'bestanden' : 'durchgefallen';
    this.#feld.dataset['zeichenaufrufe'] = String(umstaende.zeichenaufrufe);
  }
}
