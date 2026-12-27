import type { Level } from '../../src/spiel/kern/level.ts';

type Stifte = Level['stifte'];

/** Stifte an einer Seilbahn gehören zusammen: Wer zu früh loslässt, kommt nicht mehr zurück. */
export function buendleAmSeil({ stifte, teile }: Level): Stifte[] {
  const fahrten = teile.griffe.flatMap((griff) => {
    if (griff.art !== 'seilbahn') {
      return [];
    }
    const { ort, weg } = griff;
    const daran = stifte.filter(({ x, y }) => x > ort.x && x < ort.x + weg.x && y < ort.y && y > 0);
    return daran.length > 0 ? [daran] : [];
  });
  const gebuendelt = new Set(fahrten.flat());
  return [...fahrten, ...stifte.filter((stift) => !gebuendelt.has(stift)).map((stift) => [stift])];
}
