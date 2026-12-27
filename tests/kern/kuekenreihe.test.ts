import { describe, expect, it } from 'vite-plus/test';
import type { Auftritt } from '../../src/spiel/kern/antrieb.ts';
import { Kuekenreihe } from '../../src/spiel/kern/kuekenreihe.ts';

const beiX = (x: number, y = 0, sichtbar = true): Auftritt => ({
  kennung: 'original1',
  x,
  y,
  blick: 1,
  amBoden: true,
  einsatz: false,
  sichtbar,
  schwimmt: false,
  fliegt: false,
  haengt: false,
  rutscht: false,
  laeuft: true,
});
const eben = () => 0;

function laufe(reihe: Kuekenreihe, von: number, schritte: number, y = 0): void {
  for (let i = 1; i <= schritte; i += 1) {
    reihe.schreite(beiX(von + i * 7, y), eben);
  }
}

describe('Kükenreihe', () => {
  it('trippelt mit Abstand hinter der Spielfigur her, das erste Küken vorne', () => {
    const reihe = new Kuekenreihe();
    reihe.schliesseAn('1', { x: 0, y: 0 });
    reihe.schliesseAn('2', { x: 0, y: 0 });
    laufe(reihe, 0, 100);
    expect(reihe.reihe).toMatchObject([
      { id: '1', x: 700 - 12 * 7, y: 0, blick: 1, laeuft: true },
      { id: '2', x: 700 - 21 * 7, y: 0, blick: 1, laeuft: true },
    ]);
  });

  it('bleibt stehen und sinkt zu Boden, wenn die Spielfigur steht', () => {
    const reihe = new Kuekenreihe();
    reihe.schliesseAn('1', { x: 0, y: 200 });
    laufe(reihe, 0, 60, 200);
    const { x } = reihe.reihe[0] ?? { x: 0 };
    for (let i = 0; i < 50; i += 1) {
      reihe.schreite(beiX(420, 200), eben);
    }
    expect(reihe.reihe).toMatchObject([{ x, y: 0, laeuft: false }]);
  });

  it('flattert über einem Abgrund auf der Stelle', () => {
    const reihe = new Kuekenreihe();
    reihe.schliesseAn('1', { x: 50, y: 80 });
    reihe.schreite(beiX(0), eben);
    reihe.schreite(beiX(0), () => -Infinity);
    expect(reihe.reihe[0]?.y).toBe(80);
  });

  it('läuft auch zurück und schaut dabei nach links', () => {
    const reihe = new Kuekenreihe();
    reihe.schliesseAn('1', { x: 900, y: 0 });
    for (let i = 0; i < 60; i += 1) {
      reihe.schreite(beiX(900 - i * 7), eben);
    }
    expect(reihe.reihe[0]).toMatchObject({ blick: -1, laeuft: true });
  });

  it('wartet nach einem Sturz und ist danach gleich wieder dabei', () => {
    const reihe = new Kuekenreihe();
    reihe.schliesseAn('1', { x: 5000, y: 0 });
    reihe.schreite(beiX(0, 0, false), eben);
    expect(reihe.reihe[0]?.x).toBe(5000);
    laufe(reihe, 0, 20);
    expect(reihe.reihe[0]?.x).toBeLessThan(200);
  });
});
