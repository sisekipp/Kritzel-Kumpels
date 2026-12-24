import { auge, block, eck, klebe, kuppel, oval, punkt, strich } from '../formen.ts';
import { RAND } from '../pappteile.ts';
import type { Stift } from '../zeichenblatt.ts';
import type { Kleinteil } from './nahes.ts';

const KORALLEN = ['#ff7a8a', '#ffb04a', '#c77ae0', '#ff9ac8'] as const;
export const korallenfarbe = (i: number) => KORALLEN[i % KORALLEN.length] ?? KORALLEN[0];

/** Verzweigte Koralle; jeder Ast endet in einer runden Knospe. */
export function stelleKoralle(
  stift: Stift,
  { x, y, hoehe, farbe }: { x: number; y: number; hoehe: number; farbe: string },
): void {
  const ast = (von: readonly [number, number], bis: readonly [number, number], dick: number) => {
    strich(stift, ['rgb(60 40 70 / 45%)', dick + 7], von, bis);
    strich(stift, [farbe, dick], von, bis);
    punkt(stift, bis, dick * 0.72, farbe);
    punkt(stift, [bis[0] - dick * 0.2, bis[1] - dick * 0.2], dick * 0.24, 'rgb(255 255 255 / 60%)');
  };
  const h = hoehe;
  for (const [ax, ay, bx, by, dick] of [
    [0, 0, -0.3, -0.62, 0.1],
    [0, 0, 0.32, -0.66, 0.1],
    [-0.16, -0.34, -0.5, -0.4, 0.08],
    [0.17, -0.36, 0.52, -0.42, 0.08],
    [0.02, -0.5, 0.2, -0.86, 0.08],
    [0, 0, 0, -0.94, 0.13],
  ] as const) {
    ast([x + ax * h, y + ay * h], [x + bx * h, y + by * h], dick * h);
  }
}

/** Fächerkoralle aus vielen feinen Rippen. */
export function stelleFaecher(stift: Stift, x: number, y: number, radius: number): void {
  strich(stift, ['#8a3f8a', 13], [x, y], [x, y - radius * 0.4]);
  klebe(stift, kuppel(x, y - radius * 0.3, radius, radius), '#d07ac8', 4);
  for (let i = 1; i < 8; i += 1) {
    const winkel = Math.PI + (i / 8) * Math.PI;
    const ende = [x + Math.cos(winkel) * radius, y - radius * 0.3 + Math.sin(winkel) * radius];
    strich(stift, ['#a04f9e', 4], [x, y - radius * 0.3], [ende[0] ?? x, ende[1] ?? y]);
  }
}

export function stelleSeetang(stift: Stift, x: number, y: number, hoehe: number): void {
  for (const [weit, anteil, farbe] of [
    [-26, 0.72, '#2f8f6a'],
    [24, 0.8, '#3fae78'],
    [0, 1, '#57c48a'],
  ] as const) {
    const punkte = Array.from({ length: 11 }, (_, i) => {
      const t = i / 10;
      const schwung = Math.sin(t * 7 + weit) * 15 * t;
      return [x + weit * (0.4 + t * 0.6) + schwung, y - hoehe * anteil * t] as const;
    });
    strich(stift, ['rgb(20 60 60 / 40%)', 21], ...punkte);
    strich(stift, [farbe, 15], ...punkte);
    punkte.slice(2, -1).forEach(([px, py], i) => {
      const seite = i % 2 === 0 ? 1 : -1;
      klebe(stift, oval([px + seite * 14, py], 15, 7, seite * -0.5), farbe, 1);
    });
  }
}

/** Versunkenes Schiff, das schief im Sand steckt. */
export function legeWrack(stift: Stift, x: number, y: number): void {
  stift.save();
  stift.translate(x, y);
  stift.rotate(-0.13);
  strich(stift, ['#5a3c2c', 15], [10, -90], [24, -270]);
  klebe(stift, eck([24, -252], [120, -214], [108, -150], [20, -160]), '#d8cba8', 3);
  klebe(stift, oval([76, -196], 15, 15), '#3a4a60', 0);
  klebe(
    stift,
    eck([-170, -112], [-120, -92], [110, -92], [178, -140], [140, 6], [-116, 6]),
    '#8a5f42',
    6,
  );
  for (const hoch of [-66, -38, -10]) {
    strich(stift, ['#66432e', 4], [-136, hoch], [146, hoch]);
  }
  for (const weit of [-80, -20, 40, 96]) {
    klebe(stift, oval([weit, -54], 14, 14), '#e0b050', 2);
    klebe(stift, oval([weit, -54], 9, 9), '#244a68', 0);
  }
  klebe(stift, eck([-40, -6], [-14, -30], [16, -8], [4, 8], [-30, 8]), '#2a3a50', 0);
  stift.restore();
}

