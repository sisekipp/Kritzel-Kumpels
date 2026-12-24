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
  haengt: false,
  rutscht: false,
  laeuft: false,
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

describe('Parade in den Pausen', () => {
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
    expect(hoehen[0]).toBeCloseTo(40, 0);
    expect(parade.reihe[0]).toMatchObject({ x: 100 - 16, y: 0, amBoden: true });
  });

  it('fliegt über einem Abgrund weiter bis zur Figur und wartet dann auf seinen Abstand', () => {
    const parade = new Parade();
    parade.schliesseAn('oma');
    springeUndSteh(parade, 40, () => Number.NEGATIVE_INFINITY);
    expect(parade.reihe[0]).toMatchObject({ x: 60, y: 0, amBoden: true, sichtbar: true });
    laufe(parade, 16, 61);
    expect(parade.reihe[0]).toMatchObject({ x: 60, y: 0, amBoden: true });
    laufe(parade, 24, 77);
    expect(parade.reihe[0]).toMatchObject({ x: 100 - 16, amBoden: true });
  });

  it('behält seinen Platz in der Reihe, wenn die Figur nur kurz über einem Abgrund wartet', () => {
    const parade = new Parade();
    parade.schliesseAn('oma');
    parade.schliesseAn('koch');
    springeUndSteh(parade, 2, () => Number.NEGATIVE_INFINITY);
    laufe(parade, 1, 61);
    expect(parade.reihe[0]?.x).toBe(46);
    expect(parade.reihe[1]?.x).toBe(30);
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
    laufe(parade, 5, 61);
    expect(parade.reihe[0]).toMatchObject({ x: 60, y: 0, sichtbar: true });
  });

  it('hält nach einem Sturz die Reihenfolge, auch wenn die Figur bald stehen bleibt', () => {
    const parade = new Parade();
    parade.schliesseAn('oma');
    parade.schliesseAn('koch');
    for (let i = 0; i < 60; i += 1) {
      parade.schreite(beiX(400, { y: -260, amBoden: false, sichtbar: false }), () => 0);
    }
    laufe(parade, 26, 35);
    expect(parade.reihe.map(({ sichtbar }) => sichtbar)).toEqual([true, false]);
    stehe(parade, 2);
    expect(parade.reihe[0]).toMatchObject({ x: 44, sichtbar: true });
    expect(parade.reihe[1]).toMatchObject({ x: 35, sichtbar: true });
  });

  it('gleitet nach einem Sturz in der Nähe nicht durch den Boden', () => {
    const parade = new Parade();
    parade.schliesseAn('oma');
    for (let i = 0; i < 40; i += 1) {
      parade.schreite(beiX(400, { y: -260, amBoden: false, sichtbar: false }), () => 0);
    }
    stehe(parade, 2);
    expect(parade.reihe[0]).toMatchObject({ x: 60, y: 0, sichtbar: true });
  });

  it('schwimmt erst, wenn er im Wasser angekommen ist', () => {
    const parade = new Parade();
    parade.schliesseAn('oma');
    laufe(parade, 20, -200);
    const imWasser = beiX(60, { y: -90, schwimmt: true });
    for (let i = 0; i < 18; i += 1) {
      parade.schreite(imWasser, () => Number.NEGATIVE_INFINITY);
    }
    expect(parade.reihe[0]).toMatchObject({ schwimmt: false, amBoden: false });
    for (let i = 0; i < 20; i += 1) {
      parade.schreite(imWasser, () => Number.NEGATIVE_INFINITY);
    }
    expect(parade.reihe[0]).toMatchObject({ x: 60, y: -90, schwimmt: true });
  });

  it('hält auch beim schnellsten Kanonenschuss mit', () => {
    const parade = new Parade();
    parade.schliesseAn('oma');
    laufe(parade, 20);
    for (let i = 1; i <= 20; i += 1) {
      const flug = { y: i * 31, amBoden: false, fliegt: true };
      parade.schreite(beiX(20 + i * 17, flug), () => 0);
    }
    expect(parade.reihe[0]).toMatchObject({ x: 20 + 4 * 17, y: 4 * 31, fliegt: true });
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
});
