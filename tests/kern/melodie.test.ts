import { expect, it } from 'vite-plus/test';
import {
  ACHTEL_S,
  BASS,
  frequenz,
  laengeS,
  legeZeitenFest,
  MELODIE,
} from '../../src/spiel/kern/melodie.ts';

it('stimmt Töne in Halbtonschritten', () => {
  expect(frequenz(0)).toBeCloseTo(261.63);
  expect(frequenz(12)).toBeCloseTo(523.26);
  expect(frequenz(-12)).toBeCloseTo(130.815);
});

it('reiht Töne aneinander und lässt Pausen frei', () => {
  const zeiten = legeZeitenFest([
    [0, 1],
    [undefined, 2],
    [12, 3],
  ]);
  expect(zeiten).toHaveLength(2);
  expect(zeiten[0]).toMatchObject({ beginnS: 0, dauerS: ACHTEL_S });
  expect(zeiten[1]?.beginnS).toBeCloseTo(3 * ACHTEL_S);
  expect(zeiten[1]?.dauerS).toBeCloseTo(3 * ACHTEL_S);
  expect(zeiten[1]?.frequenz).toBeCloseTo(523.26);
});

it('lässt Melodie und Bass gemeinsam nach acht Takten von vorne beginnen', () => {
  expect(laengeS(MELODIE)).toBeCloseTo(64 * ACHTEL_S);
  expect(laengeS(BASS)).toBeCloseTo(laengeS(MELODIE));
});
