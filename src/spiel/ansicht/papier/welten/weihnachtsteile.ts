import { auge, block, eck, klebe, oval, punkt, strich } from '../formen.ts';
import { stern } from '../fundsachen.ts';
import type { Rahmen } from '../papier.ts';
import type { Stift } from '../zeichenblatt.ts';

const FESTLICH = ['#e4404c', '#ffc83c', '#4aa8e0', '#f088b0', '#58b868'] as const;
export const festfarbe = (i: number) => FESTLICH[i % FESTLICH.length] ?? FESTLICH[0];

/** Geschmückter Baum aus drei Papierlagen, um seinen Fuß gemalt. */
export function stelleTannenbaum(stift: Stift): void {
  klebe(stift, block([-14, -40], 28, 42, 3), '#8a5a3c', 4);
  for (const [i, [breit, unten, oben]] of (
    [
      [100, -34, -150],
      [80, -110, -214],
      [56, -180, -272],
    ] as const
  ).entries()) {
    klebe(
      stift,
      eck([-breit, unten], [0, oben], [breit, unten]),
      i % 2 === 0 ? '#3a9a68' : '#48ac74',
      5,
    );
    klebe(
      stift,
      eck(
        [-breit * 0.34, oben + (unten - oben) * 0.34],
        [0, oben],
        [breit * 0.34, oben + (unten - oben) * 0.34],
        [breit * 0.1, oben + 26],
        [-breit * 0.12, oben + 34],
      ),
      '#ffffff',
      0,
    );
    for (const [k, weit] of [-0.66, -0.2, 0.26, 0.68].entries()) {
      punkt(stift, [breit * weit, unten - 14 - (k % 2) * 13], 8, festfarbe(i + k));
    }
  }
  klebe(
    stift,
    { pfad: stern(0, -278, 24), rahmen: { x: -24, y: -302, breite: 48, hoehe: 48 } },
    '#ffd84c',
    3,
  );
}

/** Lebkuchenhaus mit Zuckerguss; an der Regenrinne hat schon jemand geknabbert. */
export function stelleLebkuchenhaus(stift: Stift): void {
  klebe(stift, block([-92, -128], 184, 130, 6), '#c07a44', 6);
  klebe(stift, block([44, -216], 32, 66, 3), '#c07a44', 4);
  klebe(stift, block([38, -224], 44, 14, 6), '#ffffff', 2);
  klebe(stift, eck([-118, -116], [0, -224], [118, -116]), '#a85c34', 6);
  strich(stift, ['#ffffff', 14], [-116, -120], [0, -224], [116, -120]);
  for (const [i, x] of [-94, -58, -22, 14, 50, 86].entries()) {
    klebe(stift, oval([x, -108], 17, 13 + (i % 2) * 7), '#ffffff', 2);
  }
  for (const [i, ort] of (
    [
      [-44, -142],
      [0, -182],
      [42, -142],
      [0, -142],
    ] as const
  ).entries()) {
    klebe(stift, oval(ort, 10, 10), festfarbe(i), 2);
  }
  klebe(stift, block([-24, -76], 48, 78, 22), '#7a4428', 3);
  strich(stift, ['#ffffff', 4], [-18, -54], [18, -54]);
  punkt(stift, [14, -34], 5, '#ffc83c');
  for (const x of [-74, 38]) {
    klebe(stift, block([x, -84], 36, 36, 6), '#ffe88a', 3);
    strich(stift, ['#ffffff', 4], [x + 18, -84], [x + 18, -48]);
    strich(stift, ['#ffffff', 4], [x, -66], [x + 36, -66]);
  }
  for (const x of [-104, 104]) {
    strich(stift, ['#ffffff', 13], [x, 0], [x, -62], [x - 9, -76], [x - 20, -66]);
    for (const y of [-8, -30, -52]) {
      strich(stift, ['#e4404c', 6], [x - 6, y], [x + 6, y - 9]);
    }
  }
}

