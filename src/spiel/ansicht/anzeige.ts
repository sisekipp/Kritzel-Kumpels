import type { Figurkennung } from '../../protokoll/figuren.ts';
import { figurdaten } from '../kern/figurendaten.ts';
import { zaehleStifte } from '../kern/level.ts';
import type { Level } from '../kern/level.ts';
import { Figurenbild } from './figurenbild.ts';
import { Figurenleiste } from './figurenleiste.ts';
import type { Figurenstand } from './figurenleiste.ts';
import { baue, baueKnopf, baueZeichen } from './seitenteile.ts';
import { Sternreihe } from './sternreihe.ts';

const FUNDDAUER_MS = 3200;
const HINWEISDAUER_MS = 2600;
export const STIFTZEICHEN = 'M14 86 L24 58 L70 12 L88 30 L42 76 Z';
const PAUSENZEICHEN = 'M24 16 H42 V84 H24 Z M58 16 H76 V84 H58 Z';

interface Knopfdruck {
  /** Ohne Angabe kommt die nächste Figur an die Reihe. */
  readonly wechsle: (zu?: Figurkennung) => void;
  readonly pausiere: () => void;
}

/** Alles, was während des Spiels über dem Bild steht: Zähler, Wechselknopf, Pause und Hinweise. */
export class Anzeige {
  readonly #zahl = baue('output', '', '0');
  readonly #stiftzahl = baue('span', '');
  readonly #sterne = new Sternreihe();
  readonly #zauberrest = baue('i', '');
  readonly #zauber = baue('div', 'zauberbalken', this.#zauberrest);
  readonly #wechselbild = new Figurenbild(1);
  readonly #wechsler: HTMLButtonElement;
  readonly #leiste: Figurenleiste;
  readonly #fundbild = new Figurenbild(0.85);
  readonly #fundname = baue('strong', '');
  readonly #fund: HTMLElement;
  readonly #hinweis = baue('p', 'hinweis');
  readonly #uhren = new Map<HTMLElement, number>();

  constructor({ wechsle, pausiere }: Knopfdruck) {
    this.#wechsler = baueKnopf('', () => wechsle(), 'rundknopf wechsler');
    this.#wechsler.append(this.#wechselbild.element);
    this.#leiste = new Figurenleiste(wechsle);
    const pause = baueKnopf('', pausiere, 'rundknopf pause');
    pause.append(baueZeichen(PAUSENZEICHEN));
    pause.ariaLabel = 'Pause';
    this.#fund = baue('div', 'fund', this.#fundbild.element, this.#fundname);
    for (const meldung of [this.#fund, this.#hinweis]) {
      meldung.role = 'status';
      meldung.hidden = true;
    }
    this.#zahl.ariaLabel = 'Gesammelte Buntstifte';
    const zaehler = baue(
      'div',
      'zaehler',
      baueZeichen(STIFTZEICHEN),
      this.#zahl,
      this.#stiftzahl,
      this.#sterne.element,
    );
    for (const knopf of [pause, this.#wechsler]) {
      // Sonst löst die Leertaste nach einem Klick den Knopf aus statt eines Sprungs
      knopf.tabIndex = -1;
      knopf.addEventListener('click', () => knopf.blur());
    }
    this.#zauber.hidden = true;
    this.#zauber.ariaLabel = 'Der Zauber wirkt';
    document.body.append(zaehler, this.#zauber, this.#leiste.element, pause, this.#wechsler);
    document.body.append(this.#fund, this.#hinweis);
  }

  beginneLevel(level: Level): void {
    this.#stiftzahl.textContent = `/ ${zaehleStifte(level)}`;
    this.zeigeStifte(0);
    this.zeigeSterne(0);
    this.zeigeZauber(0);
    this.verbirgMeldungen();
  }

  /** Beim Wechsel zwischen Karte und Level gilt keine alte Meldung mehr. */
  verbirgMeldungen(): void {
    for (const meldung of [this.#fund, this.#hinweis]) {
      clearTimeout(this.#uhren.get(meldung));
      meldung.hidden = true;
    }
  }

  zeigeSterne(bits: number): void {
    this.#sterne.zeige(bits);
  }

  /** Der Balken wird kürzer, solange der Zauber wirkt, und verschwindet danach. */
  zeigeZauber(rest: number): void {
    this.#zauber.hidden = rest <= 0;
    if (rest > 0) {
      this.#zauberrest.style.width = `${Math.ceil(rest * 100)}%`;
    }
  }

  zeigeStifte(anzahl: number): void {
    this.#zahl.value = String(anzahl);
  }

  /** Der Wechselknopf zeigt, wer als Nächstes dran ist. Ohne Auswahl verschwindet er. */
  zeigeFigur(stand: Figurenstand): void {
    const { aktuelle, naechste, gebraucht } = stand;
    document.documentElement.dataset['figur'] = aktuelle;
    document.documentElement.dataset['faehigkeit'] = figurdaten(aktuelle).faehigkeit ?? 'keine';
    this.#wechsler.hidden = aktuelle === naechste;
    this.#wechsler.ariaLabel = `Wechseln zu ${figurdaten(naechste).name}`;
    this.#wechselbild.zeige(naechste);
    this.#wechsler.classList.toggle('gebraucht', gebraucht === naechste);
    this.#leiste.zeige(stand);
  }

  feiereFund(kennung: Figurkennung): void {
    this.#fundbild.zeige(kennung);
    this.#fundname.textContent = figurdaten(kennung).name;
    this.#zeigeKurz(this.#fund, FUNDDAUER_MS);
  }

  /** Steht gerade ein Fund da, erscheint der Hinweis darunter. */
  zeigeHinweis(text: string): void {
    this.#hinweis.textContent = text;
    this.#zeigeKurz(this.#hinweis, HINWEISDAUER_MS);
  }

  #zeigeKurz(meldung: HTMLElement, dauerMs: number): void {
    clearTimeout(this.#uhren.get(meldung));
    meldung.hidden = false;
    const uhr = setTimeout(() => {
      meldung.hidden = true;
    }, dauerMs);
    this.#uhren.set(meldung, uhr);
  }
}
