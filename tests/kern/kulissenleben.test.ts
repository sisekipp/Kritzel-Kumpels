import * as fc from 'fast-check';
import { describe, expect, it } from 'vite-plus/test';
import { findeLebenslage } from '../../src/spiel/kern/kulissenleben.ts';
import type { Lebewesen } from '../../src/spiel/kern/kulissenleben.ts';

const leben = (art: Lebewesen['art']): Lebewesen => ({
  bild: 'x',
  art,
  hoehe: 700,
  weite: 2000,
  dauer: 4,
  mass: 1,
});
const bild = (sekunden: number, kameraX = 0) => ({ sekunden, kameraX, sichtbreite: 1500 });

const lage = (art: Lebewesen['art'], sekunden: number) =>
  findeLebenslage(leben(art), 0, bild(sekunden));
const beiKamera = (kameraX: number) => findeLebenslage(leben('springt'), 1, bild(0, kameraX)).x;

describe('findeLebenslage', () => {
  it('zieht nach rechts und kommt links wieder herein', () => {
    expect(lage('zieht', 1).x).toBeCloseTo(500);
    expect(lage('zieht', 3.5).x).toBeCloseTo(1750);
    expect(lage('zieht', 3.7).x).toBeCloseTo(-150);
  });

  it('bleibt mit halber Kamerabewegung zurück', () => {
    expect(beiKamera(0)).toBeCloseTo(740);
    expect(beiKamera(400)).toBeCloseTo(540);
  });

  it('steht erst und springt dann', () => {
    expect(lage('springt', 1)).toMatchObject({ y: 700, drehung: 0 });
    expect(lage('springt', 3).y).toBeCloseTo(570);
  });

  it('steigt von unten bis über den oberen Rand', () => {
    expect(lage('steigt', 0).y).toBe(1244);
    expect(lage('steigt', 2).y).toBeCloseTo(512);
    expect(lage('steigt', 3.99).y).toBeLessThan(-200);
  });

  it('schaukelt um seinen Aufhängepunkt', () => {
    expect(lage('schaukelt', 1)).toMatchObject({ x: 0, y: 700 });
    expect(lage('schaukelt', 1).drehung).toBeCloseTo(0.34);
    expect(lage('schaukelt', 3).drehung).toBeCloseTo(-0.34);
  });

  it('verschwindet nie mitten im Bild, auch bei sehr breiten Fenstern', async () => {
    await fc.assert(
      fc.property(fc.nat(500), fc.nat(9), fc.integer({ min: 800, max: 4000 }), (s, nr, breite) => {
        const zeit = { kameraX: 0, sichtbreite: breite };
        const x = (sekunden: number) =>
          findeLebenslage(leben('zieht'), nr, { ...zeit, sekunden }).x;
        const [vorher, nachher] = [x(s / 10), x(s / 10 + 0.01)];
        expect(nachher > vorher || (vorher > breite && nachher < 0)).toBe(true);
      }),
    );
  });
});
