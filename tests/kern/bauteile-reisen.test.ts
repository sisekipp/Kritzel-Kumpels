import { describe, expect, it } from 'vite-plus/test';
import { greifeZu, haenge, ortDesGriffs } from '../../src/spiel/kern/bauteile/griffe.ts';
import type { Reise } from '../../src/spiel/kern/bauteile/neuteile.ts';
import { KEINE_BAUTEILE } from '../../src/spiel/kern/bauteile/teile.ts';
import { figurdaten } from '../../src/spiel/kern/figurendaten.ts';
import { umriss } from '../../src/spiel/kern/welt.ts';
import { fuehreVor, mal, mitTeilen, steht, taste } from './hilfe.ts';

const ROHR: Reise = {
  id: 'r',
  art: 'rohr',
  ort: { x: 700, y: 0 },
  weg: { x: 900, y: 300 },
  dauer: 60,
};
const BLASE: Reise = { ...ROHR, id: 'b', art: 'blase', ort: { x: 500, y: 300 }, dauer: 100 };
const rohrwelt = { ...KEINE_BAUTEILE, griffe: [ROHR] };
const figur = figurdaten('original1');
const { hoehe } = figur;

describe('Reise', () => {
  it('beginnt am Anfang, endet am Ende und bleibt dort', () => {
    expect(ortDesGriffs(ROHR, 999)).toEqual({ x: 700, y: 0 });
    expect(ortDesGriffs(ROHR, 0, 30).x).toBeCloseTo(1150);
    expect(ortDesGriffs(ROHR, 0, 30).y).toBeCloseTo(150);
    expect(ortDesGriffs(ROHR, 0, 60)).toEqual({ x: 1600, y: 300 });
    expect(ortDesGriffs(ROHR, 0, Infinity)).toEqual({ x: 1600, y: 300 });
  });

  it('hält Rohr, Portal und Seilbahn auf gerader Bahn', () => {
    for (const art of ['rohr', 'portal', 'seilbahn'] as const) {
      expect(ortDesGriffs({ ...BLASE, art }, 25, 0).y).toBe(300);
    }
  });

  it('schwebt in der Luft auf und ab', () => {
    const viertel = (Math.acos(1 - 2 * 0.125) / Math.PI) * 100;
    expect(ortDesGriffs(BLASE, 0, viertel).y).toBeCloseTo(300 + 0.125 * 300 + 34);
    expect(ortDesGriffs(BLASE, 0, 100).y).toBeCloseTo(600);
  });
});

const saugt = (x: number, y = 0, griffpause = 0) => {
  const koerper = { ...steht('original1', x, y), griffpause };
  return greifeZu(rohrwelt, koerper, umriss(koerper, figur), 0)?.id;
};

describe('Rohr', () => {
  it('saugt nur an, wer vor der Öffnung steht', () => {
    expect(saugt(667)).toBe('r');
    expect(saugt(666)).toBeUndefined();
    expect(saugt(733)).toBe('r');
    expect(saugt(734)).toBeUndefined();
    expect(saugt(700, 59)).toBe('r');
    expect(saugt(700, 60)).toBeUndefined();
    expect(saugt(700, 0, 1)).toBeUndefined();
  });

  it('saugt auch als Portal an, an der Seilbahn muss man sich festhalten', () => {
    const koerper = steht('original1', 700);
    const faehrtMit = (art: Reise['art']) =>
      greifeZu(
        { ...KEINE_BAUTEILE, griffe: [{ ...ROHR, art }] },
        koerper,
        umriss(koerper, figur),
        0,
      );
    expect(faehrtMit('portal')?.id).toBe('r');
    expect(faehrtMit('seilbahn')).toBeUndefined();
  });

  it('lässt sich nicht wie eine Liane an den Händen greifen', () => {
    const koerper = { ...steht('original1', 700, -hoehe * 0.8), amBoden: false, luftschritte: 99 };
    expect(greifeZu(rohrwelt, koerper, umriss(koerper, figur), 0)).toBeUndefined();
  });

  it('hält fest, bis die Reise vorbei ist, und spuckt dann aus', () => {
    const mitte = { ...steht('original1', 700), griff: 'r', griffzeit: 29 };
    const punkt = { hoehe, uhr: 5 };
    const unterwegs = haenge(mitte, ROHR, taste({ springt: true }), punkt);
    expect(unterwegs).toMatchObject({ griff: 'r', griffzeit: 30, x: 1150 });
    expect(unterwegs.y).toBeCloseTo(150);
    const ende = haenge({ ...mitte, griffzeit: 59 }, ROHR, taste({}), punkt);
    expect(ende).toMatchObject({
      griff: '',
      griffzeit: 0,
      x: 1600,
      y: 300,
      steigen: 1000,
      wurf: 0,
    });
    expect(ende.griffpause).toBeGreaterThan(0);
  });

  it('befördert die Figur im Level von selbst ans andere Ende', () => {
    const level = mitTeilen(rohrwelt, {
      welt: {
        ...mitTeilen({}).welt,
        linien: [
          [
            { x: 1500, y: 300 },
            { x: 1700, y: 300 },
          ],
        ],
      },
    });
    const verlauf = fuehreVor(level, [...mal(35, { laufen: 1 }), ...mal(120)]);
    const vorfaelle = verlauf.flatMap(({ figur: f }) => f.vorfaelle.map(({ art }) => art));
    expect(vorfaelle).toEqual(['gegriffen', 'abgesetzt']);
    expect(verlauf.at(-1)).toMatchObject({ x: 1600, y: 300, amBoden: true });
  });
});

describe('Rohr über einer Gefahr', () => {
  it('schützt die Figur, bis sie wieder draußen ist', () => {
    const gefahren = [{ links: 900, rechts: 1100, unten: 0, oben: 500 }];
    const verlauf = fuehreVor(mitTeilen(rohrwelt, { gefahren }), [
      ...mal(35, { laufen: 1 }),
      ...mal(50),
    ]);
    expect(verlauf.some(({ figur: f }) => f.rutscht)).toBe(true);
    expect(verlauf.every(({ figur: f }) => f.wartet === 0)).toBe(true);
  });
});

describe('Seifenblase', () => {
  const level = mitTeilen({ griffe: [BLASE] });
  const hinein = [{ springt: true }, ...mal(40)];

  it('trägt ein Stück und platzt dann', () => {
    const verlauf = fuehreVor(level, [...hinein, ...mal(200)]);
    expect(Math.max(...verlauf.map(({ y }) => y))).toBeGreaterThan(460);
    expect(verlauf.at(-1)).toMatchObject({ griff: '', x: 1400, y: 0 });
  });

  it('gibt beim Springen früher frei, ohne dass sie das Ende meldet', () => {
    const verlauf = fuehreVor(level, [...hinein, ...mal(20), { springt: true }, ...mal(90)]);
    const arten = verlauf.flatMap(({ figur: f }) => f.vorfaelle.map(({ art }) => art));
    expect(arten).toEqual(['gegriffen']);
    expect(verlauf.at(-1)).toMatchObject({ griff: '', y: 0, amBoden: true });
  });

  it('wirft in die Richtung, in die sie gerade fliegt', () => {
    const mitte = { ...steht('original1', 700), griff: 'b', griffzeit: 49 };
    const { wurf } = haenge(mitte, BLASE, taste({ springt: true }), { hoehe, uhr: 0 });
    expect(wurf).toBeGreaterThan(780);
  });
});
