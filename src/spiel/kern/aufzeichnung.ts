import { istFigurkennung } from '../../protokoll/figuren.ts';
import type { Figurkennung } from '../../protokoll/figuren.ts';
import type { Eingabe } from './eingabe.ts';

/** So viele Schritte lang dieselben Tasten: Anzahl, Laufrichtung, Sprung, Fähigkeit. */
export type Tastenfolge = readonly [
  schritte: number,
  laufen: Eingabe['laufen'],
  springt: boolean,
  einsatz: boolean,
];

/** Aufgezeichneter Durchgang. Eine Kennung bedeutet: zu dieser Figur wechseln. */
export type Aufzeichnung = readonly (Tastenfolge | Figurkennung)[];

function leseAbschnitt(wert: unknown): Aufzeichnung[number] {
  if (istFigurkennung(wert)) {
    return wert;
  }
  const [schritte, laufen, springt, einsatz]: unknown[] = Array.isArray(wert) ? wert : [];
  const istRichtung = laufen === -1 || laufen === 0 || laufen === 1;
  if (typeof schritte !== 'number' || !istRichtung) {
    throw new TypeError('Die Aufzeichnung ist beschädigt');
  }
  return [schritte, laufen, springt === true, einsatz === true];
}

/** Prüft eine Aufzeichnung aus einer Datei. */
export function leseAufzeichnung(wert: unknown): Aufzeichnung {
  return Array.isArray(wert) ? wert.map(leseAbschnitt) : [];
}

/** Spult eine Aufzeichnung wieder in einzelne Schritte ab. */
export function* spuleAb(aufzeichnung: Aufzeichnung): Generator<Eingabe | Figurkennung> {
  let vorherEinsatz = false;
  for (const abschnitt of aufzeichnung) {
    if (typeof abschnitt === 'string') {
      yield abschnitt;
      continue;
    }
    const [schritte, laufen, springt, einsatz] = abschnitt;
    for (let i = 0; i < schritte; i += 1) {
      yield {
        laufen,
        springt: springt && i === 0,
        einsatz,
        einsatzNeu: einsatz && !vorherEinsatz,
      };
      vorherEinsatz = einsatz;
    }
  }
}
