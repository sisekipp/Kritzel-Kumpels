import { describe, expect, it } from 'vite-plus/test';
import { frequenz, halbtoene, leseTakte } from '../../../src/spiel/kern/musik/noten.ts';

describe('leseTakte', () => {
  it('liest Stufen, Oktaven, Längen und Pausen', () => {
    expect(leseTakte("5:2 1' 7, -:4 | 3")).toEqual([
      [
        { stufe: 5, achtel: 2 },
        { stufe: 8, achtel: 1 },
        { stufe: 0, achtel: 1 },
        { stufe: undefined, achtel: 4 },
      ],
      [{ stufe: 3, achtel: 1 }],
    ]);
  });

  it('kommt mit Zeilenumbrüchen zurecht und hält Unlesbares für eine Pause', () => {
    expect(leseTakte("1':2\n  2:2 |\n x5")).toEqual([
      [
        { stufe: 8, achtel: 2 },
        { stufe: 2, achtel: 2 },
      ],
      [{ stufe: undefined, achtel: 1 }],
    ]);
  });
});

describe('halbtoene', () => {
  it.each([
    [1, 'dur', 0],
    [3, 'dur', 4],
    [3, 'moll', 3],
    [7, 'moll', 10],
    [7, 'harmonisch', 11],
    [6, 'dorisch', 9],
    [7, 'mixolydisch', 10],
    [4, 'lydisch', 6],
    [8, 'dur', 12],
    [10, 'dur', 16],
    [0, 'dur', -1],
    [-6, 'dur', -12],
  ] as const)('zählt für Stufe %i in %s %i Halbtöne', (stufe, skala, erwartet) => {
    expect(halbtoene(stufe, skala)).toBe(erwartet);
  });
});

it('verdoppelt die Frequenz mit jeder Oktave', () => {
  expect(frequenz(0)).toBeCloseTo(261.63);
  expect(frequenz(9)).toBeCloseTo(440, 0);
  expect(frequenz(12)).toBeCloseTo(523.26);
  expect(frequenz(-12)).toBeCloseTo(130.815);
});
