import type { Figurkennung } from '../../../protokoll/figuren.ts';
import type { Eingabe } from '../eingabe.ts';
import { figurdaten } from '../figurendaten.ts';
import type { Faehigkeit } from '../figurendaten.ts';
import type { Koerper } from '../koerperzustand.ts';
import { ueberschneiden, umriss } from '../welt.ts';
import type { Kasten } from '../welt.ts';

export const HINDERNISARTEN = ['muell', 'feuer', 'schlaefer', 'bauplatz'] as const;
export type Hindernisart = (typeof HINDERNISARTEN)[number];

/** Dafür braucht es eine bestimmte Figur. Am Bauplatz fehlt etwas, alles andere steht im Weg. */
export interface Hindernis {
  readonly id: string;
  readonly art: Hindernisart;
  readonly flaeche: Kasten;
}

interface Koennen {
  readonly art: Hindernisart;
  readonly weite: number;
}

/** Wer was beseitigt und wie weit es reicht. */
const KOENNEN: Partial<Record<Faehigkeit, Koennen>> = {
  aufraeumen: { art: 'muell', weite: 70 },
  loeschen: { art: 'feuer', weite: 300 },
  wecken: { art: 'schlaefer', weite: 340 },
  bauen: { art: 'bauplatz', weite: 170 },
};
export function kannBeseitigen(kennung: Figurkennung, art: Hindernisart): boolean {
  const { faehigkeit } = figurdaten(kennung);
  return faehigkeit !== undefined && KOENNEN[faehigkeit]?.art === art;
}

/** Bauplätze liegen auf Höhe der Füße, daher reicht der Griff ein Stück tiefer. */
const TIEFE = 60;

/** Kennungen der Hindernisse, um die sich die Figur gerade vor sich kümmert. */
export function beseitige(
  koerper: Koerper,
  { einsatz }: Eingabe,
  hindernisse: readonly Hindernis[],
): string[] {
  const daten = figurdaten(koerper.kennung);
  const koennen = daten.faehigkeit && KOENNEN[daten.faehigkeit];
  if (koennen === undefined || !einsatz) {
    return [];
  }
  const { links, rechts, unten, oben } = umriss(koerper, daten);
  const vorne = {
    links: koerper.blick < 0 ? links - koennen.weite : links,
    rechts: koerper.blick > 0 ? rechts + koennen.weite : rechts,
    unten: unten - TIEFE,
    oben,
  };
  return hindernisse
    .filter(({ art, flaeche }) => art === koennen.art && ueberschneiden(flaeche, vorne))
    .map(({ id }) => id);
}
