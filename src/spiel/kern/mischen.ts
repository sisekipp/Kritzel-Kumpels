import type { Figurzustand } from '../../protokoll/nachrichten.ts';

export function mische(von: number, bis: number, anteil: number): number {
  return von * (1 - anteil) + bis * anteil;
}

export function mischeZustand(von: Figurzustand, bis: Figurzustand, anteil: number): Figurzustand {
  return {
    x: mische(von.x, bis.x, anteil),
    y: mische(von.y, bis.y, anteil),
    blick: bis.blick,
  };
}
