import { FIGURENKENNUNGEN } from '../../protokoll/figuren.ts';
import { levelstand } from '../../protokoll/spielstand.ts';
import type { Spielstand } from '../../protokoll/spielstand.ts';
import { STARTFIGUR } from '../kern/figurendaten.ts';
import { zaehleStifte } from '../kern/level.ts';
import { findeLevel } from '../kern/levelverzeichnis.ts';
import type { Station } from '../kern/weltkarte.ts';
import { STIFTZEICHEN } from './anzeige.ts';
import { Figurenbild } from './figurenbild.ts';
import { liesLevel } from './levelwahl.ts';
import { baue, baueKnopf, baueZeichen } from './seitenteile.ts';
import { Sternreihe } from './sternreihe.ts';

/** Warum es hinter der letzten offenen Station nicht weitergeht. */
export const erklaereSperre = (letzte: Station | undefined): string =>
  `Erst Level ${letzte?.nummer ?? 1} schaffen!`;

/** Zuhause die Zahl aller Figuren, vor einem Level seine Funde, Stifte und Sterne. */
function beschreibe({ nummer }: Station, stand: Spielstand): Node[] {
  const { figuren } = stand;
  const eintrag = findeLevel(nummer);
  if (eintrag === undefined) {
    const anzahl = new Set([STARTFIGUR, ...figuren]).size;
    return [baue('p', '', `${anzahl} von ${FIGURENKENNUNGEN.length} Figuren`)];
  }
  const level = liesLevel(eintrag);
  const { stifte, sterne } = levelstand(stand, nummer);
  const bilder = level.verstecke.map(
    ({ kennung }) => new Figurenbild(0.85).zeige(kennung, figuren.includes(kennung)).element,
  );
  const zahl = `${stifte} / ${zaehleStifte(level)}`;
  const sternreihe = new Sternreihe().zeige(sterne).element;
  return [
    baue('div', 'kartenfunde', ...bilder),
    baue('p', '', baueZeichen(STIFTZEICHEN), zahl, sternreihe),
  ];
}

/** Schild über der Karte: wo die Figur steht, was dort schon gefunden ist und der Knopf zum Betreten. */
export class Kartenschild {
  readonly #titel = baue('h2', '');
  readonly #inhalt = baue('div', '');
  readonly #knopf: HTMLButtonElement;
  readonly #schild: HTMLElement;

  constructor(betrete: () => void) {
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
    this.#titel.textContent =
      art === 'zuhause' ? 'Unser Kärtchen' : `Level ${nummer}: ${findeLevel(nummer)?.name}`;
    this.#knopf.textContent = art === 'zuhause' ? 'Album' : 'Los!';
    this.#inhalt.replaceChildren(...beschreibe(station, stand));
  }
}
