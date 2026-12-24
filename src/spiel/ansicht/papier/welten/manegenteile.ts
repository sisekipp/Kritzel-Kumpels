import { auge, block, eck, klebe, laechle, oval, punkt, strich } from '../formen.ts';
import type { Rahmen } from '../papier.ts';
import { RAND } from '../pappteile.ts';
import type { Stift } from '../zeichenblatt.ts';
import { buntes } from './jahrmarktteile.ts';

const ROT = '#e4505a';
const GOLD = '#ffd043';
const CREME = '#fff6e0';

/** Zirkushund, Löwe und Clown sitzen auf solchen Podesten. */
export function stellePodest(stift: Stift, x: number, y: number, mass: number): void {
  stift.save();
  stift.translate(x, y);
  stift.scale(mass, mass);
  for (const [oben, halb, farbe] of [
    [-54, 92, '#3d94d6'],
    [-104, 66, ROT],
  ] as const) {
    klebe(
      stift,
      eck([-halb + 10, oben], [halb - 10, oben], [halb, oben + 54], [-halb, oben + 54]),
      farbe,
      5,
    );
    for (let i = -1; i < 2; i += 1) {
      const weit = i * halb * 0.58;
      klebe(
        stift,
        eck([weit - 13, oben + 32], [weit, oben + 14], [weit + 13, oben + 32], [weit, oben + 48]),
        GOLD,
        1,
      );
    }
    klebe(stift, block([-halb + 2, oben - 8], halb * 2 - 4, 15, 6), GOLD, 3);
  }
  stift.restore();
}

/** Löwe mit Lampenfieber. */
export function setzeLoewen(stift: Stift, x: number, y: number): void {
  strich(stift, ['#d8923a', 8], [x - 38, y - 10], [x - 66, y - 26], [x - 62, y - 54]);
  punkt(stift, [x - 62, y - 58], 10, '#a8581c');
  klebe(stift, oval([x, y - 36], 44, 38), '#f0b45a', 4);
  klebe(stift, oval([x - 20, y - 8], 18, 10), '#f0b45a', 3);
  klebe(stift, oval([x + 22, y - 8], 18, 10), '#f0b45a', 3);
  const maehne = Array.from({ length: 24 }, (_, i) => {
    const [winkel, weit] = [(i / 24) * 2 * Math.PI, i % 2 === 0 ? 54 : 42];
    return [x + 6 + Math.cos(winkel) * weit, y - 92 + Math.sin(winkel) * weit] as const;
  });
  klebe(stift, eck(...maehne), '#c86a24', 4);
  klebe(stift, oval([x + 6, y - 92], 33, 31), '#f8c874', 3);
  auge(stift, x - 6, y - 98, 8);
  auge(stift, x + 20, y - 98, 8);
  punkt(stift, [x + 8, y - 84], 6, '#7a3a20');
  laechle(stift, x + 8, y - 80, 9);
}

/** Clown mit roter Nase; er jongliert mit drei Bällen. */
export function stelleClown(stift: Stift, x: number, y: number): void {
  klebe(stift, oval([x - 24, y - 6], 26, 10), ROT, 3);
  klebe(stift, oval([x + 24, y - 6], 26, 10), ROT, 3);
  strich(stift, ['#57b95d', 14], [x - 28, y - 80], [x - 62, y - 100]);
  strich(stift, ['#57b95d', 14], [x + 28, y - 80], [x + 62, y - 100]);
  klebe(
    stift,
    eck([x - 26, y - 92], [x + 26, y - 92], [x + 42, y - 12], [x - 42, y - 12]),
    GOLD,
    5,
  );
  for (const [i, hoch] of [74, 50, 28].entries()) {
    punkt(stift, [x, y - hoch], 7, buntes(i + 2));
  }
  klebe(stift, oval([x - 32, y - 122], 18, 20), '#f59b32', 3);
  klebe(stift, oval([x + 32, y - 122], 18, 20), '#f59b32', 3);
  klebe(stift, oval([x, y - 120], 31, 31), '#fff0dc', 4);
  auge(stift, x - 11, y - 128, 7);
  auge(stift, x + 11, y - 128, 7);
  punkt(stift, [x, y - 116], 9, ROT);
  laechle(stift, x, y - 112, 14);
  klebe(stift, eck([x - 20, y - 146], [x + 6, y - 196], [x + 20, y - 146]), '#3d94d6', 3);
  punkt(stift, [x + 6, y - 196], 8, CREME);
  for (const [i, [weit, hoch]] of (
    [
      [-52, 176],
      [2, 232],
      [56, 178],
    ] as const
  ).entries()) {
    klebe(stift, oval([x + weit, y - hoch], 14, 14), buntes(i), 3);
  }
}

