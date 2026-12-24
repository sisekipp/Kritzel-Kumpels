import { describe, expect, it } from 'vite-plus/test';
import { Akrobatik } from '../../src/spiel/kern/akrobatik.ts';

const LAUFEND = { amBoden: true, schwimmt: false, fliegt: false };
const LUFT = { ...LAUFEND, amBoden: false };
const BILD_S = 1 / 60;

function folge(akrobatik: Akrobatik, lage: Parameters<Akrobatik['folge']>[0], bilder: number) {
  return Array.from({ length: bilder }, () => akrobatik.folge(lage, BILD_S));
}

const steht = (blick: 1 | -1, amRand: boolean, lage = LAUFEND) => {
  const akrobatik = new Akrobatik();
  const bilder = Array.from({ length: 120 }, () =>
    akrobatik.folge({ ...lage, blick }, BILD_S, { neigung: 0.4, amRand }),
  );
  return bilder.at(-1)?.neigung;
};

describe('Akrobatik', () => {
  it('tut im Alltag nichts', () => {
    const akrobatik = new Akrobatik();
    const ruhig = { drehung: 0, hub: 0, jubelt: false, neigung: 0, mass: 1 };
    expect(akrobatik.folge(LAUFEND, BILD_S)).toEqual(ruhig);
    expect(akrobatik.folge(LUFT, BILD_S)).toEqual(ruhig);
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

  it('neigt sich am Hang mit und lehnt sich an einer Kante zurück', () => {
    expect(steht(1, false)).toBeCloseTo(0.28);
    expect(steht(-1, false)).toBeCloseTo(-0.28);
    expect(steht(-1, true)).toBeCloseTo(-0.13);
    expect(steht(1, false, LUFT)).toBe(0);
  });

  it('macht sich im Rohr klein, rollt und steht danach wieder auf', () => {
    const akrobatik = new Akrobatik();
    const rollt = folge(akrobatik, { ...LUFT, rutscht: true }, 60);
    expect(rollt.at(-1)?.mass).toBeCloseTo(0.6, 2);
    expect(rollt.at(-1)?.drehung).toBeCloseTo(11);
    const danach = folge(akrobatik, LUFT, 60);
    expect(danach[0]?.drehung).toBe(0);
    expect(danach.at(-1)?.mass).toBeCloseTo(1, 2);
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

  it('stemmt sich beim Umdrehen aus dem Lauf kurz gegen den Schwung', () => {
    const akrobatik = new Akrobatik();
    const rennt = { ...LAUFEND, laeuft: true };
    expect(akrobatik.folge({ ...rennt, blick: 1 }, BILD_S).neigung).toBe(0);
    expect(akrobatik.folge({ ...rennt, blick: -1 }, BILD_S).neigung).toBeCloseTo(0.24);
    const danach = folge(akrobatik, { ...rennt, blick: -1 }, 20).map(({ neigung }) => neigung);
    expect(danach[0]).toBeCloseTo(0.24 * (1 - BILD_S / 0.24));
    expect(danach.at(-1)).toBe(0);
  });

  it.each([
    [4, 0.24],
    [20, 0],
  ])('nach %i Bildern ohne Taste beträgt die Bremslage %f', (bilder, erwartet) => {
    const akrobatik = new Akrobatik();
    akrobatik.folge({ ...LAUFEND, laeuft: true, blick: 1 }, BILD_S);
    folge(akrobatik, { ...LAUFEND, blick: 1 }, bilder);
    const dreht = akrobatik.folge({ ...LAUFEND, laeuft: true, blick: -1 }, BILD_S);
    expect(dreht.neigung).toBeCloseTo(erwartet);
  });

  it('bremst nicht im Stand, in der Luft oder nach einem Neustart', () => {
    const akrobatik = new Akrobatik();
    const neigungen = [
      { ...LAUFEND, blick: 1 },
      { ...LAUFEND, blick: -1 },
      { ...LAUFEND, blick: -1, laeuft: true },
      { ...LUFT, blick: 1, laeuft: true },
      { ...LAUFEND, blick: 1, laeuft: true },
      { ...LAUFEND, blick: -1, laeuft: false },
    ].map((lage) => akrobatik.folge({ ...lage, blick: lage.blick > 0 ? 1 : -1 }, BILD_S).neigung);
    expect(neigungen).toEqual([0, 0, 0, 0, 0, 0]);
  });
});
