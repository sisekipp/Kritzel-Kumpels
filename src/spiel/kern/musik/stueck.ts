import { frequenz, halbtoene, leseTakte } from './noten.ts';
import type { Note, Skala } from './noten.ts';

export type Instrument =
  | 'floete'
  | 'glocke'
  | 'zupf'
  | 'orgel'
  | 'blech'
  | 'bass'
  | 'trommel'
  | 'rassel';

type Begleitung = 'hops' | 'walzer' | 'wogen' | 'schritt';

/** Ein eigenes kleines Lied in Kurzschrift. Bass und Begleitung entstehen aus den Akkorden. */
export interface Stueck {
  readonly titel: string;
  /** Dauer eines Achtels in Sekunden. */
  readonly tempo: number;
  /** Halbtöne, um die das ganze Lied höher liegt. */
  readonly tonart: number;
  readonly skala: Skala;
  readonly klang: Instrument;
  readonly begleitung: Begleitung;
  /** Grundstufe des Akkords je Takt. */
  readonly akkorde: readonly number[];
  readonly melodie: string;
}

export interface Einsatz {
  readonly klang: Instrument;
  readonly frequenz: number;
  readonly beginnS: number;
  readonly dauerS: number;
  readonly laut: number;
}

/** Ein Schlag der Begleitung: wann im Takt, welcher Ton des Akkords und wie lange. */
type Schlag = readonly [achtel: number, ton: 'bass' | 'quinte' | 'akkord', dauer: number];

const MUSTER: Readonly<Record<Begleitung, readonly Schlag[]>> = {
  hops: [
    [0, 'bass', 2],
    [2, 'akkord', 1],
    [4, 'quinte', 2],
    [6, 'akkord', 1],
  ],
  walzer: [
    [0, 'bass', 2],
    [2, 'akkord', 1],
    [4, 'akkord', 1],
  ],
  wogen: [
    [0, 'bass', 4],
    [0, 'akkord', 4],
    [4, 'quinte', 2],
  ],
  schritt: [
    [0, 'bass', 3],
    [3, 'akkord', 1],
    [4, 'quinte', 2],
    [7, 'akkord', 1],
  ],
};

const LAUT = { melodie: 1, bass: 1.1, akkord: 0.28, trommel: 0.8 } as const;

/** Grundton, Terz und Quinte des Akkords als Stufen der Tonleiter. */
export const dreiklang = (grundstufe: number): readonly [number, number, number] => [
  grundstufe,
  grundstufe + 2,
  grundstufe + 4,
];

const taktlaenge = (noten: readonly Note[]) =>
  noten.reduce((summe, { achtel }) => summe + achtel, 0);

export function laengeS({ melodie, tempo }: Stueck): number {
  return leseTakte(melodie).reduce((summe, takt) => summe + taktlaenge(takt), 0) * tempo;
}

/** Baut Einsätze eines Taktes; `beginn` und Dauer zählen in Achteln. */
class Taktschreiber {
  readonly #stueck: Stueck;
  readonly #beginn: number;

  constructor(stueck: Stueck, beginn: number) {
    this.#stueck = stueck;
    this.#beginn = beginn;
  }

  setze(
    klang: Instrument,
    { stufe, oktave = 0 }: { stufe: number; oktave?: number },
    [achtel, dauer, laut]: readonly [number, number, number],
  ): Einsatz {
    const { tempo, tonart, skala } = this.#stueck;
    return {
      klang,
      frequenz: frequenz(halbtoene(stufe, skala) + tonart + oktave * 12),
      beginnS: (this.#beginn + achtel) * tempo,
      dauerS: dauer * tempo,
      laut,
    };
  }
}

function schreibeMelodie(schreiber: Taktschreiber, noten: readonly Note[], klang: Instrument) {
  let achtel = 0;
  return noten.flatMap(({ stufe, achtel: dauer }) => {
    const beginn = achtel;
    achtel += dauer;
    return stufe === undefined
      ? []
      : [schreiber.setze(klang, { stufe }, [beginn, dauer, LAUT.melodie])];
  });
}

function schreibeBegleitung(
  schreiber: Taktschreiber,
  akkord: number,
  muster: readonly Schlag[],
): Einsatz[] {
  const [grund, , quinte] = dreiklang(akkord);
  return muster.flatMap(([achtel, ton, dauer]) =>
    ton === 'akkord'
      ? dreiklang(akkord).map((stufe) =>
          schreiber.setze('zupf', { stufe, oktave: -1 }, [achtel, dauer, LAUT.akkord]),
        )
      : [
          schreiber.setze('bass', { stufe: ton === 'bass' ? grund : quinte, oktave: -2 }, [
            achtel,
            dauer,
            LAUT.bass,
          ]),
        ],
  );
}

/** Alle Töne eines Durchlaufs, von vorne nach hinten Takt für Takt. */
export function schreibeAus(stueck: Stueck): Einsatz[] {
  let beginn = 0;
  return leseTakte(stueck.melodie).flatMap((noten, i) => {
    const schreiber = new Taktschreiber(stueck, beginn);
    beginn += taktlaenge(noten);
    const muster = MUSTER[stueck.begleitung];
    return schreibeMelodie(schreiber, noten, stueck.klang).concat(
      schreibeBegleitung(schreiber, stueck.akkorde[i] ?? 1, muster),
    );
  });
}

/** Trommeln, die nur zu hören sind, solange der Zauberstern wirkt. */
export function schreibeZaubertrommeln(stueck: Stueck): Einsatz[] {
  const achtel = Math.round(laengeS(stueck) / stueck.tempo);
  const schreiber = new Taktschreiber(stueck, 0);
  return Array.from({ length: achtel }, (_, i) =>
    schreiber.setze(i % 4 === 0 ? 'trommel' : 'rassel', { stufe: 1, oktave: -1 }, [
      i,
      0.5,
      i % 2 === 0 ? LAUT.trommel : LAUT.trommel / 2,
    ]),
  );
}
