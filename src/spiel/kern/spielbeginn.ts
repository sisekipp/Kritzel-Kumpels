import { findeLevel, LEVELVERZEICHNIS } from './levelverzeichnis.ts';
import type { Leveleintrag } from './levelverzeichnis.ts';

/** Zusätze in der Adresse, mit denen Messläufe und Tests an einer bestimmten Stelle beginnen. */
export interface Spielbeginn {
  /** Misst im echten Level statt in der Belastungsszene, z. B. `?messung=1&level=3`. */
  readonly imLevel: boolean;
  /** Das genannte Level, sonst das erste. */
  readonly eintrag: Leveleintrag;
  /** Startet bei dieser x-Koordinate, z. B. `?ort=9600`. */
  readonly ort: number | undefined;
}

export function leseSpielbeginn(adresszusatz: string): Spielbeginn {
  const werte = new URLSearchParams(adresszusatz);
  const ort = Number(werte.get('ort'));
  const genannt = findeLevel(Number(werte.get('level')));
  return {
    imLevel: genannt !== undefined,
    eintrag: genannt ?? LEVELVERZEICHNIS[0],
    ort: ort > 0 ? ort : undefined,
  };
}
