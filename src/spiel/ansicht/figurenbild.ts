import bogenbild from '../../../zeichnungen/bogen/figuren.webp';
import bogenlage from '../../../zeichnungen/bogen/figuren.json';
import type { Figurkennung } from '../../protokoll/figuren.ts';
import { baue } from './seitenteile.ts';

/** Kantenlänge des Figurenbogens, abgesichert durch `figurenbogen.test.ts`. */
const BOGENGROESSE = 2048;

const prozent = (anteil: number) => `${anteil * 100}%`;

/** Figur in Menüs und Anzeigen, als Ausschnitt des ohnehin geladenen Bogens und ohne eigene Leinwand. */
export class Figurenbild {
  readonly element: HTMLElement;
  readonly #ausschnitt = baue('span', '');
  readonly #format: number;

  /** `format` ist Breite durch Höhe des Rahmens; die Größe legt das Stylesheet fest. */
  constructor(format: number) {
    this.#format = format;
    this.#ausschnitt.style.backgroundImage = `url("${bogenbild}")`;
    this.element = baue('span', 'figurenbild', this.#ausschnitt);
    this.element.style.aspectRatio = String(format);
  }

  zeige(kennung: Figurkennung, bekannt = true): this {
    const { x, y, w, h } = bogenlage.frames[kennung].frame;
    const { style } = this.#ausschnitt;
    style.width = prozent(Math.min(1, w / h / this.#format));
    style.aspectRatio = `${w} / ${h}`;
    style.backgroundSize = `${prozent(BOGENGROESSE / w)} ${prozent(BOGENGROESSE / h)}`;
    style.backgroundPosition = `${prozent(x / (BOGENGROESSE - w))} ${prozent(y / (BOGENGROESSE - h))}`;
    this.element.classList.toggle('schattenriss', !bekannt);
    return this;
  }
}
