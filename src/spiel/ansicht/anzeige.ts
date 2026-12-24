import type { Figurkennung } from '../../protokoll/figuren.ts';
import { figurdaten } from '../kern/figurendaten.ts';
import { Figurenbild } from './figurenbild.ts';
import { baue, baueKnopf, baueZeichen } from './seitenteile.ts';

const FUNDDAUER_MS = 3200;
const HINWEISDAUER_MS = 1800;
export const STIFTZEICHEN = 'M14 86 L24 58 L70 12 L88 30 L42 76 Z';
const PAUSENZEICHEN = 'M24 16 H42 V84 H24 Z M58 16 H76 V84 H58 Z';

interface Knopfdruck {
  readonly wechsle: () => void;
  readonly pausiere: () => void;
}

/** Alles, was während des Spiels über dem Bild steht: Zähler, Wechselknopf, Pause und Hinweise. */
export class Anzeige {
  readonly #zahl = baue('output', '', '0');
  readonly #wechselbild = new Figurenbild(1);
  readonly #wechsler: HTMLButtonElement;
  readonly #fundbild = new Figurenbild(0.85);
  readonly #fundname = baue('strong', '');
  readonly #fund: HTMLElement;
  readonly #hinweis = baue('p', 'hinweis');
  #uhr = 0;

  constructor(stiftzahl: number, { wechsle, pausiere }: Knopfdruck) {
    this.#wechsler = baueKnopf('', wechsle, 'rundknopf wechsler');
    this.#wechsler.append(this.#wechselbild.element);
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
      ` / ${stiftzahl}`,
    );
    for (const knopf of [pause, this.#wechsler]) {
      // Sonst löst die Leertaste nach einem Klick den Knopf aus statt eines Sprungs
      knopf.tabIndex = -1;
      knopf.addEventListener('click', () => knopf.blur());
    }
    document.body.append(zaehler, pause, this.#wechsler, this.#fund, this.#hinweis);
  }

  zeigeStifte(anzahl: number): void {
    this.#zahl.value = String(anzahl);
  }

  /** Der Wechselknopf zeigt, wer als Nächstes dran ist. Ohne Auswahl verschwindet er. */
  zeigeFigur(aktuelle: Figurkennung, naechste: Figurkennung): void {
    document.documentElement.dataset['figur'] = aktuelle;
    document.documentElement.dataset['faehigkeit'] = figurdaten(aktuelle).faehigkeit ?? 'keine';
    this.#wechsler.hidden = aktuelle === naechste;
    this.#wechsler.ariaLabel = `Wechseln zu ${figurdaten(naechste).name}`;
    this.#wechselbild.zeige(naechste);
  }

  feiereFund(kennung: Figurkennung): void {
    this.#fundbild.zeige(kennung);
    this.#fundname.textContent = figurdaten(kennung).name;
    this.#zeigeKurz(this.#fund, FUNDDAUER_MS);
  }

  zeigeHinweis(text: string): void {
    this.#hinweis.textContent = text;
    this.#zeigeKurz(this.#hinweis, HINWEISDAUER_MS);
  }

  #zeigeKurz(meldung: HTMLElement, dauerMs: number): void {
    clearTimeout(this.#uhr);
    this.#fund.hidden = true;
    this.#hinweis.hidden = true;
    meldung.hidden = false;
    this.#uhr = setTimeout(() => {
      meldung.hidden = true;
    }, dauerMs);
  }
}
