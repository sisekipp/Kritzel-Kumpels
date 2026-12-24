import { FIGURENKENNUNGEN } from '../../protokoll/figuren.ts';
import { levelstand } from '../../protokoll/spielstand.ts';
import type { Spielstand } from '../../protokoll/spielstand.ts';
import { STARTFIGUR } from '../kern/figurendaten.ts';
import type { Level } from '../kern/level.ts';
import type { Station } from '../kern/weltkarte.ts';
import { STIFTZEICHEN } from './anzeige.ts';
import { Figurenbild } from './figurenbild.ts';
import { baue, baueKnopf, baueZeichen } from './seitenteile.ts';

const BAUSTELLE = 'Hier wird noch gebastelt.';

/** Warum es hinter der letzten offenen Station nicht weitergeht. */
export function erklaereSperre(letzte: Station | undefined): string {
  return letzte?.art === 'level' ? `Erst Level ${letzte.nummer} schaffen!` : BAUSTELLE;
}

/** Schild über der Karte: wo die Figur steht, was dort schon gefunden ist und der Knopf zum Betreten. */
export class Kartenschild {
  readonly #level: Level;
  readonly #titel = baue('h2', '');
  readonly #inhalt = baue('div', '');
  readonly #knopf: HTMLButtonElement;
  readonly #schild: HTMLElement;

  constructor(level: Level, betrete: () => void) {
    this.#level = level;
    this.#knopf = baueKnopf('', betrete, 'knopf wichtig');
    // Sonst löst die Leertaste nach einem Klick den Knopf und die Figur zugleich aus
    this.#knopf.tabIndex = -1;
    this.#knopf.addEventListener('click', () => this.#knopf.blur());
    this.#schild = baue(
      'section',
      'kartenschild',
      baue('div', '', this.#titel, this.#inhalt),
      this.#knopf,
    );
    this.#schild.ariaLabel = 'Station';
    this.#schild.hidden = true;
    document.body.append(this.#schild);
  }

  /** Unterwegs gibt es keine Station und kein Schild. */
  zeige(station: Station | undefined, stand: Spielstand): void {
    this.#schild.hidden = station === undefined;
    if (station === undefined) {
      return;
    }
    const { art, nummer } = station;
    this.#titel.textContent = art === 'zuhause' ? 'Unser Kärtchen' : `Level ${nummer}`;
    this.#knopf.hidden = art === 'baustelle';
    this.#knopf.textContent = art === 'zuhause' ? 'Album' : 'Los!';
    this.#inhalt.replaceChildren(...this.#beschreibe(station, stand));
  }

  #beschreibe({ art, nummer }: Station, stand: Spielstand): Node[] {
    const { figuren } = stand;
    if (art === 'baustelle') {
      return [baue('p', '', BAUSTELLE)];
    }
    if (art === 'zuhause') {
      const anzahl = new Set([STARTFIGUR, ...figuren]).size;
      return [baue('p', '', `${anzahl} von ${FIGURENKENNUNGEN.length} Figuren`)];
    }
    const bilder = this.#level.verstecke.map(
      ({ kennung }) => new Figurenbild(0.85).zeige(kennung, figuren.includes(kennung)).element,
    );
    const zahl = `${levelstand(stand, nummer).stifte} / ${this.#level.stifte.length}`;
    return [baue('div', 'kartenfunde', ...bilder), baue('p', '', baueZeichen(STIFTZEICHEN), zahl)];
  }
}
