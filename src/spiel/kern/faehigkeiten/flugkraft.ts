export const FLUGKRAFT_VOLL = 1;
/** Reicht für anderthalb Sekunden Steigflug. */
const VERBRAUCH = 1 / 90;
/** Am Boden nach gut 0,8 Sekunden wieder voll. */
const ERHOLUNG = 1 / 50;

export function verbrauche(flugkraft: number): number {
  const rest = flugkraft - VERBRAUCH;
  return rest < VERBRAUCH / 2 ? 0 : rest;
}

export function erhole(flugkraft: number): number {
  return Math.min(FLUGKRAFT_VOLL, flugkraft + ERHOLUNG);
}
