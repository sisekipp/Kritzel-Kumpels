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

  it('lässt Nachzügler von der Liane zu Boden sinken, sobald die Figur steht', () => {
    const parade = new Parade();
    parade.schliesseAn('oma');
    for (let i = 0; i < 40; i += 1) {
      parade.schreite(beiX(i, { y: 300, amBoden: false, haengt: true }), () => 0);
    }
    expect(parade.reihe[0]?.haengt).toBe(true);
    for (let i = 0; i < 60; i += 1) {
      parade.schreite(beiX(40), () => 0);
    }
    expect(parade.reihe[0]).toMatchObject({ y: 0, amBoden: true, haengt: false });
  });
});
