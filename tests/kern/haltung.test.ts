import * as fc from 'fast-check';
import { describe, expect, it } from 'vite-plus/test';
import { Haltungsspur } from '../../src/spiel/kern/haltung.ts';
import type { Haltung } from '../../src/spiel/kern/haltung.ts';
import { verforme } from '../../src/spiel/kern/verformung.ts';

const BILD_S = 1 / 60;
const am = (x: number, y = 0) => ({ x, y, blick: 1 as const });
const stand: Haltung = { schritt: 0, laufen: 0, flug: 0, landung: 0, atem: 0.5 };

function folge(orte: readonly (readonly [number, number])[]): Haltung[] {
  const spur = new Haltungsspur();
  return orte.map(([x, y]) => spur.folge(am(x, y), BILD_S));
}

const letzte = (haltungen: readonly Haltung[]) => haltungen.at(-1) ?? expect.unreachable();

describe('Haltungsspur', () => {
  it('ruht, solange sich die Figur nicht bewegt', () => {
    expect(
      letzte(
        folge([
          [5, 0],
          [5, 0],
          [5, 0],
        ]),
      ),
    ).toMatchObject({
      schritt: 0,
      laufen: 0,
      flug: 0,
      landung: 0,
    });
  });

  it('macht beim Laufen je 26 Einheiten einen Schritt weiter, egal in welche Richtung', () => {
    expect(
      letzte(
        folge([
          [0, 0],
          [26, 0],
        ]),
      ).schritt,
    ).toBeCloseTo(1);
    expect(
      letzte(
        folge([
          [0, 0],
          [-52, 0],
        ]),
      ).schritt,
    ).toBeCloseTo(2);
  });

  it('blendet Laufen und Flug weich ein', () => {
    const laeufer = folge(Array.from({ length: 60 }, (_, i) => [i * 7, 0] as const));
    expect(laeufer[1]?.laufen).toBeCloseTo(BILD_S / 0.12);
    expect(letzte(laeufer).laufen).toBeGreaterThan(0.99);
    const flieger = letzte(folge(Array.from({ length: 60 }, (_, i) => [i * 7, 9] as const)));
    expect(flieger.flug).toBeGreaterThan(0.99);
    expect(flieger).toMatchObject({ schritt: 0, laufen: 0 });
  });

  it('federt nach der Landung einmal aus', () => {
    const verlauf = folge([[0, 9], ...Array.from({ length: 30 }, () => [0, 0] as const)]);
    expect(verlauf.map(({ landung }) => landung).slice(0, 2)).toEqual([0, 1]);
    expect(verlauf[2]?.landung).toBeCloseTo(1 - BILD_S / 0.32);
    expect(letzte(verlauf).landung).toBe(0);
  });

  it('atmet je nach Versatz verschieden', () => {
    expect(new Haltungsspur(0).folge(am(0), 0).atem).toBeCloseTo(0.5);
    expect(new Haltungsspur(Math.PI / 2).folge(am(0), 0).atem).toBeCloseTo(1);
    expect(new Haltungsspur(0).folge(am(0), Math.PI / 2 / 2.6).atem).toBeCloseTo(1);
  });
});

describe('verforme', () => {
  it('lässt die Zeichnung in Ruhe unverändert', () => {
    expect(verforme({ quer: 0.2, hoch: 0.7 }, stand)).toEqual({ quer: 0.2, hoch: 0.7 });
  });

  it('hebt beim Laufen immer nur eine Seite', () => {
    const haltung = { ...stand, laufen: 1, schritt: 0 };
    expect(verforme({ quer: 0.25, hoch: 0 }, haltung).hoch).toBeCloseTo(0.09);
    expect(verforme({ quer: 0.75, hoch: 0 }, haltung).hoch).toBe(0);
    expect(verforme({ quer: 0.25, hoch: 0.3 }, haltung).hoch).toBeCloseTo(0.3);
  });

  it('biegt das Papier oben, aber nicht an den Füßen', () => {
    const haltung = { ...stand, flug: 1 };
    expect(verforme({ quer: 0.5, hoch: 1 }, haltung).quer).toBeCloseTo(0.38);
    expect(verforme({ quer: 0.5, hoch: 0 }, haltung).quer).toBe(0.5);
  });

  it('streckt die Figur im Flug und staucht sie bei der Landung', () => {
    const oben = { quer: 0.5, hoch: 1 };
    expect(verforme(oben, { ...stand, flug: 1 }).hoch).toBeCloseTo(1.08);
    expect(verforme(oben, { ...stand, landung: 0.5 }).hoch).toBeCloseTo(0.8);
    expect(verforme({ quer: 1, hoch: 0 }, { ...stand, landung: 0.5 }).quer).toBeCloseTo(1.08);
  });

  it('bewegt Gehaltenes vorne stärker als den Rücken', () => {
    const haltung = { ...stand, atem: 1 };
    expect(verforme({ quer: 1, hoch: 0.5 }, haltung).hoch).toBeCloseTo(0.53);
    expect(verforme({ quer: 0.3, hoch: 0.5 }, haltung).hoch).toBeCloseTo(0.505);
    const laeuft = { ...stand, laufen: 1, schritt: Math.PI / 4 };
    expect(verforme({ quer: 1, hoch: 0.5 }, laeuft).hoch).toBeCloseTo(0.53);
  });

  it('hält jeden Punkt nahe an seinem Platz und nie unter dem Boden', async () => {
    const anteil = fc.double({ min: 0, max: 1, noNaN: true });
    const haltung = fc.record({
      schritt: fc.double({ min: 0, max: 100, noNaN: true }),
      laufen: anteil,
      flug: anteil,
      landung: anteil,
      atem: anteil,
    });
    await fc.assert(
      fc.property(anteil, anteil, haltung, (quer, hoch, lage) => {
        const neu = verforme({ quer, hoch }, lage);
        expect(Math.abs(neu.quer - quer)).toBeLessThan(0.4);
        expect(Math.abs(neu.hoch - hoch)).toBeLessThan(0.4);
        expect(neu.hoch).toBeGreaterThanOrEqual(-0.001);
      }),
    );
  });
});
