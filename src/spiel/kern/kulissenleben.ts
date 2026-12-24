import { WELTHOEHE } from './leinwand.ts';
import type { Punkt } from './welt.ts';

/** Etwas, das sich hinten in der Kulisse von selbst bewegt und nur zum Anschauen da ist. */
export interface Lebewesen {
  /** Welches Bild zu sehen ist. */
  readonly bild: string;
  readonly art: 'zieht' | 'steigt' | 'springt' | 'schaukelt';
  /** Abstand vom oberen Bildrand. */
  readonly hoehe: number;
  /** Nach so vielen Welteinheiten kommt das nächste von derselben Art. */
  readonly weite: number;
  /** Sekunden für einen Durchlauf seiner Bewegung. */
  readonly dauer: number;
  readonly mass: number;
}

export interface Lebenslage extends Punkt {
  readonly drehung: number;
}

/** So weit außerhalb des Bilds taucht es auf und verschwindet es wieder. */
const RAND = 220;
/** Anteil der Kamerabewegung, wie bei der Ebene dahinter. */
const TEMPO = 0.5;
const SPRUNGHOEHE = 130;

const rest = (wert: number, teiler: number): number => ((wert % teiler) + teiler) % teiler;

/** Eigene Bewegung um den Platz herum, gemessen in Bildrichtung nach unten. */
function bewege({ art, hoehe, dauer }: Lebewesen, sekunden: number, takt: number): Lebenslage {
  const runde = sekunden / dauer + takt;
  switch (art) {
    case 'zieht':
      return { x: 0, y: hoehe + Math.sin(sekunden * 1.7 + takt * 6) * 16, drehung: 0 };
    case 'steigt':
      return {
        x: Math.sin(sekunden * 0.8 + takt * 6) * 36,
        y: WELTHOEHE - rest(runde, 1) * (WELTHOEHE + 2 * RAND) + RAND,
        drehung: Math.sin(sekunden * 0.8 + takt * 6) * 0.1,
      };
    case 'springt': {
      // Die halbe Zeit steht es, die andere Hälfte ist es in der Luft
      const anteil = Math.max(0, rest(runde, 1) * 2 - 1);
      return {
        x: 0,
        y: hoehe - 4 * anteil * (1 - anteil) * SPRUNGHOEHE,
        drehung: Math.sin(anteil * 2 * Math.PI) * 0.12,
      };
    }
    default:
      return { x: 0, y: hoehe, drehung: Math.sin(runde * 2 * Math.PI) * 0.34 };
  }
}

/** Ort auf dem Bildschirm. `nummer` versetzt Lebewesen gegeneinander, damit nichts im Takt läuft. */
export function findeLebenslage(
  leben: Lebewesen,
  nummer: number,
  { sekunden, kameraX, sichtbreite }: { sekunden: number; kameraX: number; sichtbreite: number },
): Lebenslage {
  const takt = (nummer * 0.37) % 1;
  const runde = Math.max(leben.weite, sichtbreite + 2 * RAND);
  const gezogen = leben.art === 'zieht' ? (sekunden / leben.dauer) * runde : 0;
  const lage = bewege(leben, sekunden, takt);
  const platz = takt * runde + gezogen - kameraX * TEMPO;
  return { ...lage, x: rest(platz + RAND, runde) - RAND + lage.x };
}
