import { describe, expect, it } from 'vite-plus/test';
import { Seil } from '../../src/spiel/kern/seil.ts';

const OBEN = { x: 100, y: 700 };
const haltOben = { nummer: 0, ort: OBEN };

function schwinge(seil: Seil, halte: Parameters<Seil['schwinge']>[1], bilder: number): void {
  for (let i = 0; i < bilder; i += 1) {
    seil.schwinge(1 / 60, halte);
  }
}

describe('Seil', () => {
  it('hängt gerade nach unten und behält seine Länge', () => {
    const seil = new Seil(OBEN, 400, 8);
    expect(seil.punkte).toHaveLength(9);
    expect(seil.punkte.at(-1)).toEqual({ x: 100, y: 300 });
    schwinge(seil, [haltOben], 120);
    expect(seil.punkte[0]).toEqual(OBEN);
    expect(seil.punkte.at(-1)?.x).toBeCloseTo(100, 5);
    expect(Math.abs((seil.punkte.at(-1)?.y ?? 0) - 300)).toBeLessThan(25);
  });

  it('hängt zwischen zwei Haltepunkten durch', () => {
    const seil = new Seil(OBEN, 400, 8);
    schwinge(seil, [haltOben, { nummer: 8, ort: { x: 400, y: 700 } }], 240);
    expect(seil.punkte.at(-1)).toEqual({ x: 400, y: 700 });
    expect(Math.abs((seil.punkte[4]?.x ?? 0) - 250)).toBeLessThan(3);
    expect(seil.punkte[4]?.y).toBeLessThan(600);
  });

  it('schlenkert mit dem freien Ende nach, wenn der Halt sich bewegt', () => {
    const seil = new Seil(OBEN, 400, 8);
    schwinge(seil, [{ nummer: 0, ort: { x: 220, y: 700 } }], 6);
    const ende = seil.punkte.at(-1)?.x ?? 0;
    expect(ende).toBeLessThan(200);
    schwinge(seil, [{ nummer: 0, ort: { x: 220, y: 700 } }], 40);
    expect(seil.punkte.at(-1)?.x).toBeGreaterThan(200);
  });

  it('übersteht eine lange Pause, ohne auszuschlagen', () => {
    const [pause, kurz] = [new Seil(OBEN, 400, 8), new Seil(OBEN, 400, 8)];
    pause.schwinge(30, [haltOben]);
    kurz.schwinge(0.05, [haltOben]);
    expect(pause.punkte).toEqual(kurz.punkte);
  });

  it('übergeht einen Halt, den es nicht gibt', () => {
    const seil = new Seil(OBEN, 100, 2);
    expect(() => seil.schwinge(0.01, [{ nummer: 9, ort: OBEN }])).not.toThrow();
  });
});
