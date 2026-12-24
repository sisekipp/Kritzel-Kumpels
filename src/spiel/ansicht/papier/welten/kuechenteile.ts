import { auge, block, eck, klebe, kuppel, laechle, oval, punkt, strich } from '../formen.ts';
import { kleiner } from '../inselbau.ts';
import { RAND } from '../pappteile.ts';
import type { Groesse } from '../pappteile.ts';
import type { Rahmen } from '../papier.ts';
import type { Stift } from '../zeichenblatt.ts';
import type { Kleinteil } from './nahes.ts';

/** Alle Teile stehen mit dem Fuß auf (0, 0). */
export function maleKochtopf(stift: Stift): void {
  for (const [x, y, radius] of [
    [-40, -226, 22],
    [10, -254, 28],
    [48, -220, 20],
  ] as const) {
    punkt(stift, [x, y], radius, 'rgb(255 255 255 / 70%)');
  }
  // Eine Möhre badet
  klebe(stift, eck([26, -160], [58, -160], [46, -100]), '#ff9a3c', 3);
  strich(stift, ['#4fae4a', 7], [42, -158], [28, -184]);
  strich(stift, ['#4fae4a', 7], [42, -158], [52, -188]);
  auge(stift, 36, -148, 6);
  auge(stift, 50, -148, 6);
  for (const seite of [-1, 1]) {
    strich(
      stift,
      ['#3a4a6a', 14],
      [seite * 96, -96],
      [seite * 128, -96],
      [seite * 128, -66],
      [seite * 96, -66],
    );
  }
  klebe(stift, block([-100, -132], 200, 132, 22), '#e04a4a', 6);
  klebe(stift, block([-112, -144], 224, 24, 10), '#f07a6a', 5);
  klebe(stift, eck([-78, -112], [-60, -112], [-60, -26], [-78, -40]), '#ff9a8a', 0);
  auge(stift, -22, -70, 12);
  auge(stift, 24, -70, 12);
  laechle(stift, 1, -54, 18);
}

export function malePfeffermuehle(stift: Stift): void {
  klebe(
    stift,
    eck([-46, 0], [-32, -76], [-40, -122], [40, -122], [32, -76], [46, 0]),
    '#9a5a30',
    6,
  );
  klebe(stift, block([-46, -18], 92, 18, 5), '#7a4424', 3);
  klebe(stift, block([-36, -138], 72, 18, 5), '#e8c060', 3);
  klebe(stift, oval([0, -172], 42, 38), '#b87040', 5);
  klebe(stift, oval([0, -216], 13, 13), '#e8c060', 3);
  klebe(stift, oval([-18, -190], 8, 13, 0.5), '#e0a878', 0);
  auge(stift, -14, -172, 9);
  auge(stift, 14, -172, 9);
  strich(stift, ['#4a2a1c', 7], [-26, -148], [0, -154], [26, -148]);
}

/** Tasse mit Badegast und Keks. */
export function maleRiesentasse(stift: Stift): void {
  stift.strokeStyle = '#4a9ad0';
  stift.lineWidth = 20;
  stift.beginPath();
  stift.arc(92, -78, 36, -1.7, 1.7);
  stift.stroke();
  klebe(stift, oval([-30, -160], 26, 24), '#f8d8b0', 3);
  auge(stift, -36, -162, 6);
  auge(stift, -20, -162, 6);
  klebe(stift, kuppel(-30, -172, 28, 20), '#ff7aa8', 2);
  klebe(stift, oval([44, -156], 32, 32), '#d89a50', 4);
  for (const [x, y] of [
    [34, -168],
    [54, -164],
    [46, -148],
  ] as const) {
    punkt(stift, [x, y], 5, '#6a3a20');
  }
  klebe(stift, oval([0, -8], 118, 14), '#fffaf0', 4);
  klebe(stift, eck([-92, -146], [92, -146], [70, -14], [-70, -14]), '#5ab0e4', 6);
  klebe(stift, block([-98, -152], 196, 18, 8), '#dff4ff', 4);
  for (const x of [-56, -18, 20, 56]) {
    punkt(stift, [x, -86 + (x % 3) * 6], 13, '#fffaf0');
  }
}

/** Herd so groß wie ein Haus, im Ofen backt ein Kuchen. */
export function maleHerd(stift: Stift): void {
  klebe(stift, block([-130, -200], 260, 200, 8), '#fff4dc', 6);
  klebe(stift, block([-140, -212], 280, 22, 6), '#7a8aa8', 4);
  klebe(stift, block([-98, -128], 196, 104, 10), '#54627e', 4);
  klebe(stift, block([-84, -114], 168, 76, 6), '#ffb44a', 0);
  klebe(stift, kuppel(0, -44, 46, 44), '#c8743c', 3);
  auge(stift, -12, -64, 6);
  auge(stift, 12, -64, 6);
  for (const [i, x] of [-94, -48, 48, 94].entries()) {
    klebe(stift, oval([x, -160], 15, 15), i % 2 === 0 ? '#e04a4a' : '#4fae8a', 3);
    strich(stift, ['#fffaf0', 4], [x, -160], [x + (i - 1.5) * 5, -172]);
  }
  kleiner(0.46, maleKochtopf)(stift, -46, -208);
  klebe(stift, oval([72, -224], 48, 11), '#3a4a6a', 4);
  strich(stift, ['#3a4a6a', 12], [116, -226], [178, -238]);
  klebe(stift, oval([70, -278], 40, 22, 0.2), '#fffaf0', 2);
  punkt(stift, [72, -280], 12, '#ffc83c');
}

