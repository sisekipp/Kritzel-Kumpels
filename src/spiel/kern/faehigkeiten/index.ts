import type { Eingabe } from '../eingabe.ts';
import { figurdaten } from '../figurendaten.ts';
import type { Koerper } from '../koerperzustand.ts';
import { springeDoppelt } from './doppelsprung.ts';
import { fliege } from './fliegen.ts';

/** Verändert die Bewegung je nach Figur. Figuren ohne Fähigkeit bewegen sich unverändert. */
export function tempoDurchFaehigkeit(koerper: Koerper, eingabe: Eingabe): Koerper {
  switch (figurdaten(koerper.kennung).faehigkeit) {
    case 'fliegen':
      return fliege(koerper, eingabe);
    case 'doppelsprung':
      return springeDoppelt(koerper, eingabe);
    case 'aufraeumen':
      return { ...koerper, einsatz: eingabe.einsatz };
    default:
      return koerper;
  }
}
