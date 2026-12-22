import type { Tonwahl } from '../kern/ablage.ts';
import { BASS, laengeS, legeZeitenFest, MELODIE } from '../kern/melodie.ts';
import type { Geraeusch, Klangquelle } from './geraeusch.ts';
import { erzeugeGeraeusch, erzeugeTon } from './klangerzeuger.ts';

const VORAUS_S = 0.4;
const TAKTGEBER_MS = 150;
const MUSIK = { laut: 0.05, bass: 0.07 } as const;

/** Musik und Geräusche, vollständig im Browser erzeugt. Beides lässt sich getrennt abschalten. */
export class Klang implements Klangquelle {
  readonly #melodie = legeZeitenFest(MELODIE);
  readonly #bass = legeZeitenFest(BASS);
  #wahl: Tonwahl;
  #geraet: AudioContext | undefined;
  #musik: GainNode | undefined;
  #naechsteRunde = 0;
  #haelt = false;

  constructor(wahl: Tonwahl) {
    this.#wahl = wahl;
    // Browser erlauben Ton erst nach einer Berührung oder einem Tastendruck
    for (const anlass of ['pointerup', 'touchend', 'keydown'] as const) {
      addEventListener(anlass, () => this.#wecke());
    }
  }

  get wahl(): Tonwahl {
    return this.#wahl;
  }

  set wahl(wahl: Tonwahl) {
    this.#wahl = wahl;
    this.#passeMusikAn();
  }

  /** In der Pause schweigt alles. */
  halte(haelt: boolean): void {
    this.#haelt = haelt;
    if (haelt) {
      void this.#geraet?.suspend();
    } else {
      void this.#geraet?.resume();
    }
  }

  spiele(geraeusch: Geraeusch): void {
    if (this.#wahl.geraeusche && this.#geraet?.state === 'running') {
      erzeugeGeraeusch(this.#geraet, geraeusch);
    }
  }

  #wecke(): void {
    if (this.#geraet === undefined) {
      this.#geraet = new AudioContext();
      this.#musik = this.#geraet.createGain();
      this.#musik.connect(this.#geraet.destination);
      this.#passeMusikAn();
      setInterval(() => this.#planeMusik(), TAKTGEBER_MS);
    }
    if (!this.#haelt && this.#geraet.state !== 'running') {
      void this.#geraet.resume();
    }
  }

  #passeMusikAn(): void {
    if (this.#musik !== undefined) {
      this.#musik.gain.value = this.#wahl.musik ? 1 : 0;
    }
  }

  /** Legt die nächste Wiederholung bereit, kurz bevor die laufende endet. */
  #planeMusik(): void {
    const [geraet, ziel] = [this.#geraet, this.#musik];
    if (geraet?.state !== 'running' || ziel === undefined) {
      return;
    }
    if (geraet.currentTime + VORAUS_S < this.#naechsteRunde) {
      return;
    }
    const start = Math.max(this.#naechsteRunde, geraet.currentTime + 0.05);
    this.#naechsteRunde = start + laengeS(MELODIE);
    for (const { frequenz, beginnS, dauerS } of this.#melodie) {
      const ton = { form: 'triangle', von: frequenz, laut: MUSIK.laut } as const;
      erzeugeTon(ziel, { ...ton, beginn: start + beginnS, dauer: dauerS * 0.9 });
    }
    for (const { frequenz, beginnS, dauerS } of this.#bass) {
      const ton = { form: 'sine', von: frequenz, laut: MUSIK.bass } as const;
      erzeugeTon(ziel, { ...ton, beginn: start + beginnS, dauer: dauerS * 0.5 });
    }
  }
}
