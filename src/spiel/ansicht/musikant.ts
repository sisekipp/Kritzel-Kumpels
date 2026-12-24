import type { Playlist } from '../kern/musik/playlist.ts';
import { laengeS, schreibeAus, schreibeZaubertrommeln } from '../kern/musik/stueck.ts';
import type { Einsatz } from '../kern/musik/stueck.ts';
import { spieleEinsatz } from './instrumente.ts';

const VORAUS_S = 0.6;
const AUSKLANG_S = 0.35;
/** Kurze Stille vor einem neuen Lied. */
const ATEMPAUSE_S = 0.5;

interface Runde {
  readonly start: number;
  readonly laut: GainNode;
  readonly trommeln: GainNode;
  readonly melodie: Einsatz[];
  readonly schlaege: Einsatz[];
}

/** Spielt die Playlist des Ortes. Töne werden erst kurz vorher bestellt, damit Wechsel sofort gelingen. */
export class Musikant {
  readonly #ziel: AudioNode;
  readonly #playlist: Playlist;
  #runde: Runde | undefined;
  #naechsteRunde = 0;
  #zaubert = false;

  constructor(ziel: AudioNode, playlist: Playlist) {
    this.#ziel = ziel;
    this.#playlist = playlist;
  }

  /** Lässt das laufende Lied verklingen; gleich darauf beginnt, was die Playlist jetzt nennt. */
  brichAb(): void {
    const jetzt = this.#ziel.context.currentTime;
    if (this.#runde !== undefined) {
      const { laut } = this.#runde;
      laut.gain.setValueAtTime(1, jetzt);
      laut.gain.linearRampToValueAtTime(0, jetzt + AUSKLANG_S);
      this.#raeumeAb(this.#runde);
    }
    this.#runde = undefined;
    this.#naechsteRunde = jetzt + ATEMPAUSE_S;
  }

  /** Solange der Zauberstern wirkt, trommelt es dazu. */
  setzeZauber(an: boolean): void {
    this.#zaubert = an;
    this.#runde?.trommeln.gain.setTargetAtTime(Number(an), this.#ziel.context.currentTime, 0.05);
  }

  /** Regelmäßig aufrufen, öfter als `VORAUS_S`. */
  spieleWeiter(): void {
    const bis = this.#ziel.context.currentTime + VORAUS_S;
    this.#bestelle(bis);
    if (bis >= this.#naechsteRunde) {
      this.#beginneRunde();
      this.#bestelle(bis);
    }
  }

  #bestelle(bis: number): void {
    if (this.#runde === undefined) {
      return;
    }
    const { start, laut, trommeln, melodie, schlaege } = this.#runde;
    for (const [noten, ziel] of [
      [melodie, laut],
      [schlaege, trommeln],
    ] as const) {
      while (start + (noten[0]?.beginnS ?? Infinity) < bis) {
        const einsatz = noten.shift();
        if (einsatz !== undefined) {
          spieleEinsatz(ziel, einsatz, start);
        }
      }
    }
  }

  #beginneRunde(): void {
    const { context } = this.#ziel;
    if (this.#runde !== undefined) {
      this.#raeumeAb(this.#runde);
    }
    const stueck = this.#playlist.naechsteRunde();
    const start = Math.max(this.#naechsteRunde, context.currentTime + 0.05);
    const laut = new GainNode(context, { gain: 1 });
    const trommeln = new GainNode(context, { gain: Number(this.#zaubert) });
    trommeln.connect(laut).connect(this.#ziel);
    const melodie = schreibeAus(stueck).sort((a, b) => a.beginnS - b.beginnS);
    this.#runde = { start, laut, trommeln, melodie, schlaege: schreibeZaubertrommeln(stueck) };
    this.#naechsteRunde = start + laengeS(stueck);
  }

  /** Trennt alte Knoten, sobald ihre letzten Töne verklungen sind. */
  #raeumeAb({ laut }: Runde): void {
    setTimeout(() => laut.disconnect(), 4000);
  }
}
