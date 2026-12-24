import { describe, expect, it } from 'vite-plus/test';
import { Bewegungsspur } from '../../src/spiel/kern/bewegungsspur.ts';
import type { Spurlage } from '../../src/spiel/kern/bewegungsspur.ts';

const stehend: Spurlage = {
  x: 0,
  amBoden: true,
  schwimmt: false,
  sichtbar: true,
  rutscht: false,
  laeuft: true,
};

/** Alle Spuren, wenn die Figur `schritte` Zeitschritte lang je `tempo` weit kommt. */
function laufe(schritte: number, tempo: number, teil: Partial<Spurlage> = {}, zaubert = false) {
  const spur = new Bewegungsspur();
  return Array.from({ length: schritte }, (_, i) => {
    const vorher = { ...stehend, ...teil, x: i * tempo };
    return spur.folge(vorher, { ...vorher, x: vorher.x + tempo }, zaubert);
  });
}

describe('Bewegungsspur', () => {
  it('staubt alle 82 Einheiten, in beide Richtungen', () => {
    const wann = laufe(6, 41).map((spuren) => spuren.length);
    expect(wann).toEqual([0, 1, 0, 1, 0, 1]);
    expect(laufe(2, -41).flat()).toEqual(['laufstaub']);
  });

  it('merkt sich den Rest, damit es gleichmäßig staubt', () => {
    expect(laufe(41, 10).flat()).toHaveLength(5);
  });

  it.each([
    ['im Stand', 0, {}],
    ['in der Luft', 50, { amBoden: false }],
    ['nach einem Versetzen', 100, {}],
    ['unsichtbar', 50, { sichtbar: false }],
    ['im Rohr', 50, { rutscht: true }],
    ['auf einer Lore', 50, { laeuft: false }],
  ] as const)('staubt nicht %s', (_, tempo, teil) => {
    expect(laufe(30, tempo, teil).flat()).toEqual([]);
  });

  it('fängt nach einem Sprung von vorne an', () => {
    const spur = new Bewegungsspur();
    const nach = { ...stehend, x: 60 };
    expect(spur.folge(stehend, nach, false)).toEqual([]);
    expect(spur.folge(nach, { ...nach, amBoden: false }, false)).toEqual([]);
    expect(spur.folge(stehend, nach, false)).toEqual([]);
    expect(spur.folge(stehend, nach, false)).toEqual(['laufstaub']);
  });

  it('blubbert im Wasser in ruhigem Takt, statt zu stauben', () => {
    const spuren = laufe(45, 50, { schwimmt: true });
    expect(spuren.flat()).toEqual(['blaeschen', 'blaeschen']);
    expect(spuren[19]).toEqual(['blaeschen']);
    expect(spuren[39]).toEqual(['blaeschen']);
  });

  it('glitzert, solange der Zauber wirkt', () => {
    const spuren = laufe(11, 0, {}, true);
    expect(spuren.flat()).toEqual(['glitzer', 'glitzer']);
    expect(spuren[4]).toEqual(['glitzer']);
    expect(spuren[9]).toEqual(['glitzer']);
  });
});