/** Offene Kiste, aus der Kostüme quellen. */
export function stelleClownkiste(stift: Stift): void {
  klebe(stift, eck([22, 98], [40, 26], [232, 14], [230, 98]), '#8a4a9c', 5);
  strich(stift, ['#5c2f6c', 5], [46, 88], [54, 40], [216, 30], [212, 88]);
  klebe(stift, oval([70, 84], 34, 28), '#f59b32', 4);
  klebe(stift, oval([106, 74], 32, 30), '#f59b32', 4);
  klebe(stift, eck([134, 100], [168, 26], [192, 100]), '#3d94d6', 4);
  punkt(stift, [168, 24], 11, CREME);
  klebe(stift, eck([192, 96], [246, 66], [246, 112], [200, 104]), ROT, 3);
  punkt(stift, [222, 90], 6, CREME);
  klebe(stift, block([18, 94], 218, 104, 8), ROT, 6);
  for (const x of [32, 98, 164]) {
    klebe(stift, eck([x + 28, 108], [x + 52, 146], [x + 28, 184], [x + 4, 146]), GOLD, 2);
  }
  klebe(stift, block([10, 88], 234, 18, 6), GOLD, 4);
  // Der Riesenschuh wollte nicht mehr hinein
  klebe(stift, oval([264, 184], 42, 15), '#57b95d', 4);
  klebe(stift, block([228, 146], 36, 42, 10), '#57b95d', 3);
  strich(stift, [CREME, 4], [236, 162], [258, 160]);
}

/** Kisten wie Zirkustrommeln: rot-weiße Rauten zwischen goldenen Reifen. */
export function beklebeTrommel(stift: Stift, { x, y, breite, hoehe }: Rahmen): void {
  const [spalten, reihen] = [
    Math.max(1, Math.round(breite / 56)),
    Math.max(1, Math.round(hoehe / 66)),
  ];
  const [breit, hoch] = [breite / spalten, hoehe / reihen];
  for (let reihe = 0; reihe < reihen; reihe += 1) {
    for (let spalte = 0; spalte < spalten; spalte += 1) {
      const [mx, my] = [x + (spalte + 0.5) * breit, y + (reihe + 0.5) * hoch];
      const raute = eck(
        [mx, my - hoch / 2],
        [mx + breit / 2, my],
        [mx, my + hoch / 2],
        [mx - breit / 2, my],
      );
      stift.fillStyle = (spalte + reihe) % 2 === 0 ? ROT : '#3d94d6';
      stift.fill(raute.pfad);
      punkt(stift, [mx, my], 6, GOLD);
    }
  }
  klebe(stift, block([x - 6, y], breite + 12, 15, 0), GOLD, 3);
  klebe(stift, block([x - 6, y + hoehe - 15], breite + 12, 15, 0), GOLD, 3);
}

/** Nagelbrett des Fakirs. */
export function stelleNagelbrett(stift: Stift, breite: number, hoehe: number): void {
  const unten = RAND + hoehe;
  const anzahl = Math.max(3, Math.round(breite / 22));
  for (let i = 0; i < anzahl; i += 1) {
    const x = RAND + ((i + 0.5) / anzahl) * breite;
    const oben = unten - hoehe * (0.86 + (i % 2) * 0.12);
    klebe(stift, eck([x - 8, unten - 10], [x, oben], [x + 8, unten - 10]), '#dfe6f2', 2);
  }
  klebe(stift, block([RAND, unten - 17], breite, 17, 5), '#8a4a9c', 4);
  for (let x = RAND + 14; x < RAND + breite - 6; x += 28) {
    punkt(stift, [x, unten - 9], 4, GOLD);
  }
}
