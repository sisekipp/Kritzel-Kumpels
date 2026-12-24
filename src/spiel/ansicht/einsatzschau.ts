import type { Figurkennung } from '../../protokoll/figuren.ts';
import type { Auftritt } from '../kern/antrieb.ts';
import type { Akrobatik } from '../kern/akrobatik.ts';
import type { Effekte } from './effekte.ts';
import type { Klangquelle } from './geraeusch.ts';

interface Mittel {
  readonly akrobatik: Akrobatik;
  readonly effekte: Effekte;
  readonly klang: Klangquelle;
}

interface Vorfuehrung {
  /** Beim Drücken der Taste. */
  readonly beginne?: (mittel: Mittel, wer: Auftritt) => void;
  /** Alle so viele Schritte, solange die Taste gehalten wird. */
  readonly takt?: number;
  readonly wiederhole?: (mittel: Mittel, wer: Auftritt, runde: number) => void;
}

/** Kleines Gitarrensolo auf der Tonleiter. */
const RIFF = [1, 3, 5, 6, 8, 6, 5, 3];

/** Was man sieht und hört, wenn eine Figur ihre Fähigkeit einsetzt. */
const VORFUEHRUNGEN: Partial<Record<Figurkennung, Vorfuehrung>> = {
  pupsmann: {
    beginne: ({ klang, effekte, akrobatik }, wer) => {
      klang.spiele('pups');
      effekte.pupse(wer);
      akrobatik.schlageSalto();
    },
  },
  feuerwehrmann: {
    beginne: ({ klang }) => klang.spiele('platsch'),
    takt: 2,
    wiederhole: ({ effekte }, wer) => effekte.spritzeVoraus(wer),
  },
  rockstar: {
    takt: 11,
    wiederhole: ({ effekte, klang }, wer, runde) => {
      klang.spieleTon(RIFF[runde % RIFF.length] ?? 1);
      effekte.lasseKlingen(wer, runde);
    },
  },
  bauarbeiter: {
    takt: 16,
    wiederhole: ({ effekte, klang }, wer) => {
      klang.spiele('hammer');
      effekte.staube({ x: wer.x + wer.blick * 70, y: wer.y });
    },
  },
  ritter: {
    beginne: ({ effekte, klang }, wer) => {
      klang.spiele('schild');
      effekte.funkle({ x: wer.x + wer.blick * 50, y: wer.y + 100 });
    },
  },
  dackel: { beginne: ({ klang }) => klang.spiele('wuff') },
  muellmann: {
    takt: 12,
    wiederhole: ({ effekte }, wer) => effekte.staube({ x: wer.x + wer.blick * 60, y: wer.y }),
  },
};

export class Einsatzschau {
  readonly #mittel: Mittel;
  #seit = 0;

  constructor(mittel: Mittel) {
    this.#mittel = mittel;
  }

  /** Einmal je Zeitschritt. */
  folge(vorher: Auftritt, jetzt: Auftritt): void {
    if (!jetzt.einsatz || !jetzt.sichtbar) {
      return;
    }
    if (!vorher.einsatz || vorher.kennung !== jetzt.kennung) {
      this.#seit = 0;
    }
    this.#fuehreVor(jetzt, VORFUEHRUNGEN[jetzt.kennung] ?? {});
    this.#seit += 1;
  }

  #fuehreVor(wer: Auftritt, { beginne, takt = 1, wiederhole }: Vorfuehrung): void {
    if (this.#seit === 0) {
      beginne?.(this.#mittel, wer);
    }
    if (this.#seit % takt === 0) {
      wiederhole?.(this.#mittel, wer, this.#seit / takt);
    }
  }
}
