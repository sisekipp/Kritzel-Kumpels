import * as fc from 'fast-check';
import { describe, expect, it } from 'vite-plus/test';
import { mische } from '../../src/spiel/kern/mischen.ts';
import { Zustandspuffer } from '../../src/spiel/kern/zustandspuffer.ts';

const bei = (x: number, blick: -1 | 1 = 1) => ({ x, y: x * 2, blick });

describe('Zustandspuffer', () => {
  it('ist zu Beginn und nach dem Leeren leer', () => {
    const puffer = new Zustandspuffer();
    expect(puffer.lies(0)).toBeUndefined();
    puffer.empfange(bei(1), 0);
    puffer.leere();
    expect(puffer.lies(500)).toBeUndefined();
  });

  it('zeigt den Stand von vor 150 ms, gemischt aus den Nachbarn', () => {
    const puffer = new Zustandspuffer();
    puffer.empfange(bei(0), 1000);
    puffer.empfange(bei(100, -1), 1100);
    expect(puffer.lies(1150)).toEqual({ x: 0, y: 0, blick: -1 });
    expect(puffer.lies(1175)).toEqual({ x: 25, y: 50, blick: -1 });
    expect(puffer.lies(1250)).toEqual({ x: 100, y: 200, blick: -1 });
  });

  it('bleibt beim letzten Zustand stehen, wenn nichts mehr kommt', () => {
    const puffer = new Zustandspuffer();
    puffer.empfange(bei(7), 0);
    expect(puffer.lies(60_000)).toEqual(bei(7));
  });

  it('zeigt anfangs den ältesten Zustand', () => {
    const puffer = new Zustandspuffer();
    puffer.empfange(bei(3), 1000);
    puffer.empfange(bei(4), 1100);
    expect(puffer.lies(1000)).toEqual(bei(3));
  });

  it('behält höchstens 16 Zustände', () => {
    const puffer = new Zustandspuffer();
    for (let i = 0; i < 17; i += 1) {
      puffer.empfange(bei(i), i * 100);
    }
    expect(puffer.lies(0)).toEqual(bei(1));
  });

  it('springt nie über die empfangenen Orte hinaus', async () => {
    const orte = fc.array(fc.integer({ min: -5000, max: 5000 }), { minLength: 1, maxLength: 16 });
    await fc.assert(
      fc.property(orte, fc.nat({ max: 3000 }), (xs, jetzt) => {
        const puffer = new Zustandspuffer();
        xs.forEach((x, i) => puffer.empfange(bei(x), i * 66));
        const x = puffer.lies(jetzt)?.x ?? Number.NaN;
        expect(x).toBeGreaterThanOrEqual(Math.min(...xs) - 1e-6);
        expect(x).toBeLessThanOrEqual(Math.max(...xs) + 1e-6);
      }),
    );
  });
});

describe('mische', () => {
  it('trifft beide Enden genau', () => {
    expect([mische(2, 10, 0), mische(2, 10, 0.25), mische(2, 10, 1)]).toEqual([2, 4, 10]);
  });
});
