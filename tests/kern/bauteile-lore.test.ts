import { describe, expect, it } from 'vite-plus/test';
import {
  bodenhoehe,
  KEINE_RITTE,
  reitlinien,
  reittempo,
} from '../../src/spiel/kern/bauteile/reittiere.ts';
import { KEINE_BAUTEILE } from '../../src/spiel/kern/bauteile/teile.ts';
import type { Reittier } from '../../src/spiel/kern/bauteile/teile.ts';
import { spuere } from '../../src/spiel/kern/bauteile/umgebung.ts';
import { setzeEin } from '../../src/spiel/kern/spielfigur.ts';
import { fuehreVor, mal, mitTeilen, steht } from './hilfe.ts';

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

  const tempo = (unten: number, x = 1200) =>
    reittempo(teile, beiWeg(600), { links: x - 30, rechts: x + 30, unten, oben: 500 });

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
    expect(tempo(266, 1324)).toBe(520);
    expect(tempo(266, 1325)).toBe(0);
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
