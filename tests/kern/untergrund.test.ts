import { describe, expect, it } from 'vite-plus/test';
import { fuehleUntergrund } from '../../src/spiel/kern/untergrund.ts';
import type { Welt } from '../../src/spiel/kern/welt.ts';
import { welt } from './hilfe.ts';

const RAMPE: Partial<Welt> = {
  linien: [
    [
      { x: 1000, y: 0 },
      { x: 1400, y: 160 },
      { x: 1800, y: 0 },
    ],
  ],
};
const KISTE = { links: 2000, rechts: 2300, unten: 0, oben: 100 };
const fuehle = (x: number, y: number) => fuehleUntergrund(welt(RAMPE, KISTE), { x, y });

describe('fuehleUntergrund', () => {
  it('ist auf ebenem Boden waagerecht, auch unter einem Hügel', () => {
    expect(fuehle(500, 0)).toEqual({ neigung: 0, amRand: false });
    expect(fuehle(1400, 0)).toEqual({ neigung: 0, amRand: false });
  });

  it('nennt die Neigung bergauf und bergab', () => {
    expect(fuehle(1200, 80).neigung).toBeCloseTo(-Math.atan(0.4));
    expect(fuehle(1600, 80).neigung).toBeCloseTo(Math.atan(0.4));
    expect(fuehle(1400, 160).neigung).toBeCloseTo(0);
  });

  it('merkt, wenn die Körpermitte über der Kante hängt', () => {
    expect(fuehle(2200, 100).amRand).toBe(false);
    expect(fuehle(2290, 100).amRand).toBe(false);
    expect(fuehle(2310, 100)).toEqual({ neigung: 0, amRand: true });
    expect(fuehle(1990, 100)).toEqual({ neigung: 0, amRand: true });
    expect(fuehle(2340, 100).amRand).toBe(false);
  });
});
