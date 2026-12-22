import type { Figurzustand } from '../../protokoll/nachrichten.ts';

export function mische(von: number, bis: number, anteil: number): number {
  return von * (1 - anteil) + bis * anteil;
}

/** Mischt nur den Ort; alles andere gilt sofort so wie im späteren Zustand. */
export function mischeZustand<Zustand extends Figurzustand>(
  von: Zustand,
  bis: Zustand,
  anteil: number,
): Zustand {
  return {
    ...bis,
    x: mische(von.x, bis.x, anteil),
    y: mische(von.y, bis.y, anteil),
  };
}
