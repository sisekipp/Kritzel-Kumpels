import { auge, block, eck, klebe, kuppel, laechle, oval, punkt, strich } from '../formen.ts';
import type { Form } from '../formen.ts';
import { kleiner } from '../inselbau.ts';
import { RAND } from '../pappteile.ts';
import type { Groesse } from '../pappteile.ts';
import type { Rahmen } from '../papier.ts';
import type { Stift } from '../zeichenblatt.ts';
import type { Kleinteil } from './nahes.ts';

const BLUETEN = ['#ff7a9a', '#a87ae0', '#5ab8f0', '#ff9a4a'] as const;
const bluetenfarbe = (i: number) => BLUETEN[i % BLUETEN.length] ?? BLUETEN[0];

export function sechseck(x: number, y: number, radius: number): Form {
  const ecken = Array.from({ length: 6 }, (_, i) => {
    const winkel = ((i + 0.5) / 6) * 2 * Math.PI;
    return [x + Math.cos(winkel) * radius, y + Math.sin(winkel) * radius] as const;
  });
  return eck(...ecken);
}

/** Waben im versetzten Raster; `farbe` darf Zellen auslassen. */
export function legeWaben(
  stift: Stift,
  { x, y, breite, hoehe }: Rahmen,
  radius: number,
  farbe: (zelle: number) => string | undefined,
): void {
  const [quer, hoch] = [radius * 1.732, radius * 1.5];
  for (let reihe = 0; reihe * hoch < hoehe + radius; reihe += 1) {
    for (let spalte = 0; spalte * quer < breite + radius; spalte += 1) {
      const ton = farbe(reihe * 5 + spalte * 3 + ((reihe * spalte) % 4));
      if (ton !== undefined) {
        const mitte = x + spalte * quer + (reihe % 2) * (quer / 2);
        klebe(stift, sechseck(mitte, y + reihe * hoch, radius * 0.9), ton, 2);
      }
    }
  }
}

/** Alle Teile stehen mit dem Fuß auf (0, 0). */
export function maleHonigtopf(stift: Stift): void {
  strich(stift, ['#a8703a', 12], [22, -150], [66, -228]);
  for (const [x, y] of [
    [62, -222],
    [70, -234],
    [78, -246],
  ] as const) {
    klebe(stift, oval([x, y], 24, 8, 0.5), '#d09a54', 2);
  }
  klebe(stift, oval([0, -72], 92, 74), '#d8843c', 6);
  klebe(stift, block([-74, -158], 148, 32, 12), '#e89c50', 5);
  const honig = new Path2D();
  honig.moveTo(-70, -156);
  for (const [i, tief] of [44, 84, 52, 98, 40].entries()) {
    const links = -70 + i * 28;
    honig.bezierCurveTo(links, -156 + tief * 1.3, links + 28, -156 + tief * 1.3, links + 28, -128);
  }
  honig.lineTo(70, -160);
  honig.closePath();
  klebe(stift, { pfad: honig, rahmen: { x: -70, y: -160, breite: 140, hoehe: 130 } }, '#ffc42c', 3);
  auge(stift, -20, -54, 10);
  auge(stift, 18, -54, 10);
  laechle(stift, 0, -40, 14);
}

export function maleBluete(stift: Stift, farbe = '#ff7a9a'): void {
  strich(stift, ['#3f9448', 14], [0, 0], [-8, -90], [0, -190]);
  klebe(stift, oval([-38, -62], 40, 15, 0.4), '#57b95d', 3);
  klebe(stift, oval([34, -96], 38, 14, -0.5), '#57b95d', 3);
  for (let i = 0; i < 8; i += 1) {
    const winkel = (i / 8) * 2 * Math.PI;
    const ort = [Math.cos(winkel) * 54, -230 + Math.sin(winkel) * 54] as const;
    klebe(stift, oval(ort, 34, 21, winkel), farbe, 4);
  }
  klebe(stift, oval([0, -230], 36, 36), '#ffd043', 4);
  auge(stift, -12, -236, 7);
  auge(stift, 12, -236, 7);
  laechle(stift, 0, -226, 11);
}

