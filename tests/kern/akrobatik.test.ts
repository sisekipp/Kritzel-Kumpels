import { describe, expect, it } from 'vite-plus/test';
import { Akrobatik } from '../../src/spiel/kern/akrobatik.ts';

const LAUFEND = { amBoden: true, schwimmt: false, fliegt: false };
const LUFT = { ...LAUFEND, amBoden: false };
const BILD_S = 1 / 60;

function folge(akrobatik: Akrobatik, lage: typeof LAUFEND, bilder: number) {
  return Array.from({ length: bilder }, () => akrobatik.folge(lage, BILD_S));
}

describe('Akrobatik', () => {
  it('tut im Alltag nichts', () => {
    const akrobatik = new Akrobatik();
    expect(akrobatik.folge(LAUFEND, BILD_S)).toEqual({ drehung: 0, hub: 0, jubelt: false });
    expect(akrobatik.folge(LUFT, BILD_S)).toEqual({ drehung: 0, hub: 0, jubelt: false });
  });

  it('dreht beim Salto genau einmal nach vorne herum', () => {
    const akrobatik = new Akrobatik();
    akrobatik.schlageSalto();
    const drehungen = folge(akrobatik, LUFT, 40).map(({ drehung }) => drehung);
    const [spaeteste] = drehungen.filter((drehung) => drehung > 0).slice(-1);
    expect(drehungen[0]).toBeLessThan(0.1);
    expect(drehungen[18]).toBeGreaterThan(Math.PI * 0.9);
    expect(drehungen[18]).toBeLessThan(Math.PI * 1.2);
    expect(spaeteste).toBeGreaterThan(6);
    expect(drehungen.at(-1)).toBe(0);
  });

  it('steht nach der Landung sofort wieder gerade', () => {
    const akrobatik = new Akrobatik();
    akrobatik.schlageSalto();
    folge(akrobatik, LUFT, 15);
    expect(akrobatik.folge(LAUFEND, BILD_S).drehung).toBe(0);
    expect(akrobatik.folge(LUFT, BILD_S).drehung).toBe(0);
  });

  it('legt sich beim Schwimmen und stärker noch im Flug nach vorne', () => {
    const schwimmt = folge(new Akrobatik(), { ...LUFT, schwimmt: true }, 90).at(-1);
    const fliegt = folge(new Akrobatik(), { ...LUFT, schwimmt: true, fliegt: true }, 90).at(-1);
    expect(schwimmt?.drehung).toBeCloseTo(0.62, 2);
    expect(fliegt?.drehung).toBeCloseTo(1.05, 2);
    const amGrund = folge(new Akrobatik(), { ...LAUFEND, schwimmt: true }, 90).at(-1);
    expect(amGrund?.drehung).toBe(0);
  });

  it('hüpft vor Freude zweimal, immer niedriger, und nur am Boden', () => {
    const akrobatik = new Akrobatik();
    akrobatik.juble();
    const hoehen = folge(akrobatik, LAUFEND, 80).map(({ hub }) => hub);
    expect(Math.max(...hoehen.slice(0, 38))).toBeGreaterThan(30);
    expect(Math.max(...hoehen.slice(40))).toBeGreaterThan(8);
    expect(Math.max(...hoehen.slice(40))).toBeLessThan(20);
    expect(hoehen.at(-1)).toBeCloseTo(0);
    expect(akrobatik.folge(LAUFEND, BILD_S).jubelt).toBe(false);
    akrobatik.juble();
    expect(akrobatik.folge(LAUFEND, BILD_S).jubelt).toBe(true);
    expect(folge(akrobatik, LUFT, 30).every(({ hub }) => hub === 0)).toBe(true);
  });
});
