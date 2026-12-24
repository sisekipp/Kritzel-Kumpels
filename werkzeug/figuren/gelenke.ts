import { readFile } from 'node:fs/promises';
import type { Gliedrolle } from '../../src/spiel/kern/puppe/glieder.ts';

/** Punkt in Prozent der Zeichnung, gezählt von links oben. */
type Ecke = readonly [number, number];

export interface Gelenk {
  readonly rolle: Gliedrolle;
  /** Umriss des Glieds auf der Zeichnung. */
  readonly ecken: readonly Ecke[];
  readonly drehpunkt: Ecke;
  /** Bis zu dieser Höhe bleibt das Glied auch am Rumpf, damit beim Bewegen nichts klafft. */
  readonly kante?: number;
  /** Unter dem Glied klebt weißes Papier statt eines Lochs. */
  readonly grund?: boolean;
  /** Trägt etwas, das auf dem Boden steht, und bewegt sich deshalb nur wenig. */
  readonly schwer?: boolean;
}

export interface Figurgelenke {
  readonly teile: readonly Gelenk[];
  readonly auge?: { readonly x: number; readonly y: number; readonly radius: number };
  /** Grenzt den Rumpf ein, wenn das Foto viel Papier drumherum zeigt. */
  readonly rumpf?: readonly Ecke[];
  /** Papierreste, die wegfallen. */
  readonly weg?: readonly (readonly Ecke[])[];
}

/** Wo jede Zeichnung Arme, Beine und Kopf hat, steht von Hand vermessen in dieser Datei. */
export async function ladeGelenke(pfad: string): Promise<ReadonlyMap<string, Figurgelenke>> {
  const daten: Record<string, Figurgelenke> = JSON.parse(await readFile(pfad, 'utf8'));
  return new Map(Object.entries(daten));
}
