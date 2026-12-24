import type { Levelstand } from '../../protokoll/spielstand.ts';
import type { Durchgang } from '../kern/durchgang.ts';
import { STARTFIGUR } from '../kern/figurendaten.ts';
import { zaehleStifte } from '../kern/level.ts';
import { Figurenbild } from './figurenbild.ts';
import { baue, baueFenster, baueKnopf } from './seitenteile.ts';
import { Sternreihe } from './sternreihe.ts';

const NOCHMAL = 'nochmal';

interface Auswahl {
  readonly album: () => void;
  readonly zurKarte: () => void;
  readonly nochmal: () => void;
}

/** Übersicht nach dem Level: wer zurück ist, wie viele Stifte es waren und wie es weitergeht. */
export class Abschluss {
  readonly fenster = baueFenster('abschluss', 'Geschafft!');
  readonly #figuren = baue('div', 'heimkehrer');
  readonly #sterne = new Sternreihe();
  readonly #zahlen = baue('p', 'zahlen');

  constructor({ album, zurKarte, nochmal }: Auswahl) {
    const karte = baueKnopf('Zur Karte', () => this.fenster.close(), 'knopf wichtig');
    karte.autofocus = true;
    this.fenster.addEventListener('close', () => {
      if (this.fenster.returnValue === NOCHMAL) {
        nochmal();
      } else {
        zurKarte();
      }
    });
    this.fenster.append(
      this.#sterne.element,
      this.#figuren,
      this.#zahlen,
      baue(
        'div',
        'knopfreihe',
        karte,
        baueKnopf('Nochmal spielen', () => this.fenster.close(NOCHMAL)),
        baueKnopf('Album', album),
      ),
    );
  }

  /** Sterne zählen über alle Durchgänge, sie gehen beim Wiederkommen nicht verloren. */
  oeffne({ level, zustand }: Durchgang, bisher: Levelstand): void {
    const versteckt = level.verstecke.map(({ kennung }) => kennung);
    this.#sterne.zeige(bisher.sterne);
    this.#figuren.replaceChildren(
      ...[STARTFIGUR, ...level.team, ...versteckt].map((kennung) => {
        const istDa = !versteckt.includes(kennung) || zustand.funde.has(kennung);
        return new Figurenbild(0.85).zeige(kennung, istDa).element;
      }),
    );
    const gefunden = versteckt.filter((kennung) => zustand.funde.has(kennung)).length;
    // In Team-Leveln ist niemand versteckt
    const figuren = versteckt.length > 0 ? `${gefunden} von ${versteckt.length} Figuren · ` : '';
    this.#zahlen.textContent = `${figuren}${zustand.stifte.size} von ${zaehleStifte(level)} Buntstiften · Bestmarke ${bisher.stifte}`;
    this.fenster.returnValue = '';
    this.fenster.showModal();
  }
}
