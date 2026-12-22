import type { Figurkennung } from '../../protokoll/figuren.ts';
import { ALLE_FIGUREN } from '../kern/figurendaten.ts';
import { Figurenbild } from './figurenbild.ts';
import { baue, baueFenster, baueKnopf } from './seitenteile.ts';

const UNBEKANNT = 'Noch nicht gefunden';

/** Sammelalbum mit einem Platz je Figur. Fehlende bleiben namenlose Schattenrisse. */
export class Album {
  readonly #fenster = baueFenster('album', 'Album');
  readonly #stand = baue('p', 'albumstand');
  readonly #seite = baue('ul', 'albumseite');

  constructor() {
    const zurueck = baueKnopf('Zurück', () => this.#fenster.close());
    this.#fenster.append(this.#stand, this.#seite, zurueck);
  }

  /** Die Startfigur war nie verschwunden und gehört deshalb von Anfang an dazu. */
  oeffne(gefunden: ReadonlySet<Figurkennung>): void {
    this.#stand.textContent = `${gefunden.size} von ${ALLE_FIGUREN.length} Figuren`;
    this.#seite.replaceChildren(
      ...ALLE_FIGUREN.map(({ kennung, name }) => {
        const istDa = gefunden.has(kennung);
        const bild = new Figurenbild(0.85).zeige(kennung, istDa);
        const platz = baue('li', istDa ? 'gefunden' : 'fehlt', bild.element);
        if (istDa) {
          platz.append(baue('span', '', name));
        } else {
          platz.ariaLabel = UNBEKANNT;
        }
        return platz;
      }),
    );
    this.#fenster.showModal();
    this.#seite.scrollTop = 0;
  }
}
