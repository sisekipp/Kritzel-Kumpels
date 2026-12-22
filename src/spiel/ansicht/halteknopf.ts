import { baueKnopf } from './seitenteile.ts';

const HALTEDAUER_MS = 3000;

/** Knopf, der erst nach drei Sekunden Gedrückthalten auslöst. Kurzes Tippen bewirkt nichts. */
export function baueHalteknopf(text: string, beiGehalten: () => void): HTMLButtonElement {
  const knopf = baueKnopf(text, () => undefined, 'knopf halteknopf');
  let uhr: number | undefined;
  const beende = () => {
    clearTimeout(uhr);
    uhr = undefined;
    delete knopf.dataset['gehalten'];
  };
  const beginne = () => {
    if (uhr !== undefined) {
      return;
    }
    knopf.dataset['gehalten'] = 'ja';
    uhr = setTimeout(() => {
      beende();
      beiGehalten();
    }, HALTEDAUER_MS);
  };
  knopf.addEventListener('pointerdown', beginne);
  knopf.addEventListener('keydown', ({ code }) => {
    if (code === 'Enter' || code === 'Space') {
      beginne();
    }
  });
  for (const ende of ['pointerup', 'pointerleave', 'pointercancel', 'keyup', 'blur'] as const) {
    knopf.addEventListener(ende, beende);
  }
  return knopf;
}
