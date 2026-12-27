import { describe, expect, it } from 'vite-plus/test';
import { liesLevel, NUMMERN } from './karten.ts';
import { neuePartie } from './partie.ts';
import type { Partie } from './partie.ts';
import { sucheWeg } from './suche.ts';

/** Je Küken der Weg vom geschlossenen Gatter zurück, denn dort merkt man, dass eines fehlt. */
const RUECKWEGE = NUMMERN.flatMap((nummer) => {
  const level = liesLevel(nummer);
  return level.teile.kueken.flatMap((kueken) =>
    level.teile.tore
      .filter(({ gruppe }) => gruppe === kueken.gruppe)
      .map(({ flaeche }) => ({ nummer, level, kueken, ort: { x: flaeche.links - 70, y: 0 } })),
  );
});

describe('Verlaufene Küken', () => {
  it('gibt es in mehreren Leveln', () => {
    expect(new Set(RUECKWEGE.map(({ nummer }) => nummer)).size).toBeGreaterThan(3);
  });

  it.each(RUECKWEGE)(
    'findet man in Level $nummer auch vom Gatter aus: $kueken.x',
    ({ level, kueken, ort }) => {
      const partie = neuePartie({ ...level, start: ort });
      // Stifte und Goldsterne helfen niemandem zurück, kosten aber viel Rechenzeit
      const leer = { ...level, stifte: [], teile: { ...level.teile, sterne: [] } };
      const erreicht = ({ zustand }: Partie) => zustand.kueken.has(kueken.id);
      expect(sucheWeg(leer, partie, { ...kueken, erreicht })).toBeDefined();
    },
    60_000,
  );
});
