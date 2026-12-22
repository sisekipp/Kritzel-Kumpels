import * as fc from 'fast-check';
import { describe, expect, it } from 'vite-plus/test';
import { figurdaten } from '../../src/spiel/kern/figurendaten.ts';
import { ueberschneiden, umriss } from '../../src/spiel/kern/welt.ts';
import type { Kasten } from '../../src/spiel/kern/welt.ts';
import { spiele, steht, welt } from './hilfe.ts';

const eingaben = fc.array(
  fc.record({
    laufen: fc.constantFrom(-1 as const, 0 as const, 1 as const),
    springt: fc.boolean(),
    einsatz: fc.boolean(),
    einsatzNeu: fc.boolean(),
  }),
  { maxLength: 300 },
);

/** Bloßes Berühren zählt nicht, auch nicht nach Rundungsfehlern. */
const enger = ({ links, rechts, unten, oben }: Kasten): Kasten => ({
  links: links + 0.01,
  rechts: rechts - 0.01,
  unten: unten + 0.01,
  oben: oben - 0.01,
});

describe('Körper in beliebiger Welt', () => {
  const kasten = fc
    .record({
      links: fc.integer({ min: 0, max: 3000 }),
      breite: fc.integer({ min: 40, max: 400 }),
      unten: fc.integer({ min: 0, max: 600 }),
      hoehe: fc.integer({ min: 40, max: 200 }),
    })
    .map(({ links, breite, unten, hoehe }): Kasten => ({
      links,
      rechts: links + breite,
      unten,
      oben: unten + hoehe,
    }));

  it.each(['original1', 'superhund', 'pupsmann', 'muellmann'] as const)(
    'steckt %s nie in einem Hindernis und fällt nie durch den Boden',
    async (kennung) => {
      await fc.assert(
        fc.property(fc.array(kasten, { maxLength: 8 }), eingaben, (hindernisse, folge) => {
          const masse = figurdaten(kennung);
          const start = umriss({ x: 500, y: 0 }, masse);
          const frei = hindernisse.filter((hindernis) => !ueberschneiden(hindernis, start));
          for (const koerper of spiele(steht(kennung), folge, welt({}, ...frei))) {
            const flaeche = enger(umriss(koerper, masse));
            expect(koerper.y).toBeGreaterThanOrEqual(0);
            expect(frei.some((hindernis) => ueberschneiden(hindernis, flaeche))).toBe(false);
          }
        }),
      );
    },
  );
});
