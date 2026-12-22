import type { Figurkennung } from '../../protokoll/figuren.ts';
import type { Muellhaufen } from './faehigkeiten/aufraeumen.ts';
import type { Kasten, Punkt, Welt } from './welt.ts';

interface Fundort extends Punkt {
  readonly id: string;
}

interface Versteck extends Punkt {
  readonly kennung: Figurkennung;
}

interface Deko extends Punkt {
  readonly bild: string;
}

/** Ein geprüftes Level. Alle Kennungen kommen aus der Karte und bleiben zwischen Durchgängen gleich. */
export interface Level {
  readonly welt: Welt;
  readonly boden: readonly Kasten[];
  readonly kisten: readonly Kasten[];
  readonly muell: readonly Muellhaufen[];
  readonly gefahren: readonly Kasten[];
  readonly stifte: readonly Fundort[];
  readonly verstecke: readonly Versteck[];
  readonly ruecksetzpunkte: readonly Fundort[];
  readonly deko: readonly Deko[];
  readonly start: Punkt;
  readonly ziel: Punkt;
}

export type Ereignis =
  | { readonly art: 'stift'; readonly id: string }
  | { readonly art: 'fund'; readonly id: Figurkennung }
  | { readonly art: 'geraeumt'; readonly id: string }
  | { readonly art: 'ziel' };

/** Gemeinsamer Zustand des Levels. Wer welche Figur steuert, steht hier absichtlich nicht. */
export interface Levelzustand {
  readonly stifte: ReadonlySet<string>;
  readonly funde: ReadonlySet<Figurkennung>;
  readonly geraeumt: ReadonlySet<string>;
  readonly geschafft: boolean;
}

export function beginneLevel(bekannteFiguren: readonly Figurkennung[] = []): Levelzustand {
  return {
    stifte: new Set(),
    funde: new Set(bekannteFiguren),
    geraeumt: new Set(),
    geschafft: false,
  };
}

function istBekannt(zustand: Levelzustand, ereignis: Ereignis): boolean {
  switch (ereignis.art) {
    case 'stift':
      return zustand.stifte.has(ereignis.id);
    case 'fund':
      return zustand.funde.has(ereignis.id);
    case 'geraeumt':
      return zustand.geraeumt.has(ereignis.id);
    default:
      return zustand.geschafft;
  }
}

function ergaenze(zustand: Levelzustand, ereignis: Ereignis): Levelzustand {
  switch (ereignis.art) {
    case 'stift':
      return { ...zustand, stifte: new Set([...zustand.stifte, ereignis.id]) };
    case 'fund':
      return { ...zustand, funde: new Set([...zustand.funde, ereignis.id]) };
    case 'geraeumt':
      return { ...zustand, geraeumt: new Set([...zustand.geraeumt, ereignis.id]) };
    default:
      return { ...zustand, geschafft: true };
  }
}

/** Doppelt gemeldete Ereignisse ändern nichts; dann kommt derselbe Zustand zurück. */
export function wendeAn(zustand: Levelzustand, ereignis: Ereignis): Levelzustand {
  return istBekannt(zustand, ereignis) ? zustand : ergaenze(zustand, ereignis);
}

/** Die Welt samt allen Müllhaufen, die noch im Weg liegen. */
export function begehbareWelt({ welt, muell }: Level, { geraeumt }: Levelzustand): Welt {
  const imWeg = muell.filter(({ id }) => !geraeumt.has(id)).map(({ flaeche }) => flaeche);
  return imWeg.length === 0 ? welt : { ...welt, kaesten: [...welt.kaesten, ...imWeg] };
}
