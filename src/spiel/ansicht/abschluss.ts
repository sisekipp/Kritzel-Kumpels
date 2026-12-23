import type { Durchgang } from '../kern/durchgang.ts';
import { STARTFIGUR } from '../kern/figurendaten.ts';
import { Figurenbild } from './figurenbild.ts';
import { baue, baueFenster, baueKnopf } from './seitenteile.ts';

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

  oeffne({ level, zustand }: Durchgang, bestmarke: number): void {
    const versteckt = level.verstecke.map(({ kennung }) => kennung);
    this.#figuren.replaceChildren(
      ...[STARTFIGUR, ...versteckt].map((kennung) => {
        const istDa = kennung === STARTFIGUR || zustand.funde.has(kennung);
        return new Figurenbild(0.85).zeige(kennung, istDa).element;
      }),
    );
    const gefunden = versteckt.filter((kennung) => zustand.funde.has(kennung)).length;
    this.#zahlen.textContent =
      `${gefunden} von ${versteckt.length} Figuren · ` +
      `${zustand.stifte.size} von ${level.stifte.length} Buntstiften · Bestmarke ${bestmarke}`;
    this.fenster.returnValue = '';
    this.fenster.showModal();
  }
}
