import type { Eingabe } from '../eingabe.ts';
import type { Koerper } from '../koerperzustand.ts';

const LUFTSPRUNGTEMPO = 1150;

/** Ein einziger Zusatzsprung je Flug. Sprung- und Fähigkeitstaste wirken dabei gleich. */
export function springeDoppelt(koerper: Koerper, { springt, einsatzNeu }: Eingabe): Koerper {
  if (koerper.amBoden || !koerper.luftsprungFrei || !(springt || einsatzNeu)) {
    return { ...koerper, einsatz: false };
  }
  return {
    ...koerper,
    steigen: LUFTSPRUNGTEMPO,
    luftsprungFrei: false,
    sprungwunsch: 0,
    einsatz: true,
  };
}