function packePaket(stift: Stift, { x, y, breite, hoehe }: Rahmen, nummer: number): void {
  klebe(stift, block([x, y], breite, hoehe, 5), festfarbe(nummer), 5);
  strich(stift, ['#fff6dc', 9], [x + breite / 2, y], [x + breite / 2, y + hoehe]);
  strich(stift, ['#fff6dc', 9], [x, y + hoehe / 2], [x + breite, y + hoehe / 2]);
  klebe(stift, oval([x + breite / 2 - 13, y - 7], 13, 8, 0.4), '#fff6dc', 2);
  klebe(stift, oval([x + breite / 2 + 13, y - 7], 13, 8, -0.4), '#fff6dc', 2);
}

/** Geschenkeberg; aus dem obersten Paket schaut ein Pinguin. */
export function stapleGeschenke(stift: Stift): void {
  klebe(stift, oval([-18, -160], 23, 29), '#4a5478', 3);
  klebe(stift, oval([-14, -152], 14, 20), '#ffffff', 0);
  auge(stift, -20, -168, 6);
  auge(stift, -5, -168, 6);
  klebe(stift, eck([-18, -162], [-2, -162], [-10, -152]), '#ffa03c', 1);
  packePaket(stift, { x: -104, y: -72, breite: 92, hoehe: 72 }, 0);
  packePaket(stift, { x: 8, y: -86, breite: 98, hoehe: 86 }, 2);
  packePaket(stift, { x: -52, y: -140, breite: 74, hoehe: 62 }, 4);
  packePaket(stift, { x: 34, y: -134, breite: 54, hoehe: 44 }, 3);
}

/** Schneemann, der sich mit einem Eis am Stiel abkühlt. */
export function stelleSchneemann(stift: Stift): void {
  strich(stift, ['#8a5a3c', 6], [-34, -96], [-74, -126], [-86, -118]);
  strich(stift, ['#8a5a3c', 6], [34, -96], [70, -110]);
  klebe(stift, oval([0, -42], 56, 46), '#ffffff', 5);
  klebe(stift, oval([0, -106], 41, 36), '#ffffff', 4);
  klebe(stift, oval([0, -158], 31, 28), '#ffffff', 4);
  klebe(stift, block([-34, -138], 68, 13, 6), '#e4404c', 3);
  klebe(stift, block([12, -134], 16, 40, 4), '#e4404c', 2);
  klebe(stift, block([-34, -190], 68, 9, 3), '#3f4668', 3);
  klebe(stift, block([-22, -226], 44, 38, 3), '#3f4668', 3);
  for (const y of [-112, -94]) {
    punkt(stift, [-6, y], 5, '#3f4668');
  }
  auge(stift, -10, -164, 6);
  auge(stift, 11, -164, 6);
  klebe(stift, eck([-2, -156], [30, -150], [-2, -146]), '#ff8a3c', 1);
  strich(stift, ['#e8c088', 6], [72, -92], [72, -114]);
  klebe(stift, block([60, -154], 24, 42, 11), '#f088b0', 3);
}

/** Schlitten mit geschwungenen Kufen statt einer Lore. */
export function maleSchlitten(stift: Stift): void {
  klebe(
    stift,
    eck([14, 34], [8, 6], [28, 8], [44, 32], [186, 32], [208, 14], [224, 30], [202, 78], [34, 78]),
    '#d8343f',
    6,
  );
  strich(stift, ['#ffd84c', 6], [12, 12], [42, 38], [186, 38], [212, 22]);
  for (const x of [70, 114, 158]) {
    klebe(
      stift,
      { pfad: stern(x, 58, 12), rahmen: { x: x - 12, y: 46, breite: 24, hoehe: 24 } },
      '#ffd84c',
      1,
    );
  }
  // Die Verkleidung reicht bis über die Räder der Lore hinunter
  klebe(stift, block([28, 76], 176, 34, 10), '#a8283a', 4);
  klebe(
    stift,
    eck([4, 112], [208, 112], [229, 92], [228, 106], [212, 135], [10, 135]),
    '#ffc83c',
    3,
  );
}
