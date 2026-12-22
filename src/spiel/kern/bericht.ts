import { anteilUeber, mittelwert, quantil } from './messreihe.ts';
import type { Messreihe } from './messreihe.ts';

/** Grenzwerte aus openspec: specs/darstellung, „60 Bilder pro Sekunde auf dem Referenzgerät“. */
const MIN_BILDRATE = 59.5;
const LANGES_BILD_MS = 20;
const MAX_ANTEIL_LANGE = 0.01;

export interface Bericht {
  readonly bilder: number;
  readonly bildrate: number;
  readonly anteilLange: number;
  readonly laengstesBildMs: number;
  /** Rechenzeit, die 95 % der Bilder nicht überschreiten. */
  readonly rechenzeitMs: number;
  readonly bestanden: boolean;
}

export function erstelleBericht(bildabstaende: Messreihe, rechenzeiten: Messreihe): Bericht {
  const abstaende = bildabstaende.sortiert();
  const mittel = mittelwert(abstaende);
  const bildrate = mittel === 0 ? 0 : 1000 / mittel;
  const anteilLange = anteilUeber(abstaende, LANGES_BILD_MS);
  return {
    bilder: bildabstaende.anzahl,
    bildrate,
    anteilLange,
    laengstesBildMs: quantil(abstaende, 1),
    rechenzeitMs: quantil(rechenzeiten.sortiert(), 0.95),
    bestanden: bildrate >= MIN_BILDRATE && anteilLange <= MAX_ANTEIL_LANGE,
  };
}
