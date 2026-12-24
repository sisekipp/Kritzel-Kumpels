import type { Figurkennung } from '../../protokoll/figuren.ts';
import { kannBeseitigen } from './faehigkeiten/hindernisse.ts';
import type { Hindernis } from './faehigkeiten/hindernisse.ts';
import type { Level, Levelzustand } from './level.ts';
import { ueberschneiden } from './welt.ts';
import type { Kasten } from './welt.ts';

/** Hier kommt nur eine bestimmte Figur weiter. */
export interface Kumpelstelle {
  readonly kennung: Figurkennung;
  readonly flaeche: Kasten;
}

/** Was die Figur an dieser Stelle zu beseitigen hat. Leer heißt: Die Figur muss selbst hindurch. */
export const hindernisseAn = (
  { flaeche, kennung }: Kumpelstelle,
  { hindernisse }: Pick<Level, 'hindernisse'>,
): Hindernis[] =>
  hindernisse.filter(
    (hindernis) =>
      kannBeseitigen(kennung, hindernis.art) && ueberschneiden(hindernis.flaeche, flaeche),
  );

/** Wer hier gebraucht wird, solange die Stelle nicht erledigt ist. */
export function findeGebrauchten(
  level: Pick<Level, 'hindernisse' | 'kumpelstellen'>,
  { geraeumt }: Pick<Levelzustand, 'geraeumt'>,
  umriss: Kasten,
): Figurkennung | undefined {
  return level.kumpelstellen
    .filter((stelle) => ueberschneiden(stelle.flaeche, umriss))
    .find((stelle) => {
      const imWeg = hindernisseAn(stelle, level);
      return imWeg.length === 0 || imWeg.some(({ id }) => !geraeumt.has(id));
    })?.kennung;
}