export function legeMuschel(stift: Stift, x: number, y: number, mass: number): void {
  const [breit, hoch] = [54 * mass, 46 * mass];
  klebe(stift, kuppel(x, y, breit, hoch), '#ffc9d8', 4);
  for (let i = 1; i < 6; i += 1) {
    const winkel = Math.PI + (i / 6) * Math.PI;
    const ende = [x + Math.cos(winkel) * breit * 0.92, y + Math.sin(winkel) * hoch * 0.92] as const;
    strich(stift, ['#e88aa8', 4 * mass], [x, y - 3], ende);
  }
  klebe(stift, block([x - 15 * mass, y - 9 * mass], 30 * mass, 12 * mass, 4), '#f0a0b8', 2);
}

/** Schwarm aus kleinen Papierfischen. */
export function lassFischeZiehen(stift: Stift, x: number, y: number, farbe: string): void {
  for (let i = 0; i < 11; i += 1) {
    const [fx, fy] = [x + ((i * 53) % 190), y + ((i * 37) % 94)];
    klebe(stift, eck([fx - 12, fy], [fx - 24, fy - 9], [fx - 24, fy + 9]), farbe, 1);
    klebe(stift, oval([fx, fy], 15, 8), farbe, 1);
    punkt(stift, [fx + 7, fy - 2], 2, '#2f3a50');
  }
}

/** Seeigel mit Knopfaugen statt Reißzwecken. */
export function setzeSeeigel(stift: Stift, breite: number, hoehe: number): void {
  const anzahl = Math.max(1, Math.round(breite / 48));
  for (let i = 0; i < anzahl; i += 1) {
    const [x, y] = [RAND + ((i + 0.5) / anzahl) * breite, RAND + hoehe];
    for (let stachel = 0; stachel < 9; stachel += 1) {
      const winkel = Math.PI + ((stachel + 0.5) / 9) * Math.PI;
      const spitze = [x + Math.cos(winkel) * 27, y - 4 + Math.sin(winkel) * 34] as const;
      strich(stift, ['#5a3a7a', 5], [x, y - 6], spitze);
    }
    klebe(stift, kuppel(x, y, 19, 23), '#8a5ab8', 2);
    auge(stift, x - 6, y - 10, 4);
    auge(stift, x + 7, y - 10, 4);
  }
}

export const riffrand: Kleinteil = (stift, x, y, nummer) => {
  if (nummer % 3 === 0) {
    legeMuschel(stift, x, y + 2, 1.1);
    klebe(stift, oval([x + 78, y - 10], 24, 15), '#e8d09a', 3);
    return;
  }
  if (nummer % 3 === 1) {
    stelleKoralle(stift, { x, y: y + 4, hoehe: 96, farbe: korallenfarbe(nummer) });
    return;
  }
  stelleSeetang(stift, x, y + 4, 104);
};

/** Koralle und Anemone dicht vor der Kamera. */
export function maleRiffbueschel(
  stift: Stift,
  { breite, hoehe }: { breite: number; hoehe: number },
  nummer: number,
): void {
  const mitte = breite / 2;
  if (nummer === 0) {
    stelleKoralle(stift, { x: mitte, y: hoehe, hoehe: hoehe * 0.98, farbe: '#ff8a7a' });
    return;
  }
  for (let i = 0; i < 9; i += 1) {
    const [weit, laenge] = [(i - 4) * 15, 74 + ((i * 29) % 34)];
    strich(stift, ['#e07ab8', 17], [mitte + weit, hoehe], [mitte + weit * 1.5, hoehe - laenge]);
    punkt(stift, [mitte + weit * 1.5, hoehe - laenge], 11, '#ffc4e4');
  }
}