/** Drei Waben als Wohnung: Licht, Vorhang und ein schlafendes Bienchen. */
export function maleWabe(stift: Stift): void {
  klebe(stift, block([-14, -40], 28, 42, 4), '#b8742a', 4);
  for (const [i, [x, y]] of (
    [
      [-52, -82],
      [52, -82],
      [0, -172],
    ] as const
  ).entries()) {
    klebe(stift, sechseck(x, y, 62), '#e09a28', 5);
    klebe(stift, sechseck(x, y, 47), ['#ffe48a', '#ffb830', '#8a5420'][i] ?? '#ffe48a', 2);
  }
  auge(stift, -62, -88, 9);
  auge(stift, -38, -88, 9);
  laechle(stift, -50, -74, 12);
  punkt(stift, [52, -76], 22, '#ffe48a');
  klebe(stift, oval([0, -158], 34, 18), '#ffd043', 2);
  strich(stift, ['#3a2f45', 7], [-8, -174], [-8, -142]);
  strich(stift, ['#3a2f45', 7], [8, -174], [8, -142]);
  strich(stift, ['#fffaf0', 5], [16, -196], [32, -196], [16, -182], [32, -182]);
}

/** Bienenkorb mit Tür, Fenster und Wäscheleine. */
export function maleBienenkorb(stift: Stift): void {
  for (const [lage, halb] of [112, 118, 106, 82, 48].entries()) {
    klebe(
      stift,
      block([-halb, -56 - lage * 48], halb * 2, 58, 26),
      lage % 2 === 0 ? '#f0b040' : '#ffc858',
      5,
    );
  }
  klebe(stift, kuppel(-20, 0, 34, 76), '#7a4a20', 3);
  punkt(stift, [0, -30], 5, '#ffe48a');
  klebe(stift, sechseck(46, -96, 28), '#fff4b8', 3);
  strich(stift, ['#7a4a20', 4], [46, -122], [46, -70]);
  strich(stift, ['#7a4a20', 4], [100, -150], [190, -128]);
  for (const [i, x] of [118, 146, 172].entries()) {
    klebe(stift, block([x - 10, -146 + i * 7], 22, 32, 3), bluetenfarbe(i), 2);
    strich(stift, ['#3a2f45', 4], [x - 9, -130 + i * 7], [x + 11, -130 + i * 7]);
  }
}

export const zeigeWaben = (stift: Stift, rahmen: Rahmen): void =>
  legeWaben(stift, rahmen, 27, (zelle) =>
    zelle % 5 === 0 ? '#ffe27a' : zelle % 3 === 0 ? '#d98a1c' : '#f5b02e',
  );

/** Bienenstachel, die aus dem Wachs ragen. */
export function stelleStacheln(stift: Stift, breite: number, hoehe: number): void {
  const anzahl = Math.max(2, Math.round(breite / 28));
  for (let i = 0; i < anzahl; i += 1) {
    const x = RAND + ((i + 0.5) / anzahl) * breite;
    const spitze = RAND + 2 + (i % 2) * 8;
    klebe(
      stift,
      eck([x - 11, RAND + hoehe - 8], [x, spitze], [x + 11, RAND + hoehe - 8]),
      '#c0305a',
      2,
    );
    strich(stift, ['#ffffff', 3], [x - 2, spitze + 8], [x - 5, RAND + hoehe - 16]);
  }
  klebe(stift, block([RAND, RAND + hoehe - 14], breite, 14, 6), '#d9641c', 2);
}

export const honigrand: Kleinteil = (stift, x, y, nummer) => {
  if (nummer % 3 === 0) {
    kleiner(0.5, maleHonigtopf)(stift, x, y);
  } else if (nummer % 3 === 1) {
    kleiner(0.4, (s) => maleBluete(s, bluetenfarbe(nummer)))(stift, x - 24, y);
    kleiner(0.34, (s) => maleBluete(s, bluetenfarbe(nummer + 1)))(stift, x + 32, y);
  } else {
    kleiner(0.46, maleWabe)(stift, x, y);
  }
};

export function maleHonigbueschel(stift: Stift, { breite, hoehe }: Groesse, nummer: number): void {
  if (nummer === 0) {
    kleiner(0.56, maleHonigtopf)(stift, breite / 2, hoehe);
    return;
  }
  kleiner(0.44, (s) => maleBluete(s, bluetenfarbe(1)))(stift, breite / 2 - 32, hoehe);
  kleiner(0.36, (s) => maleBluete(s, bluetenfarbe(2)))(stift, breite / 2 + 34, hoehe);
}
