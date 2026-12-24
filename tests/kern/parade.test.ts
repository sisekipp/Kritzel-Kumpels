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

type Bodensuche = (ort: Auftritt) => number;
const flach: Bodensuche = () => 0;

function stehe(parade: Parade, schritte: number, bodenUnter = flach): void {
  for (let i = 0; i < schritte; i += 1) {
    parade.schreite(beiX(60), bodenUnter);
  }
}

/** Läuft 40 Schritte, springt 20 weit und bleibt nach der Landung bei 60 stehen. */
function springeUndSteh(parade: Parade, stehen: number, bodenUnter = flach): void {
  laufe(parade, 40);
  for (let i = 0; i < 20; i += 1) {
    parade.schreite(beiX(40 + i, { y: 50, amBoden: false }), bodenUnter);
  }
  stehe(parade, stehen + 1, bodenUnter);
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
    stehe(parade, 40);
    expect(parade.reihe[0]).toMatchObject({ x: 44, y: 0, amBoden: true });
    expect(parade.reihe[1]).toMatchObject({ x: 28, y: 0, amBoden: true });
  });

  it('bleibt beim Weiterlaufen über dem Boden und findet zur Spur zurück', () => {
    const parade = new Parade();
    parade.schliesseAn('oma');
    springeUndSteh(parade, 40);
    const hoehen = Array.from({ length: 40 }, (_, i) => {
      parade.schreite(beiX(61 + i), () => 0);
      return parade.reihe[0]?.y ?? Number.NaN;
    });
    expect(Math.min(...hoehen)).toBe(0);
    expect(hoehen[0]).toBeCloseTo(30, 0);
    expect(parade.reihe[0]).toMatchObject({ x: 100 - 16, y: 0, amBoden: true });
  });

  it('fliegt über einem Abgrund weiter bis zur Figur und wartet dann auf seinen Abstand', () => {
    const parade = new Parade();
    parade.schliesseAn('oma');
    springeUndSteh(parade, 40, () => Number.NEGATIVE_INFINITY);
    expect(parade.reihe[0]).toMatchObject({ x: 60, y: 0, amBoden: true, sichtbar: true });
    laufe(parade, 40, 61);
    expect(parade.reihe[0]).toMatchObject({ x: 100 - 16, amBoden: true });
  });

  it('verliert beim Landen die Flughaltung', () => {
    const parade = new Parade();
    parade.schliesseAn('oma');
    for (let i = 0; i < 30; i += 1) {
      parade.schreite(beiX(i, { y: 40, amBoden: false, fliegt: true }), () => 0);
    }
    expect(parade.reihe[0]?.fliegt).toBe(true);
    stehe(parade, 20);
    expect(parade.reihe[0]).toMatchObject({ y: 0, amBoden: true, fliegt: false });
  });

  it('taucht nach einem Sturz wieder bei der Figur auf, auch wenn sie steht', () => {
    const parade = new Parade();
    parade.schliesseAn('oma');
    for (let i = 0; i < 40; i += 1) {
      parade.schreite(beiX(5000, { y: 20, amBoden: false, sichtbar: false }), () => 0);
    }
    expect(parade.reihe[0]?.sichtbar).toBe(false);
    stehe(parade, 2);
    expect(parade.reihe[0]).toMatchObject({ x: 60, y: 0, sichtbar: true });
  });

  it('sucht Boden nur unter sich, auch wenn sich darüber ein Brett bewegt', () => {
    const parade = new Parade();
    parade.schliesseAn('oma');
    springeUndSteh(parade, 20);
    stehe(parade, 1, ({ y }) => (y >= 30 ? 30 : 0));
    expect(parade.reihe[0]?.y).toBe(0);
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
    expect(parade.reihe[0]).toMatchObject({ x: 24, y: 90, schwimmt: true });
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
