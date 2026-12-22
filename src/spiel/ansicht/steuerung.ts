import { aktionZuTaste, Tastenstand } from '../kern/eingabe.ts';
import type { Aktion } from '../kern/eingabe.ts';

const PFEIL = 'M10 50 L52 12 L52 34 L90 34 L90 66 L52 66 L52 88 Z';

function baueTaste(aktion: Aktion, name: string, drehung: number): HTMLButtonElement {
  const taste = document.createElement('button');
  taste.type = 'button';
  taste.tabIndex = -1;
  taste.dataset['aktion'] = aktion;
  taste.ariaLabel = name;
  taste.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${PFEIL}" transform="rotate(${drehung} 50 50)"/></svg>`;
  return taste;
}

function zeigeTouchtasten(sichtbar: boolean): void {
  document.documentElement.dataset['bedienung'] = sichtbar ? 'touch' : 'tastatur';
}

/** Bildschirmtasten für zwei Daumen, dazu Tastatur. Ein Tipp ins Bild lässt die Figur ebenfalls springen. */
export class Steuerung {
  readonly stand = new Tastenstand();
  readonly #tasten: readonly HTMLButtonElement[];

  constructor(buehne: HTMLElement) {
    this.#tasten = [
      baueTaste('links', 'Nach links laufen', 0),
      baueTaste('rechts', 'Nach rechts laufen', 180),
      baueTaste('springen', 'Springen', 90),
    ];
    const leiste = document.createElement('div');
    leiste.className = 'steuerung';
    leiste.append(...this.#tasten);
    document.body.append(leiste);
    zeigeTouchtasten(matchMedia('(any-pointer: coarse)').matches);
    this.#hoereAufFinger(leiste, buehne);
    this.#hoereAufTastatur();
    addEventListener('blur', () => this.#allesLos());
    addEventListener('contextmenu', (ereignis) => ereignis.preventDefault());
  }

  #hoereAufFinger(leiste: HTMLElement, buehne: HTMLElement): void {
    addEventListener('pointerdown', ({ pointerType }) => {
      if (pointerType === 'touch') {
        zeigeTouchtasten(true);
      }
    });
    buehne.addEventListener('pointerdown', ({ pointerId }) => {
      this.stand.druecke(`finger${pointerId}`, 'springen');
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
    const getroffen = this.#tasten.find((taste) => {
      const { left, right, top, bottom } = taste.getBoundingClientRect();
      return clientX >= left && clientX <= right && clientY >= top && clientY <= bottom;
    });
    const aktion = (['links', 'rechts', 'springen'] as const).find(
      (name) => name === getroffen?.dataset['aktion'],
    );
    if (aktion !== undefined) {
      this.stand.druecke(`finger${pointerId}`, aktion);
      this.#markiere(pointerId, getroffen);
    }
  }

  #markiere(finger: number, gedrueckt: HTMLButtonElement | undefined): void {
    for (const taste of this.#tasten) {
      if (taste === gedrueckt) {
        taste.dataset['finger'] = String(finger);
      } else if (taste.dataset['finger'] === String(finger)) {
        delete taste.dataset['finger'];
      }
    }
  }

  #allesLos(): void {
    this.stand.lasseAllesLos();
    for (const taste of this.#tasten) {
      delete taste.dataset['finger'];
    }
  }

  #hoereAufTastatur(): void {
    addEventListener('keydown', (ereignis) => {
      const aktion = aktionZuTaste(ereignis.code);
      if (aktion === undefined) {
        return;
      }
      ereignis.preventDefault();
      zeigeTouchtasten(false);
      this.stand.druecke(ereignis.code, aktion);
    });
    addEventListener('keyup', ({ code }) => this.stand.lasseLos(code));
  }
}
