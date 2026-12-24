import { block, eck, klebe, oval, punkt, strich } from './formen.ts';
import { RAND } from './pappteile.ts';
import type { Groesse } from './pappteile.ts';
import type { Stift } from './zeichenblatt.ts';

export const FLAMMENBLATT = { breite: 130, hoehe: 190 } as const;
export const SCHNARCHBLATT = { breite: 60, hoehe: 60 } as const;
export const KUMPELBLATT = { breite: 170, hoehe: 200 } as const;

function flamme(mitte: number, halb: number, hoch: number, fuss: number): Path2D {
  const pfad = new Path2D();
  pfad.moveTo(mitte, fuss - hoch);
  pfad.bezierCurveTo(
    mitte + 8,
    fuss - hoch * 0.6,
    mitte + halb,
    fuss - hoch * 0.55,
    mitte + halb,
    fuss - hoch * 0.26,
  );
  pfad.bezierCurveTo(mitte + halb, fuss, mitte - halb, fuss, mitte - halb, fuss - hoch * 0.26);
  pfad.bezierCurveTo(
    mitte - halb,
    fuss - hoch * 0.5,
    mitte - 10,
    fuss - hoch * 0.5,
    mitte,
    fuss - hoch,
  );
  pfad.closePath();
  return pfad;
}

/** Eine einzelne Flamme aus drei Lagen Papier; viele davon ergeben ein Feuer. */
export function maleFlamme(stift: Stift): void {
  const { breite, hoehe } = FLAMMENBLATT;
  for (const [halb, hoch, farbe] of [
    [56, 172, '#e8452c'],
    [40, 126, '#ff8a2a'],
    [24, 80, '#ffd84a'],
  ] as const) {
    const rahmen = { x: 0, y: 0, breite, hoehe };
    klebe(stift, { pfad: flamme(breite / 2, halb, hoch, hoehe - 10), rahmen }, farbe, 2);
  }
}

/** Dicker Schlafriese mit Zipfelmütze. Er sitzt mitten im Weg und schnarcht. */
export function maleSchlaefer(stift: Stift, { breite, hoehe }: Groesse): void {
  stift.save();
  stift.translate(RAND, RAND);
  stift.scale(breite / 300, hoehe / 440);
  klebe(stift, oval([62, 418], 60, 22), '#5f4a9a', 4);
  klebe(stift, oval([238, 418], 60, 22), '#5f4a9a', 4);
  klebe(stift, oval([150, 270], 146, 168), '#8a72d0', 7);
  klebe(stift, oval([150, 322], 98, 104), '#c8b8f0', 3);
  for (const [x, y] of [
    [44, 210],
    [250, 190],
    [262, 300],
    [34, 310],
  ] as const) {
    punkt(stift, [x, y], 13, 'rgb(95 74 154 / 60%)');
  }
  klebe(stift, eck([24, 128], [150, -2], [292, 60], [276, 140]), '#ff6f8a', 6);
  klebe(stift, block([18, 114], 264, 34, 16), '#fffaf0', 4);
  punkt(stift, [288, 66], 21, '#fffaf0');
  for (const x of [102, 198]) {
    stift.strokeStyle = '#3a2f45';
    stift.lineWidth = 7;
    stift.beginPath();
    stift.arc(x, 188, 22, 0.1 * Math.PI, 0.9 * Math.PI);
    stift.stroke();
    punkt(stift, [x - (150 - x) * 0.5, 226], 15, 'rgb(255 130 160 / 55%)');
  }
  klebe(stift, oval([150, 240], 16, 20), '#5f3a6a', 1);
  klebe(stift, oval([82, 330], 58, 25, 0.5), '#7a62c0', 4);
  klebe(stift, oval([218, 330], 58, 25, -0.5), '#7a62c0', 4);
  stift.restore();
}

export function maleSchnarcher(stift: Stift): void {
  strich(stift, ['#4a3a80', 14], [14, 14], [46, 14], [14, 46], [46, 46]);
  strich(stift, ['#fffaf0', 7], [14, 14], [46, 14], [14, 46], [46, 46]);
}

/** Lücke mit gestrichelter Linie: Hier fehlt eine Brücke. */
export function maleBauplatz(stift: Stift, { breite, hoehe }: Groesse): void {
  stift.save();
  stift.setLineDash([26, 16]);
  stift.strokeStyle = '#fffaf0';
  stift.lineWidth = 7;
  stift.fillStyle = 'rgb(255 208 67 / 22%)';
  stift.fillRect(RAND, RAND, breite, hoehe);
  stift.strokeRect(RAND + 4, RAND + 4, breite - 8, hoehe - 8);
  stift.restore();
  for (const x of [RAND, RAND + breite - 60]) {
    klebe(stift, block([x, RAND], 60, 24, 3), '#ffd043', 3);
    for (const weit of [4, 24, 44]) {
      klebe(
        stift,
        eck(
          [x + weit, RAND + 23],
          [x + weit + 8, RAND + 1],
          [x + weit + 16, RAND + 1],
          [x + weit + 8, RAND + 23],
        ),
        '#3a2f45',
        0,
      );
    }
  }
}

/** Fertige Holzbrücke mit Geländerpfosten. */
export function maleBruecke(stift: Stift, { breite, hoehe }: Groesse): void {
  klebe(stift, block([RAND, RAND + 14], breite, Math.min(hoehe, 26), 4), '#a8703c', 5);
  const planken = Math.max(1, Math.round(breite / 46));
  const weite = breite / planken;
  for (let i = 0; i < planken; i += 1) {
    const farbe = ['#e0a860', '#d69a50', '#ecba74'][i % 3] ?? '#e0a860';
    klebe(stift, block([RAND + i * weite + 1, RAND - 2 + (i % 2) * 2], weite - 2, 22, 3), farbe, 2);
    punkt(stift, [RAND + (i + 0.5) * weite, RAND + 9], 3, '#7a4c24');
  }
}

/** Rundes Schild an einem Faden; davor hängt das Bild der Figur, die hier gebraucht wird. */
export function maleKumpelschild(stift: Stift): void {
  klebe(stift, eck([62, 158], [85, 196], [108, 158]), '#ffd043', 3);
  klebe(stift, oval([85, 88], 82, 82), '#ffd043', 6);
  klebe(stift, oval([85, 88], 68, 68), '#fffaf0', 2);
}
