import { aktionZuTaste, Tastenstand } from '../kern/eingabe.ts';
import type { Spielaktion } from '../kern/eingabe.ts';
import { baue, baueZeichen } from './seitenteile.ts';

const PFEIL = 'M10 50 L52 12 L52 34 L90 34 L90 66 L52 66 L52 88 Z';
const STERN = 'M50 6 L62 38 L96 39 L69 60 L79 93 L50 73 L21 93 L31 60 L4 39 L38 38 Z';

type Befehl = 'wechseln' | 'pause';

function baueTaste(aktion: Spielaktion, name: string, bild: SVGSVGElement): HTMLButtonElement {
  const taste = baue('button', '', bild);
  taste.type = 'button';
  taste.tabIndex = -1;
  taste.dataset['aktion'] = aktion;
  taste.ariaLabel = name;
  return taste;
}

function zeigeTouchtasten(sichtbar: boolean): void {
  document.documentElement.dataset['bedienung'] = sichtbar ? 'touch' : 'tastatur';
}

/** Bildschirmtasten für zwei Daumen, dazu Tastatur. Ein Tipp ins Bild lässt die Figur ebenfalls springen. */
export class Steuerung {
  readonly stand = new Tastenstand();
  /** Auf der Weltkarte meint ein Tipp ins Bild einen Ort und keinen Sprung. */
  beiTipp: ((x: number, y: number) => void) | undefined;
  readonly #tasten: ReadonlyMap<HTMLButtonElement, Spielaktion>;
  readonly #befiehl: (befehl: Befehl) => void;
  #aktiv = true;

  constructor(buehne: HTMLElement, befiehl: (befehl: Befehl) => void = () => undefined) {
    this.#befiehl = befiehl;
    this.#tasten = new Map([
      [baueTaste('links', 'Nach links laufen', baueZeichen(PFEIL)), 'links'],
      [baueTaste('rechts', 'Nach rechts laufen', baueZeichen(PFEIL, 180)), 'rechts'],
      [baueTaste('einsatz', 'Fähigkeit einsetzen', baueZeichen(STERN)), 'einsatz'],
      [baueTaste('springen', 'Springen', baueZeichen(PFEIL, 90)), 'springen'],
    ]);
    const leiste = baue('div', 'steuerung', ...this.#tasten.keys());
    document.body.append(leiste);
    zeigeTouchtasten(matchMedia('(any-pointer: coarse)').matches);
    this.#hoereAufFinger(leiste, buehne);
    this.#hoereAufTastatur();
    addEventListener('blur', () => this.#allesLos());
    addEventListener('contextmenu', (ereignis) => ereignis.preventDefault());
  }

  /** Während Menüs offen sind, gehören Tasten und Finger ihnen. */
  setzeAktiv(aktiv: boolean): void {
    this.#aktiv = aktiv;
    this.#allesLos();
  }

  #hoereAufFinger(leiste: HTMLElement, buehne: HTMLElement): void {
    addEventListener('pointerdown', ({ pointerType }) => {
      if (pointerType === 'touch') {
        zeigeTouchtasten(true);
      }
    });
    buehne.addEventListener('pointerdown', ({ pointerId, clientX, clientY }) => {
      if (this.beiTipp === undefined) {
        this.stand.druecke(`finger${pointerId}`, 'springen');
      } else {
        this.beiTipp(clientX, clientY);
      }
    });
    leiste.addEventListener('pointerdown', (ereignis) => {
      leiste.setPointerCapture(ereignis.pointerId);
      this.#folgeFinger(ereignis);
    });
    leiste.addEventListener('pointermove', (ereignis) => {
      if (leiste.hasPointerCapture(ereignis.pointerId)) {
        this.#folgeFinger(ereignis);
      }
    });
    for (const ende of ['pointerup', 'pointercancel'] as const) {
      addEventListener(ende, ({ pointerId }) => {
        this.stand.lasseLos(`finger${pointerId}`);
        this.#markiere(pointerId, undefined);
      });
    }
  }

  /** Rutscht der Daumen von einer Taste auf die andere, gilt sofort die neue. */
  #folgeFinger({ pointerId, clientX, clientY }: PointerEvent): void {
    const getroffen = [...this.#tasten].find(([taste]) => {
      const { left, right, top, bottom } = taste.getBoundingClientRect();
      return clientX >= left && clientX <= right && clientY >= top && clientY <= bottom;
    });
    if (getroffen !== undefined) {
      const [taste, aktion] = getroffen;
      this.stand.druecke(`finger${pointerId}`, aktion);
      this.#markiere(pointerId, taste);
    }
  }

  #markiere(finger: number, gedrueckt: HTMLButtonElement | undefined): void {
    for (const taste of this.#tasten.keys()) {
      if (taste === gedrueckt) {
        taste.dataset['finger'] = String(finger);
      } else if (taste.dataset['finger'] === String(finger)) {
        delete taste.dataset['finger'];
      }
    }
  }

  #allesLos(): void {
    this.stand.lasseAllesLos();
    for (const taste of this.#tasten.keys()) {
      delete taste.dataset['finger'];
    }
  }

  #hoereAufTastatur(): void {
    addEventListener('keydown', (ereignis) => {
      const aktion = aktionZuTaste(ereignis.code);
      if (aktion === undefined || !this.#aktiv) {
        return;
      }
      ereignis.preventDefault();
      zeigeTouchtasten(false);
      if (aktion === 'springen' && ereignis.repeat) {
        // Eine noch gehaltene Taste darf nach Szenenwechsel oder Pause nichts Neues auslösen
        return;
      }
      if (aktion !== 'wechseln' && aktion !== 'pause') {
        this.stand.druecke(ereignis.code, aktion);
      } else if (!ereignis.repeat) {
        this.#befiehl(aktion);
      }
    });
    addEventListener('keyup', ({ code }) => this.stand.lasseLos(code));
  }
}
