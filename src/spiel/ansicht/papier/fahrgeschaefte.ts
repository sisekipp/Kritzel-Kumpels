import { auge, block, eck, klebe, kuppel, laechle, oval, punkt, strich } from './formen.ts';
import { RAND } from './pappteile.ts';
import type { Groesse } from './pappteile.ts';
import type { Stift } from './zeichenblatt.ts';

const BUNT = ['#e4505a', '#ffd043', '#3d94d6', '#57b95d', '#f59b32', '#9a62c4'] as const;
const buntes = (i: number) => BUNT[i % BUNT.length] ?? BUNT[0];

/** Zitternder Wackelpudding; oben glänzt er wie frisch gestürzt. */
export function malePudding(stift: Stift, { breite, hoehe }: Groesse, nummer: number): void {
  const [dunkel, hell] = nummer % 2 === 0 ? ['#d23a62', '#f2668c'] : ['#3f9a4a', '#7fd06a'];
  const [mitte, unten] = [RAND + breite / 2, RAND + hoehe];
  const form = eck(
    [RAND, unten],
    [RAND + breite * 0.05, RAND + hoehe * 0.4],
    [RAND + breite * 0.12, RAND + 8],
    [RAND + breite * 0.2, RAND],
    [RAND + breite * 0.8, RAND],
    [RAND + breite * 0.88, RAND + 8],
    [RAND + breite * 0.95, RAND + hoehe * 0.4],
    [RAND + breite, unten],
  );
  klebe(stift, form, dunkel, 4);
  klebe(stift, oval([mitte, RAND + 9], breite * 0.36, 9), hell, 0);
  for (let i = 0; i < 5; i += 1) {
    const x = RAND + breite * (0.16 + i * 0.17);
    strich(stift, ['rgb(255 255 255 / 32%)', 9], [x, RAND + 24], [x - 5 + i * 2, unten - 10]);
  }
  auge(stift, mitte - 14, RAND + hoehe * 0.48, 8);
  auge(stift, mitte + 18, RAND + hoehe * 0.48, 8);
  laechle(stift, mitte + 2, RAND + hoehe * 0.6, 10);
}

/** Gondel des Riesenrads: oben steht man, darunter hängt die Kabine mit gestreiftem Stoff. */
export function maleGondel(stift: Stift, { breite, hoehe }: Groesse): void {
  const mitte = RAND + breite / 2;
  klebe(stift, block([mitte - breite * 0.3, RAND + hoehe], breite * 0.6, 44, 14), '#fffaf0', 4);
  for (let i = 0; i < 4; i += 1) {
    const x = mitte - breite * 0.24 + i * breite * 0.14;
    klebe(stift, block([x, RAND + hoehe + 4], breite * 0.07, 36, 4), buntes(i), 0);
  }
  klebe(stift, block([RAND, RAND], breite, hoehe, 10), '#e4505a', 5);
  for (let x = RAND + 14; x < RAND + breite - 6; x += 24) {
    punkt(stift, [x, RAND + hoehe / 2], 5, '#fff1b8');
  }
}

/** Kranz des Riesenrads mit Speichen und Lämpchen. */
export function maleRadkranz(stift: Stift, radius: number, speichen: number): void {
  const mitte = RAND + radius;
  for (const [breite, farbe] of [
    [17, 'rgb(40 30 60 / 45%)'],
    [12, '#8a7fd0'],
    [4, '#d9d2f8'],
  ] as const) {
    stift.strokeStyle = farbe;
    stift.lineWidth = breite;
    stift.beginPath();
    stift.arc(mitte, mitte, radius - 9, 0, 2 * Math.PI);
    stift.moveTo(mitte + radius * 0.5, mitte);
    stift.arc(mitte, mitte, radius * 0.5, 0, 2 * Math.PI);
    for (let i = 0; i < speichen; i += 1) {
      const winkel = (i / speichen) * 2 * Math.PI;
      stift.moveTo(mitte, mitte);
      stift.lineTo(mitte + Math.sin(winkel) * radius, mitte - Math.cos(winkel) * radius);
    }
    stift.stroke();
  }
  for (let i = 0; i < speichen * 6; i += 1) {
    const winkel = (i / (speichen * 6)) * 2 * Math.PI;
    const ort = [
      mitte + Math.sin(winkel) * (radius - 9),
      mitte - Math.cos(winkel) * (radius - 9),
    ] as const;
    punkt(stift, ort, 7, '#3a2f45');
    punkt(stift, ort, 5, i % 2 === 0 ? '#fff1b8' : buntes(i));
  }
  klebe(stift, oval([mitte, mitte], 34, 34), '#ffd043', 4);
  klebe(stift, oval([mitte, mitte], 18, 18), '#e4505a', 0);
}

