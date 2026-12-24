import { describe, expect, it } from 'vite-plus/test';
import {
  KEINE_RITTE,
  ortDesReittiers,
  reite,
  reitlinien,
  reittempo,
} from '../../src/spiel/kern/bauteile/reittiere.ts';
import { KEINE_BAUTEILE } from '../../src/spiel/kern/bauteile/teile.ts';
import type { Reittier } from '../../src/spiel/kern/bauteile/teile.ts';
import { setzeEin } from '../../src/spiel/kern/spielfigur.ts';
import { fuehreVor, mal, mitTeilen, steht } from './hilfe.ts';

const DINO: Reittier = { id: 'd', art: 'dino', ort: { x: 600, y: 0 }, laenge: 1000 };
const teile = { ...KEINE_BAUTEILE, reittiere: [DINO] };
const beiX = (x: number, unten = 130) => ({ links: x - 30, rechts: x + 30, unten, oben: 260 });
const ritt = (weg: number, leer = 0) => new Map([['d', { weg, leer }]]);

describe('Reittier', () => {
  it('wartet an seinem Platz und trägt auf dem Rücken', () => {
    expect(ortDesReittiers(DINO, KEINE_RITTE)).toBe(600);
    expect(ortDesReittiers(DINO, ritt(80))).toBe(680);
    expect(reitlinien(teile, ritt(100))).toEqual([
      [
        { x: 605, y: 130 },
        { x: 795, y: 130 },
      ],
    ]);
  });

  it('läuft nur mit Gast und nur bis ans Ende', () => {
    expect(reittempo(teile, KEINE_RITTE, beiX(600))).toBe(330);
    expect(reittempo(teile, KEINE_RITTE, beiX(600, 100))).toBe(0);
    expect(reittempo(teile, KEINE_RITTE, beiX(800))).toBe(0);
    expect(reittempo(teile, ritt(999), beiX(1600))).toBe(330);
    expect(reittempo(teile, ritt(1000), beiX(1600))).toBe(0);
  });

  it('bleibt genau unter seinem Gast', () => {
    const steigtAuf = reite(teile, KEINE_RITTE, { flaeche: beiX(650), amBoden: true });
    expect(steigtAuf).toEqual(ritt(50));
    expect(reite(teile, ritt(50), { flaeche: beiX(560), amBoden: true })).toEqual(ritt(0));
    expect(reite(teile, ritt(990), { flaeche: beiX(1650), amBoden: true })).toEqual(ritt(1000));
  });

  it('läuft beim Springen unter dem Gast mit, aber nicht ewig', () => {
    const springt = { flaeche: beiX(700, 300), amBoden: false };
    expect(reite(teile, ritt(50, 3), springt)).toEqual(ritt(100, 4));
    expect(reite(teile, ritt(50, 79), springt)).toEqual(ritt(100, 80));
    expect(reite(teile, ritt(50, 80), springt)).toEqual(ritt(50, 81));
  });

  it('kehrt um, wenn der Gast abgestiegen ist', () => {
    const daneben = { flaeche: beiX(900, 0), amBoden: true };
    expect(reite(teile, KEINE_RITTE, daneben)).toEqual(KEINE_RITTE);
    expect(reite(teile, ritt(50, 3), daneben)).toEqual(ritt(50, 81));
    expect(reite(teile, ritt(50, 239), daneben)).toEqual(ritt(50, 240));
    expect(reite(teile, ritt(50, 240), daneben)).toEqual(KEINE_RITTE);
  });

  it('kostet nichts, wenn es keine Reittiere gibt', () => {
    const ritte = ritt(1);
    const figur = { flaeche: beiX(0), amBoden: true };
    expect(reite(KEINE_BAUTEILE, ritte, figur)).toBe(ritte);
  });
});

describe('Reiten im Level', () => {
  const level = mitTeilen({ reittiere: [DINO] });
  const oben = setzeEin(steht('original1', 600, 130));

  it('trägt die Figur ohne eine Taste bis ans Ende des Wegs', () => {
    const verlauf = fuehreVor(level, mal(240), oben);
    expect(verlauf[59]?.x).toBeCloseTo(930, 0);
    expect(verlauf[59]?.y).toBe(130);
    expect(verlauf.at(-1)?.x).toBeCloseTo(1600, -1);
    expect(verlauf.at(-1)?.y).toBe(130);
  });

  it('fängt die Figur nach einem Sprung wieder auf', () => {
    const eingaben = [...mal(20), { springt: true }, ...mal(70, { laufen: 1 as const })];
    const verlauf = fuehreVor(level, eingaben, oben);
    expect(Math.max(...verlauf.map(({ y }) => y))).toBeGreaterThan(300);
    expect(verlauf.at(-1)).toMatchObject({ y: 130, amBoden: true });
  });

  it('lässt die Figur am Ende nach vorne absteigen', () => {
    const verlauf = fuehreVor(level, mal(300, { laufen: 1 }), oben);
    expect(verlauf.at(-1)?.y).toBe(0);
    expect(verlauf.at(-1)?.x).toBeGreaterThan(1750);
  });
});
