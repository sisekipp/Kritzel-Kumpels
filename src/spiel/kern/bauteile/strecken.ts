import type { Figurkennung } from '../../../protokoll/figuren.ts';
import type { Eingabe } from '../eingabe.ts';
import type { Kasten, Punkt } from '../welt.ts';

/**
 * Auf einer Wunderstrecke gelten für ein Stück des Levels andere Regeln: Die Figur saust von
 * selbst, fliegt mit jedem Tippen ein Stück höher, hüpft ohne Pause, oder das Licht geht aus.
 */
export type Streckenart = 'sausen' | 'fliegen' | 'huepfen' | 'dunkel';

export interface Wunderstrecke {
  readonly id: string;
  readonly art: Streckenart;
  readonly flaeche: Kasten;
}

/** Verlaufenes Küken. Sind alle einer Gruppe gefunden, geht deren Gatter auf. */
interface Kueken extends Punkt {
  readonly id: string;
  readonly gruppe: string;
}

/** Was den ganzen Weg zum Ziel verändert. */
export interface Spielart {
  readonly strecken: readonly Wunderstrecke[];
  readonly kueken: readonly Kueken[];
  /** Läuft um die Wette mit zum Ziel. */
  readonly wettlauf?: Figurkennung;
}

export const KEINE_SPIELART: Spielart = { strecken: [], kueken: [] };

/** Es zählt nur, wie weit die Figur ist. Darüber hinweg führt kein Weg an der Strecke vorbei. */
export function findeStrecke(
  strecken: readonly Wunderstrecke[],
  x: number,
): Wunderstrecke | undefined {
  return strecken.find(({ flaeche: { links, rechts } }) => x >= links && x < rechts);
}

interface Regeln {
  readonly eingabe: Eingabe;
  /** Jeder Boden federt. */
  readonly huepft: boolean;
}

/** Was die Strecke aus den Tasten macht. Wer saust, läuft von selbst; zurück geht es weiter links. */
export function gehorche(strecken: readonly Wunderstrecke[], x: number, eingabe: Eingabe): Regeln {
  const art = findeStrecke(strecken, x)?.art;
  const saust = art === 'sausen' && eingabe.laufen === 0;
  return { eingabe: saust ? { ...eingabe, laufen: 1 } : eingabe, huepft: art === 'huepfen' };
}
