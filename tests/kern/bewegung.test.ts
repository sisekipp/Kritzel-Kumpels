import * as fc from 'fast-check';
import { describe, expect, it } from 'vite-plus/test';
import { schreite, starte } from '../../src/spiel/kern/bewegung.ts';
import type { Laeufer } from '../../src/spiel/kern/bewegung.ts';

const strecke = { von: 100, bis: 900 };

const am = (x: number, blick: -1 | 1) => schreite({ x, y: 0, blick, steigen: 0 }, strecke, false);

function spiele(spruenge: readonly boolean[]): Laeufer[] {
  const verlauf = [starte(strecke)];
  for (const springt of spruenge) {
    const letzter = verlauf.at(-1) ?? starte(strecke);
    verlauf.push(schreite(letzter, strecke, springt));
  }
  return verlauf;
}

describe('Bewegung der Testfigur', () => {
  it('startet links am Boden mit Blick nach rechts', () => {
    expect(starte(strecke)).toEqual({ x: 100, y: 0, blick: 1, steigen: 0 });
  });

  it('bleibt bei jeder Eingabe auf der Strecke und nie unter dem Boden', async () => {
    await fc.assert(
      fc.property(fc.array(fc.boolean(), { maxLength: 400 }), (spruenge) => {
        for (const { x, y } of spiele(spruenge)) {
          expect(x).toBeGreaterThanOrEqual(strecke.von);
          expect(x).toBeLessThanOrEqual(strecke.bis);
          expect(y).toBeGreaterThanOrEqual(0);
        }
      }),
    );
  });

  it('läuft 420 Einheiten je Sekunde', () => {
    expect(spiele(Array.from({ length: 60 }, () => false)).at(-1)?.x).toBeCloseTo(520);
  });

  it('kehrt an beiden Enden um', () => {
    expect(am(899, 1)).toMatchObject({ x: 900, blick: -1 });
    expect(am(101, -1)).toMatchObject({ x: 100, blick: 1 });
    expect(am(500, -1)).toMatchObject({ x: 493, blick: -1 });
  });

  it('kehrt auch bei genauem Erreichen der Enden um', () => {
    expect(am(893, 1)).toMatchObject({ x: 900, blick: -1 });
    expect(am(107, -1)).toMatchObject({ x: 100, blick: 1 });
  });

  it('springt in einem Bogen und landet wieder', () => {
    const hoehen = spiele([true, ...Array.from({ length: 60 }, () => false)]).map(({ y }) => y);
    expect(Math.max(...hoehen)).toBeGreaterThan(200);
    expect(Math.max(...hoehen)).toBeLessThan(250);
    expect(hoehen.at(-1)).toBe(0);
  });

  it('springt in der Luft nicht noch einmal', () => {
    const einmal = spiele([true, false, false, false]).at(-1);
    const dauernd = spiele([true, true, true, true]).at(-1);
    expect(dauernd).toEqual(einmal);
  });

  it('steht nach der Landung still', () => {
    const gelandet = schreite({ x: 200, y: 1, blick: 1, steigen: -500 }, strecke, false);
    expect(gelandet).toMatchObject({ y: 0, steigen: 0 });
  });
});
