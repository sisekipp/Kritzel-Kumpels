import type { Eingabe } from '../eingabe.ts';
import type { Koerper } from '../koerperzustand.ts';
import { erhole, verbrauche } from './flugkraft.ts';

const FLUGTEMPO = 420;
const GLEITTEMPO = -150;

/** Gedrückt halten lässt den Superhund steigen, danach gleitet er sanft zu Boden. */
export function fliege(koerper: Koerper, { einsatz }: Eingabe): Koerper {
  if (einsatz && koerper.flugkraft > 0) {
    const flugkraft = verbrauche(koerper.flugkraft);
    return { ...koerper, steigen: FLUGTEMPO, flugkraft, einsatz: true, luftschritte: Infinity };
  }
  if (koerper.amBoden) {
    return { ...koerper, flugkraft: erhole(koerper.flugkraft), einsatz: false };
  }
  const gleitet = koerper.flugkraft === 0;
  const steigen = gleitet ? Math.max(GLEITTEMPO, koerper.steigen) : koerper.steigen;
  return { ...koerper, steigen, einsatz: gleitet };
}
