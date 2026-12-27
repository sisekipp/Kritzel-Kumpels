import { describe, expect, it } from 'vite-plus/test';
import type { Aufzeichnung } from '../../src/spiel/kern/aufzeichnung.ts';
import { KEINE_BAUTEILE } from '../../src/spiel/kern/bauteile/teile.ts';
import type { Bauteile } from '../../src/spiel/kern/bauteile/teile.ts';
import type { Level } from '../../src/spiel/kern/level.ts';
import { Wettlauf } from '../../src/spiel/kern/wettlauf.ts';

/** Läuft nur nach rechts und springt gleich am Anfang einmal. */
const WEG: Aufzeichnung = [
  [90, 1, false, false],
  [1, 1, true, false],
  [2000, 1, false, false],
];

function beginne(teile: Partial<Bauteile> = {}) {
  const level: Level = {
    welt: {
      breite: 5000,
      decke: 900,
      kaesten: [{ links: 0, rechts: 5000, unten: -150, oben: 0 }],
      linien: [],
    },
    boden: [],
    kisten: [],
    hindernisse: [],
    team: [],
    kumpelstellen: [],
    gefahren: [],
    stifte: [],
    verstecke: [],
    ruecksetzpunkte: [],
    deko: [],
    spielzeug: [],
    teile: { ...KEINE_BAUTEILE, ...teile },
    start: { x: 100, y: 0 },
    ziel: { x: 4000, y: 0 },
  };
  return new Wettlauf(level, 'pirat', WEG);
}

function laufe(freund: Wettlauf, vorne: number, schritte: number) {
  for (let i = 0; i < schritte; i += 1) {
    freund.schreite(vorne);
  }
  return freund.auftritt;
}

/** Wie weit er in zehn Schritten kommt. */
const weg = (vorne: number) => laufe(beginne(), vorne, 10).x - 100;

describe('Wettlauf', () => {
  it('beginnt am Start mit der Figur aus der Karte', () => {
    expect(beginne().auftritt).toMatchObject({ kennung: 'pirat', x: 100, y: 0, blick: 1 });
  });

  it('läuft voraus, wartet bei 620 Vorsprung und schaut zurück', () => {
    const freund = beginne();
    expect(laufe(freund, 100, 20)).toMatchObject({ blick: 1, laeuft: true, kennung: 'pirat' });
    const { x, ...rest } = laufe(freund, 100, 400);
    expect(x).toBeGreaterThan(720);
    expect(x).toBeLessThan(740);
    expect(rest).toMatchObject({ kennung: 'pirat', blick: -1, laeuft: false, amBoden: true });
    expect(laufe(freund, 300, 5)).toMatchObject({ blick: 1, laeuft: true });
  });

  it('springt erst zu Ende, bevor er wartet', () => {
    const freund = beginne();
    laufe(freund, 1000, 95);
    const inDerLuft = freund.auftritt;
    expect(inDerLuft.amBoden).toBe(false);
    expect(laufe(freund, 0, 1).x).toBeGreaterThan(inDerLuft.x);
    expect(laufe(freund, 0, 100)).toMatchObject({ y: 0, blick: -1 });
  });

  it('holt doppelt so schnell auf, wenn er weit hinten liegt', () => {
    expect(weg(3000)).toBeCloseTo(2 * weg(300), 5);
  });

  it('lässt kurz vor dem Ziel den Vortritt', () => {
    const { x, laeuft } = laufe(beginne(), 4000, 1500);
    expect(x).toBeGreaterThan(3670);
    expect(x).toBeLessThan(3700);
    expect(laeuft).toBe(false);
  });

  it('wartet auch mit dem Hüpfzauber, der ihn nie stehen lässt', () => {
    const freund = beginne({ zauber: 'huepf', zaubersterne: [{ x: 300, y: 100 }] });
    const { x, amBoden } = laufe(freund, 100, 600);
    expect(x).toBeLessThan(1300);
    expect(amBoden).toBe(true);
  });
});
