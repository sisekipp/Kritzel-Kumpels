import { describe, expect, it } from 'vite-plus/test';
import type { Auftritt } from '../../src/spiel/kern/antrieb.ts';
import { Parade } from '../../src/spiel/kern/parade.ts';

const beiX = (x: number, rest: Partial<Auftritt> = {}): Auftritt => ({
  kennung: 'original1',
  x,
  y: 0,
  blick: 1,
  amBoden: true,
  einsatz: true,
  sichtbar: true,
  schwimmt: false,
  fliegt: false,
  ...rest,
});

function laufe(parade: Parade, schritte: number, von = 0): void {
  for (let i = 0; i < schritte; i += 1) {
    parade.schreite(beiX(von + i), () => 0);
  }
}

/** Läuft 40 Schritte, springt 20 weit und bleibt nach der Landung bei 60 stehen. */
function springeUndSteh(parade: Parade, stehen: number, bodenUnter = () => 0): void {
  laufe(parade, 40);
  for (let i = 0; i < 20; i += 1) {
    parade.schreite(beiX(40 + i, { y: 50, amBoden: false }), bodenUnter);
  }
  for (let i = 0; i <= stehen; i += 1) {
    parade.schreite(beiX(60), bodenUnter);
  }
}

describe('Parade', () => {
  it('ist am Anfang leer', () => {
    const parade = new Parade();
    laufe(parade, 5);
    expect(parade.reihe).toEqual([]);
    parade.schliesseAn('oma');
    expect(new Parade().reihe).toEqual([]);
  });

  it('läuft auf der Spur hinterher, die Neuesten vorne', () => {
    const parade = new Parade();
    parade.schliesseAn('oma');
    parade.schliesseAn('koch');
    laufe(parade, 100);
    expect(parade.reihe.map(({ kennung, x }) => [kennung, x])).toEqual([
      ['koch', 99 - 16],
      ['oma', 99 - 32],
    ]);
    expect(parade.reihe[0]).toMatchObject({ einsatz: false, sichtbar: true });
  });

  it('wartet am Anfang der Spur, bis genug Platz ist', () => {
    const parade = new Parade();
    parade.schliesseAn('oma');
    laufe(parade, 3, 50);
    expect(parade.reihe[0]?.x).toBe(50);
  });

  it('hält Abstand, wenn die Figur vorne steht, aber nicht im Sprung', () => {
    const parade = new Parade();
    parade.schliesseAn('oma');
    laufe(parade, 50);
    for (let i = 0; i < 30; i += 1) {
      parade.schreite(beiX(49), () => 0);
    }
    expect(parade.reihe[0]?.x).toBe(33);
    parade.schreite(beiX(49, { y: 5 }), () => 0);
    parade.schreite(beiX(49, { y: 5, amBoden: false }), () => 0);
    expect(parade.reihe[0]?.x).toBe(35);
  });

  it('lässt jeden an seinem Platz landen, wenn die Figur vorne steht', () => {
    const parade = new Parade();
    parade.schliesseAn('oma');
    parade.schliesseAn('koch');
    springeUndSteh(parade, 2);
    expect(parade.reihe[0]).toMatchObject({ x: 44, y: 26, amBoden: false });
    for (let i = 0; i < 40; i += 1) {
      parade.schreite(beiX(60), () => 0);
    }
    expect(parade.reihe[0]).toMatchObject({ x: 44, y: 0, amBoden: true });
    expect(parade.reihe[1]).toMatchObject({ x: 28, y: 0, amBoden: true });
  });

  it('schließt danach wieder sanft zur Spur auf', () => {
    const parade = new Parade();
    parade.schliesseAn('oma');
    springeUndSteh(parade, 40);
    parade.schreite(beiX(61), () => 0);
    expect(parade.reihe[0]).toMatchObject({ x: 45, y: 12, amBoden: false });
    laufe(parade, 40, 62);
    expect(parade.reihe[0]).toMatchObject({ x: 101 - 16, y: 0, amBoden: true });
  });

  it('fliegt über einem Abgrund weiter bis zum festen Boden', () => {
    const parade = new Parade();
    parade.schliesseAn('oma');
    springeUndSteh(parade, 40, () => Number.NEGATIVE_INFINITY);
    expect(parade.reihe[0]).toMatchObject({ x: 60, y: 0, amBoden: true });
    laufe(parade, 40, 61);
    expect(parade.reihe[0]?.x).toBe(100 - 16);
  });

  it('lässt Schwimmende im Wasser', () => {
    const parade = new Parade();
    parade.schliesseAn('oma');
    laufe(parade, 20);
    for (let i = 0; i < 20; i += 1) {
      parade.schreite(beiX(20 + i, { y: 90, amBoden: false, schwimmt: true }), () => 0);
    }
    for (let i = 0; i < 30; i += 1) {
      parade.schreite(beiX(40), () => 0);
    }
    expect(parade.reihe[0]).toMatchObject({ x: 24, y: 90 });
  });

  it('nimmt höchstens vier mit', () => {
    const parade = new Parade();
    for (const kennung of ['oma', 'koch', 'pirat', 'alien', 'ritter'] as const) {
      parade.schliesseAn(kennung);
    }
    laufe(parade, 200);
    const kennungen = parade.reihe.map(({ kennung }) => kennung);
    expect(kennungen).toEqual(['ritter', 'alien', 'pirat', 'koch']);
    expect(parade.reihe[3]?.x).toBe(199 - 64);
  });
});