/** Regalbrett mit Vorräten; `x` ist seine linke Kante. */
export function maleRegal(stift: Stift, x: number, y: number): void {
  for (const [i, [weit, breit, hoch]] of (
    [
      [18, 46, 74],
      [78, 38, 96],
      [130, 54, 62],
      [204, 40, 86],
      [256, 50, 70],
    ] as const
  ).entries()) {
    const farbe = ['#e8785a', '#6ab88a', '#f0c050', '#7a9ae0', '#d88ac8'][i] ?? '#e8785a';
    klebe(stift, block([x + weit, y - hoch], breit, hoch, 8), farbe, 4);
    klebe(stift, block([x + weit + 3, y - hoch - 10], breit - 6, 14, 3), '#fff4dc', 2);
    klebe(stift, block([x + weit + 6, y - hoch * 0.6], breit - 12, hoch * 0.34, 2), '#fffaf0', 0);
  }
  klebe(stift, block([x, y], 324, 16, 4), '#b87c48', 5);
  strich(stift, ['#8a5a34', 7], [x + 36, y + 16], [x + 36, y + 42]);
  strich(stift, ['#8a5a34', 7], [x + 288, y + 16], [x + 288, y + 42]);
}

/** Backstein-Keks mit Zuckerguss, der oben herunterläuft. */
export function verziere(stift: Stift, { x, y, breite, hoehe }: Rahmen): void {
  for (let reihe = 0; reihe * 44 < hoehe; reihe += 1) {
    for (let spalte = 0; spalte * 46 < breite; spalte += 1) {
      const nummer = reihe * 7 + spalte * 5;
      const quer = x + 22 + spalte * 46 + (reihe % 2) * 20 + ((nummer * 11) % 17) - 8;
      const ort = [quer, y + 62 + reihe * 44 + ((nummer * 13) % 19)] as const;
      punkt(stift, ort, 5 + (nummer % 4) * 1.5, nummer % 3 === 0 ? '#e04a5a' : '#6a3a20');
    }
  }
  stift.fillStyle = '#fff6f0';
  stift.beginPath();
  stift.moveTo(x, y);
  stift.lineTo(x, y + 16);
  for (let weit = 0, i = 0; weit < breite; weit += 30, i += 1) {
    const tief = y + 30 + ((i * 17) % 26);
    stift.bezierCurveTo(x + weit + 3, tief, x + weit + 27, tief, x + weit + 30, y + 16);
  }
  stift.lineTo(x + breite, y);
  stift.fill();
}

/** Gabeln, mit den Zinken nach oben. */
export function stelleGabeln(stift: Stift, breite: number, hoehe: number): void {
  const anzahl = Math.max(1, Math.round(breite / 46));
  const unten = RAND + hoehe;
  for (let i = 0; i < anzahl; i += 1) {
    const x = RAND + ((i + 0.5) / anzahl) * breite;
    for (const weit of [-13, 0, 13]) {
      klebe(
        stift,
        eck([x + weit - 5, unten - 6], [x + weit, RAND], [x + weit + 5, unten - 6]),
        '#a8b8d0',
        1,
      );
      strich(stift, ['#ffffff', 2], [x + weit - 1, RAND + 8], [x + weit - 2, unten - 12]);
    }
    klebe(stift, block([x - 20, unten - 12], 40, 12, 5), '#7a8aa8', 2);
  }
}

export const kuechenrand: Kleinteil = (stift, x, y, nummer) => {
  if (nummer % 3 === 0) {
    kleiner(0.44, malePfeffermuehle)(stift, x - 34, y);
    klebe(stift, oval([x + 30, y - 26], 32, 28), '#ffd043', 4);
    klebe(stift, eck([x + 58, y - 34], [x + 74, y - 26], [x + 58, y - 16]), '#f0b82c', 1);
  } else if (nummer % 3 === 1) {
    kleiner(0.46, maleKochtopf)(stift, x, y);
  } else {
    kleiner(0.5, maleRiesentasse)(stift, x, y);
  }
};

export function maleKuechenbueschel(
  stift: Stift,
  { breite, hoehe }: Groesse,
  nummer: number,
): void {
  kleiner(0.56, nummer === 0 ? maleKochtopf : maleRiesentasse)(stift, breite / 2, hoehe);
}
