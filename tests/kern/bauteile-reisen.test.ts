import { describe, expect, it } from 'vite-plus/test';
import { greifeZu, haenge, ortDesGriffs } from '../../src/spiel/kern/bauteile/griffe.ts';
import type { Reise } from '../../src/spiel/kern/bauteile/neuteile.ts';
import {
  bodenhoehe,
  KEINE_RITTE,
  reitlinien,
  reittempo,
} from '../../src/spiel/kern/bauteile/reittiere.ts';
import { KEINE_BAUTEILE } from '../../src/spiel/kern/bauteile/teile.ts';
import type { Reittier } from '../../src/spiel/kern/bauteile/teile.ts';
import { spuere } from '../../src/spiel/kern/bauteile/umgebung.ts';
import { figurdaten } from '../../src/spiel/kern/figurendaten.ts';
import { setzeEin } from '../../src/spiel/kern/spielfigur.ts';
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

const beiWeg = (weg: number) => new Map([['l', { weg, leer: 0 }]]);

describe('Lore', () => {
  const GLEIS = [
    { x: 600, y: 100 },
    { x: 1000, y: 100 },
    { x: 1400, y: 300 },
  ];
  const LORE: Reittier = {
    id: 'l',
    art: 'lore',
    ort: { x: 600, y: 100 },
    laenge: 800,
    gleis: GLEIS,
  };
  const teile = { ...KEINE_BAUTEILE, reittiere: [LORE] };

  const tempo = (unten: number) =>
    reittempo(teile, beiWeg(600), { links: 1170, rechts: 1230, unten, oben: 500 });

  it('folgt ihren Schienen', () => {
    expect(bodenhoehe(LORE, KEINE_RITTE)).toBe(100);
    expect(bodenhoehe(LORE, beiWeg(600))).toBe(200);
    expect(reitlinien(teile, beiWeg(600))[0]).toEqual([
      { x: 1105, y: 266 },
      { x: 1295, y: 266 },
    ]);
  });

  it('merkt ihren Gast auch, wenn sie unter ihm steigt oder fällt', () => {
    expect(tempo(266)).toBe(520);
    expect(tempo(243)).toBe(520);
    expect(tempo(242)).toBe(0);
    expect(tempo(290)).toBe(0);
  });

  it('trägt die Figur bergauf bis ans Ende', () => {
    const verlauf = fuehreVor(mitTeilen(teile), mal(200), setzeEin(steht('original1', 600, 166)));
    expect(verlauf.at(-1)?.x).toBeCloseTo(1406, 0);
    expect(verlauf.at(-1)?.y).toBeCloseTo(366, 0);
  });
});

describe('Strömung', () => {
  const flaeche = { links: 400, rechts: 800, unten: 0, oben: 500 };
  const teile = { ...KEINE_BAUTEILE, stroemungen: [{ flaeche, tempo: -140 }] };
  const bei = (x: number) =>
    spuere(teile, { links: x - 30, rechts: x + 30, unten: 0, oben: 200 }, false, 0).schub;

  it('schiebt nur, wen sie an der Körpermitte erfasst', () => {
    expect(bei(500)).toBe(-140);
    expect(bei(801)).toBe(0);
  });

  it('summiert sich mit einem Laufband', () => {
    const belaege = [{ art: 'rechts' as const, flaeche }];
    const umriss1 = { links: 470, rechts: 530, unten: 0, oben: 200 };
    expect(spuere({ ...teile, belaege }, umriss1, false, 0).schub).toBe(50);
  });

  it('treibt auch eine stehende Figur ab', () => {
    const verlauf = fuehreVor(mitTeilen({ stroemungen: teile.stroemungen }), mal(30));
    expect(verlauf.at(-1)?.x).toBeCloseTo(430, 0);
  });
});