/** Ständer aus zwei schrägen Balken; die Spitze trägt die Nabe. */
export function maleRadstaender(stift: Stift, { breite, hoehe }: Groesse): void {
  const mitte = RAND + breite / 2;
  for (const seite of [-1, 1]) {
    const fuss = mitte + seite * (breite / 2 - 14);
    strich(stift, ['rgb(40 30 60 / 45%)', 26], [mitte + 4, RAND + 16], [fuss + 4, RAND + hoehe]);
    strich(stift, ['#6a5fb0', 22], [mitte, RAND + 14], [fuss, RAND + hoehe]);
    strich(stift, ['#8f84d8', 6], [mitte - 4, RAND + 14], [fuss - 4, RAND + hoehe]);
  }
  strich(
    stift,
    ['#6a5fb0', 14],
    [mitte - breite * 0.26, RAND + hoehe * 0.6],
    [mitte + breite * 0.26, RAND + hoehe * 0.6],
  );
}

export const BALLONBLATT = { breite: 150, hoehe: 290 } as const;

/** Großer Luftballon mit Schleife; die Schnur endet unten in der Mitte des Blatts. */
export function maleHalteballon(stift: Stift): void {
  strich(stift, ['#fffaf0', 5], [75, 176], [68, 210], [82, 246], [75, 282]);
  klebe(stift, eck([62, 184], [88, 184], [75, 166]), '#c23a4a');
  klebe(stift, oval([75, 90], 64, 78), '#e4505a', 5);
  klebe(stift, oval([75, 90], 34, 78), '#ffd043', 0);
  klebe(stift, oval([75, 90], 11, 78), '#e4505a', 0);
  punkt(stift, [46, 54], 13, 'rgb(255 255 255 / 60%)');
  auge(stift, 64, 84, 9);
  auge(stift, 92, 84, 9);
  laechle(stift, 78, 96, 12);
  klebe(stift, oval([75, 282], 14, 6), '#fffaf0');
}

export const DINOBLATT = { breite: 330, hoehe: 260 } as const;
export const DINOBEIN = { breite: 60, hoehe: 90 } as const;

/** Langhals ohne Beine; auf dem flachen Rücken liegt ein Sattel. Er schaut nach rechts. */
export function maleDino(stift: Stift): void {
  const gruen = '#5fae6a';
  klebe(stift, eck([62, 158], [4, 210], [16, 218], [78, 206]), gruen, 5);
  klebe(stift, eck([210, 180], [246, 66], [282, 66], [268, 160], [232, 214]), gruen, 5);
  klebe(stift, oval([282, 54], 40, 28), gruen, 5);
  klebe(stift, block([44, 146], 208, 82, 40), gruen, 6);
  klebe(stift, oval([150, 212], 82, 18), '#d8efa0', 0);
  for (const [x, y] of [
    [80, 180],
    [118, 196],
    [196, 186],
    [252, 128],
  ] as const) {
    punkt(stift, [x, y], 9, '#3f8a50');
  }
  // Kante auf der Höhe, auf der die Figur steht
  klebe(stift, block([54, 136], 190, 20, 8), '#e4505a', 4);
  for (let x = 66; x < 240; x += 26) {
    klebe(stift, eck([x, 154], [x + 18, 154], [x + 9, 172]), '#ffd043', 2);
  }
  klebe(stift, kuppel(250, 32, 9, 15), '#f59b32');
  klebe(stift, kuppel(272, 28, 9, 17), '#f59b32');
  auge(stift, 288, 46, 10);
  punkt(stift, [314, 50], 3.5, '#2f5a3a');
  punkt(stift, [270, 62], 6, '#f59bb0');
  laechle(stift, 296, 58, 13);
}

export function maleDinobein(stift: Stift): void {
  klebe(stift, block([14, 4], 32, 74, 14), '#4d9a5a', 4);
  klebe(stift, oval([32, 78], 24, 10), '#4d9a5a', 3);
  for (const x of [22, 33, 44]) {
    klebe(stift, oval([x, 81], 5, 5), '#fff1c4', 0);
  }
}

/** Blatt, das an einer Liane wächst. */
export function maleLianenblatt(stift: Stift): void {
  klebe(stift, eck([4, 20], [26, 4], [62, 14], [74, 24], [54, 36], [24, 36]), '#57b95d', 3);
  strich(stift, ['#2f7a3c', 3], [6, 20], [66, 23]);
}

/** Düse, aus der es im Takt sprudelt. */
export function maleGeysir(stift: Stift, { breite, hoehe }: Groesse): void {
  const mitte = RAND + breite / 2;
  klebe(stift, kuppel(mitte, RAND + hoehe, breite / 2, hoehe - 4), '#a88f7c', 5);
  klebe(stift, oval([mitte, RAND + 12], breite * 0.27, 9), '#5a4a48', 2);
  strich(
    stift,
    ['rgb(255 255 255 / 40%)', 5],
    [mitte - breite * 0.3, RAND + hoehe - 6],
    [mitte - breite * 0.2, RAND + 20],
  );
}
