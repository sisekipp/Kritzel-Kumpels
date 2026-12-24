import { describe, expect, it } from 'vite-plus/test';
import { Kartenweg } from '../../src/spiel/kern/kartenweg.ts';
import { KARTENBREITE, STATIONEN } from '../../src/spiel/kern/weltkarte.ts';
import type { Station } from '../../src/spiel/kern/weltkarte.ts';

const gerade: Station[] = [
  { art: 'zuhause', nummer: 0, x: 100, y: 50 },
  { art: 'level', nummer: 1, x: 200, y: 50 },
  { art: 'level', nummer: 2, x: 300, y: 50 },
];

describe('Kartenweg', () => {
  it('misst auf gerader Strecke genau die Entfernung', () => {
    const weg = new Kartenweg(gerade);
    expect(weg.halte[0]).toBe(0);
    expect(weg.halte[1]).toBeCloseTo(100);
    expect(weg.halte[2]).toBeCloseTo(200);
    expect(weg.ortBei(150).x).toBeCloseTo(250);
    expect(weg.ortBei(150).y).toBeCloseTo(50);
  });

  it('beschreibt in Kurven den Catmull-Rom-Bogen', () => {
    const weg = new Kartenweg([
      { art: 'zuhause', nummer: 0, x: 0, y: 0 },
      { art: 'level', nummer: 1, x: 100, y: 100 },
      { art: 'level', nummer: 2, x: 200, y: 0 },
      { art: 'level', nummer: 3, x: 300, y: 100 },
    ]);
    // Mitte des mittleren Bogens: (-0 + 9 * 100 + 9 * 0 - 100) / 16
    expect(weg.punkte[24]?.x).toBeCloseTo(150);
    expect(weg.punkte[24]?.y).toBeCloseTo(50);
    expect(weg.punkte[20]?.x).toBeCloseTo(125);
    expect(weg.punkte[20]?.y).toBeCloseTo(84.375);
  });

  it('führt an jeder Station genau vorbei', () => {
    const weg = new Kartenweg(STATIONEN);
    expect(weg.halte).toHaveLength(STATIONEN.length);
    STATIONEN.forEach(({ x, y }, i) => {
      const ort = weg.ortBei(weg.halte[i] ?? -1);
      expect(ort.x).toBeCloseTo(x);
      expect(ort.y).toBeCloseTo(y);
    });
  });

  it('läuft über die Bögen dazwischen', () => {
    const weg = new Kartenweg(STATIONEN);
    for (const bogen of STATIONEN.flatMap(({ ueber = [] }) => ueber)) {
      const abstaende = weg.punkte.map(({ x, y }) => Math.hypot(x - bogen.x, y - bogen.y));
      expect(Math.min(...abstaende)).toBeCloseTo(0);
    }
  });

  it('geht ohne Sprünge immer nach rechts und bleibt auf der Karte', () => {
    const { punkte } = new Kartenweg(STATIONEN);
    punkte.slice(1).forEach(({ x, y }, i) => {
      const davor = punkte[i] ?? { x: 0, y: 0 };
      expect(x).toBeGreaterThan(davor.x);
      expect(Math.hypot(x - davor.x, y - davor.y)).toBeLessThan(40);
      expect(x).toBeLessThan(KARTENBREITE);
    });
  });

  it('bleibt vor dem Anfang und hinter dem Ende stehen', () => {
    const weg = new Kartenweg(gerade);
    expect(weg.ortBei(-5)).toEqual({ x: 100, y: 50 });
    expect(weg.ortBei(999)).toEqual({ x: 300, y: 50 });
    expect(new Kartenweg([]).ortBei(3)).toEqual({ x: 0, y: 0 });
  });
});
