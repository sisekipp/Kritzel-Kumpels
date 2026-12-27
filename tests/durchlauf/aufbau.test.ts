import { describe, expect, it } from 'vite-plus/test';
import type { Level } from '../../src/spiel/kern/level.ts';
import { liesLevel, NUMMERN } from './karten.ts';

const LEVEL = NUMMERN.map((nummer) => ({ nummer, level: liesLevel(nummer) }));
const UMGEBAUT = LEVEL.filter(({ nummer }) => nummer > 1);

/** Wie hoch das Gelände Stück für Stück liegt, von links nach rechts. */
const gelaende = ({ boden }: Level): string =>
  [...boden]
    .sort((a, b) => a.links - b.links)
    .map(({ oben }) => oben)
    .join(' ');

/** Lage der Zauberbretter zueinander: Daran erkennt man den Aufstieg wieder. */
function aufstieg({ teile: { zauberbretter } }: Level): string {
  const kanten = zauberbretter.slice(0, 3).flatMap((linie) => linie.slice(0, 1));
  const [erste] = kanten;
  return erste === undefined
    ? ''
    : kanten.map(({ x, y }) => `${x - erste.x}/${y - erste.y}`).join(' ');
}

const wieOft = (werte: readonly string[]): number =>
  Math.max(...werte.map((wert) => werte.filter((anderer) => anderer === wert).length));

describe('Aufbau der Level', () => {
  it.each(UMGEBAUT)('Level $nummer hat Gelände auf mindestens drei Höhen', ({ level }) => {
    expect(new Set(level.boden.map(({ oben }) => oben)).size).toBeGreaterThanOrEqual(3);
  });

  it.each(UMGEBAUT)(
    'kommt man in Level $nummer über jede Stufe auch wieder zurück',
    ({ level }) => {
      const kanten = level.boden.flatMap((links) =>
        level.boden
          .filter((rechts) => rechts.links === links.rechts)
          .map((rechts) => Math.abs(rechts.oben - links.oben)),
      );
      expect(Math.max(0, ...kanten)).toBeLessThanOrEqual(150);
    },
  );

  it('gleicht in keinen zwei Leveln demselben Gelände', () => {
    expect(wieOft(UMGEBAUT.map(({ level }) => gelaende(level)))).toBe(1);
  });

  it('führt der Zauber in höchstens sechs Leveln über dieselben Bretter', () => {
    expect(wieOft(UMGEBAUT.map(({ level }) => aufstieg(level)))).toBeLessThanOrEqual(6);
  });

  it('wechselt der Aufstieg mit dem Zauber von Level zu Level', () => {
    const formen = LEVEL.map(({ level }) => aufstieg(level));
    expect(formen.filter((form, i) => form === formen[i - 1])).toEqual([]);
  });
});
