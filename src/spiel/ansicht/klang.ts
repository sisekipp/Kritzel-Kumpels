import type { Tonwahl } from '../kern/ablage.ts';
import type { Spielort } from '../kern/musik/lieder.ts';
import { Playlist } from '../kern/musik/playlist.ts';
import type { Geraeusch, Klangquelle } from './geraeusch.ts';
import { erzeugeGeraeusch, erzeugeTastenton } from './klangerzeuger.ts';
import { Musikant } from './musikant.ts';

const TAKTGEBER_MS = 150;

interface Anlage {
  readonly geraet: AudioContext;
  readonly musik: GainNode;
  readonly musikant: Musikant;
}

/** Musik und Geräusche, vollständig im Browser erzeugt. Beides lässt sich getrennt abschalten. */
export class Klang implements Klangquelle {
  readonly #playlist = new Playlist();
  #wahl: Tonwahl;
  #anlage: Anlage | undefined;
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

  /** Titel des Liedes, das gerade läuft oder als Nächstes beginnt. */
  get liedtitel(): string {
    return this.#playlist.aktuelles.titel;
  }

  /** Jeder Ort hat seine eigenen Lieder. */
  geheNach(ort: Spielort): void {
    if (this.#playlist.geheNach(ort)) {
      this.#anlage?.musikant.brichAb();
    }
  }

  /** Ergebnis ist der Titel des nächsten Liedes. */
  ueberspringeLied(): string {
    this.#playlist.ueberspringe();
    this.#anlage?.musikant.brichAb();
    return this.liedtitel;
  }

  setzeZauber(an: boolean): void {
    this.#anlage?.musikant.setzeZauber(an);
  }

  /** In der Pause schweigt alles. */
  halte(haelt: boolean): void {
    this.#haelt = haelt;
    if (haelt) {
      void this.#anlage?.geraet.suspend();
    } else {
      void this.#anlage?.geraet.resume();
    }
  }

  spiele(geraeusch: Geraeusch): void {
    if (this.#wahl.geraeusche && this.#anlage?.geraet.state === 'running') {
      erzeugeGeraeusch(this.#anlage.geraet, geraeusch);
    }
  }

  spieleTon(stufe: number): void {
    if (this.#wahl.geraeusche && this.#anlage?.geraet.state === 'running') {
      erzeugeTastenton(this.#anlage.geraet, stufe);
    }
  }

  #wecke(): void {
    this.#anlage ??= this.#baueAnlage();
    const { geraet } = this.#anlage;
    if (!this.#haelt && geraet.state !== 'running') {
      void geraet.resume();
    }
  }

  #baueAnlage(): Anlage {
    const geraet = new AudioContext();
    const musik = new GainNode(geraet, { gain: Number(this.#wahl.musik) });
    musik.connect(geraet.destination);
    const musikant = new Musikant(musik, this.#playlist);
    setInterval(() => {
      if (geraet.state === 'running') {
        musikant.spieleWeiter();
      }
    }, TAKTGEBER_MS);
    return { geraet, musik, musikant };
  }

  #passeMusikAn(): void {
    if (this.#anlage !== undefined) {
      this.#anlage.musik.gain.value = Number(this.#wahl.musik);
    }
  }
}
