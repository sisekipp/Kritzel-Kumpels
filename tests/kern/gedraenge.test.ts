import { describe, expect, it } from 'vite-plus/test';
import { LOCKER, pruefeGedraenge } from '../../src/spiel/kern/gedraenge.ts';
import type { Gedraenge } from '../../src/spiel/kern/gedraenge.ts';

const FIGUR = { links: 470, rechts: 530, unten: 0, oben: 120 };
const HINDURCH: Gedraenge = { geklemmt: 0, hindurch: true };
/** Ein Ball, der von rechts so weit in der Figur steckt. */
const ball = (quer: number, unten = 0) => ({
  links: 530 - quer,
  rechts: 582 - quer,
  unten,
  oben: unten + 52,
});

function klemme(quer: number, schritte: number, steht = true): Gedraenge {
  let stand = LOCKER;
  for (let i = 0; i < schritte; i += 1) {
    stand = pruefeGedraenge(stand, FIGUR, ball(quer), steht);
  }
  return stand;
}

describe('pruefeGedraenge', () => {
  it('schiebt alles, was noch ausweichen kann', () => {
    expect(klemme(18, 30, false)).toEqual(LOCKER);
    expect(klemme(3, 30)).toEqual(LOCKER);
  });

  it('gibt sofort frei, was tief in der Figur steckt', () => {
    expect(klemme(19, 1, false).hindurch).toBe(true);
    const links = { links: 437, rechts: 489, unten: 0, oben: 52 };
    expect(pruefeGedraenge(LOCKER, FIGUR, links, false).hindurch).toBe(true);
  });

  it('gibt nach zehn Schritten frei, was an der stehenden Figur klemmt', () => {
    expect(klemme(9, 9)).toEqual({ geklemmt: 9, hindurch: false });
    expect(klemme(9, 10).hindurch).toBe(true);
  });

  it('zählt von vorn, sobald die Figur weitergeht', () => {
    expect(pruefeGedraenge(klemme(9, 9), FIGUR, ball(9), false)).toEqual(LOCKER);
  });

  it('stößt weg, worauf die Figur landet', () => {
    expect(pruefeGedraenge(LOCKER, FIGUR, ball(40, -26), true)).toEqual(LOCKER);
    expect(pruefeGedraenge(LOCKER, FIGUR, ball(40, -25), true).hindurch).toBe(true);
  });

  it('bleibt durchlässig, bis sich beide nicht mehr berühren', () => {
    expect(pruefeGedraenge(HINDURCH, FIGUR, ball(1), false)).toBe(HINDURCH);
    expect(pruefeGedraenge(HINDURCH, FIGUR, ball(0), false)).toEqual(LOCKER);
    expect(pruefeGedraenge(HINDURCH, FIGUR, ball(20, 119), false)).toBe(HINDURCH);
    expect(pruefeGedraenge(HINDURCH, FIGUR, ball(20, 120), false)).toEqual(LOCKER);
  });
});
