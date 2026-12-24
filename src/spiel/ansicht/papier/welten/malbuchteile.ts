import { block, eck, kuppel, oval, punkt } from '../formen.ts';
import type { Rahmen } from '../papier.ts';
import { RAND } from '../pappteile.ts';
import type { Stift } from '../zeichenblatt.ts';
import { gesicht, krakle, kritzle } from './krakel.ts';
import type { Kleinteil } from './nahes.ts';

const FARBEN = ['#f2404c', '#ff9a1e', '#ffd91e', '#4cc24a', '#3a9cf0', '#a858e0'] as const;
export const malfarbe = (i: number) => FARBEN[i % FARBEN.length] ?? FARBEN[0];
const TINTE = '#26202e';

interface Hausart {
  readonly mass: number;
  /** Mit welcher Farbe das Dach beginnt. */
  readonly nummer: number;
}

/** Schiefes Haus mit Kringelrauch; der Fuß ist bei `y`. */
export function maleStrichhaus(stift: Stift, x: number, y: number, art: Hausart): void {
  const { mass, nummer } = art;
  stift.save();
  stift.translate(x, y);
  stift.scale(mass, mass);
  kritzle(stift, block([46, -266], 30, 74), malfarbe(nummer + 4));
  krakle(stift, [TINTE, 4], [60, -272], [44, -286], [66, -296], [50, -308]);
  kritzle(stift, eck([-92, -152], [88, -160], [94, 0], [-88, 0]), malfarbe(nummer + 2), 6);
  kritzle(stift, eck([-120, -146], [4, -262], [116, -152]), malfarbe(nummer), 6);
  kritzle(stift, block([-20, -82], 46, 82, 4), malfarbe(nummer + 4));
  punkt(stift, [16, -40], 5, TINTE);
  for (const links of [-76, 38]) {
    kritzle(stift, block([links, -124], 42, 42), '#bfe8ff', 4);
    krakle(stift, [TINTE, 3], [links + 21, -122], [links + 21, -84]);
    krakle(stift, [TINTE, 3], [links + 2, -103], [links + 40, -103]);
  }
  stift.restore();
}

/** Baum aus Stamm und Wolke, mit Äpfeln und einem Gesicht. */
export function maleKrakelbaum(stift: Stift, x: number, y: number, mass: number): void {
  stift.save();
  stift.translate(x, y);
  stift.scale(mass, mass);
  kritzle(stift, eck([-18, -120], [18, -120], [26, 0], [-24, 0]), '#b8743a');
  kritzle(stift, oval([-44, -140], 48, 42), '#4cc24a');
  kritzle(stift, oval([46, -142], 48, 40), '#4cc24a');
  kritzle(stift, oval([0, -178], 62, 56), '#4cc24a');
  for (const [weit, hoch] of [
    [-52, 146],
    [52, 150],
    [-22, 206],
    [30, 200],
  ] as const) {
    punkt(stift, [weit, -hoch], 9, '#f2404c');
  }
  gesicht(stift, 0, -166, 14);
  stift.restore();
}

/** Mama, Papa oder ich: Strichmännchen halten sich an den Händen. */
export function maleStrichleute(stift: Stift, x: number, y: number, anzahl: number): void {
  for (let i = 0; i < anzahl; i += 1) {
    const [mitte, gross] = [x + i * 62, i % 2 === 0 ? 1 : 0.76];
    const oben = y - 128 * gross;
    krakle(stift, [TINTE, 6], [mitte, oben + 30], [mitte, y - 40 * gross]);
    krakle(stift, [TINTE, 6], [mitte - 16, y], [mitte, y - 42 * gross], [mitte + 16, y]);
    krakle(stift, [TINTE, 5], [mitte - 31, y - 66], [mitte, oben + 48], [mitte + 31, y - 66]);
    if (i % 2 === 1) {
      const rock = eck([mitte, oben + 34], [mitte + 24, y - 26], [mitte - 24, y - 26]);
      kritzle(stift, rock, malfarbe(i + 4), 4);
    }
    kritzle(stift, oval([mitte, oben + 10], 23, 23), '#ffd0a8', 4);
    gesicht(stift, mitte, oben + 7, 8);
    const haare = malfarbe(i * 2 + 1);
    krakle(stift, [haare, 6], [mitte - 20, oben], [mitte - 8, oben - 20], [mitte + 4, oben - 8]);
    krakle(stift, [haare, 6], [mitte + 2, oben - 10], [mitte + 12, oben - 20], [mitte + 20, oben]);
  }
}

/** Malkasten mit Näpfchen und Pinsel. */
export function stelleFarbkasten(stift: Stift): void {
  kritzle(stift, eck([16, 86], [44, 8], [272, 8], [262, 86]), '#eef4ff', 6);
  krakle(stift, [TINTE, 4], [80, 40], [140, 32], [196, 44], [238, 30]);
  kritzle(stift, block([10, 84], 262, 92, 10), '#cfd6e4', 6);
  FARBEN.forEach((farbe, i) => {
    kritzle(stift, oval([48 + (i % 3) * 58, 110 + Math.floor(i / 3) * 40], 22, 15), farbe, 4);
  });
  kritzle(stift, eck([206, 166], [216, 100], [230, 102], [222, 168]), '#ff9a1e', 4);
  kritzle(stift, eck([214, 100], [222, 62], [234, 102]), '#3a9cf0', 4);
}

/** Radiergummi, der gerade eine Ecke des Bilds verschluckt hat. */
export function stelleRadiergummi(stift: Stift): void {
  kritzle(stift, eck([14, 116], [40, 34], [116, 20], [96, 110]), '#ff9ac0', 6);
  kritzle(stift, eck([96, 110], [116, 20], [212, 26], [196, 116]), '#3a9cf0', 6);
  gesicht(stift, 150, 60, 15);
  krakle(stift, [TINTE, 6], [70, 116], [66, 134], [54, 135]);
  krakle(stift, [TINTE, 6], [150, 116], [154, 134], [168, 135]);
  for (const [x, y] of [
    [20, 134],
    [34, 128],
    [202, 132],
  ] as const) {
    kritzle(stift, oval([x, y], 8, 4), '#ff9ac0', 2);
  }
}

/** Kästchenpapier hinter den Kisten. */
export function karopapier(stift: Stift, { x, y, breite, hoehe }: Rahmen): void {
  stift.strokeStyle = 'rgb(90 140 220 / 55%)';
  stift.lineWidth = 2;
  stift.beginPath();
  for (let weit = 0; weit < breite; weit += 24) {
    stift.moveTo(x + weit, y);
    stift.lineTo(x + weit, y + hoehe);
  }
  for (let hoch = 0; hoch < hoehe; hoch += 24) {
    stift.moveTo(x, y + hoch);
    stift.lineTo(x + breite, y + hoch);
  }
  stift.stroke();
  stift.strokeStyle = malfarbe(Math.round(breite / 60));
  stift.lineWidth = 9;
  stift.beginPath();
  for (let i = 0; i * 26 < hoehe - 40; i += 1) {
    stift.lineTo(x + (i % 2 === 0 ? 22 : breite - 22), y + 28 + i * 26);
  }
  stift.stroke();
  stift.strokeStyle = TINTE;
  stift.lineWidth = 9;
  stift.strokeRect(x, y, breite, hoehe);
}

/** Lauter spitze Bleistifte. */
export function spitzeStifte(stift: Stift, breite: number, hoehe: number): void {
  const anzahl = Math.max(2, Math.round(breite / 34));
  const je = breite / anzahl;
  for (let i = 0; i < anzahl; i += 1) {
    const [links, oben] = [RAND + i * je + 2, RAND + (i % 2) * 7];
    const [rechts, unten] = [links + je - 4, RAND + hoehe];
    const mitte = (links + rechts) / 2;
    kritzle(stift, block([links, oben + hoehe * 0.46], je - 4, unten - oben), malfarbe(i), 3);
    const spitze = eck([links, oben + hoehe * 0.48], [mitte, oben], [rechts, oben + hoehe * 0.48]);
    kritzle(stift, spitze, '#ffe0b0', 3);
    punkt(stift, [mitte, oben + 5], 4.5, TINTE);
  }
}

export const krakelrand: Kleinteil = (stift, x, y, nummer) => {
  if (nummer % 3 === 2) {
    kritzle(stift, kuppel(x, y + 4, 62, 66), '#4cc24a', 4);
    gesicht(stift, x, y - 32, 10);
    return;
  }
  for (const [i, weit] of [-36, 4, 42].entries()) {
    const kopfY = y - 74 - ((i + nummer) % 2) * 30;
    krakle(stift, ['#2f8f3a', 5], [x + weit * 0.7, y], [x + weit, kopfY]);
    for (let blatt = 0; blatt < 5; blatt += 1) {
      const winkel = (blatt / 5) * 2 * Math.PI;
      const ort = [x + weit + Math.cos(winkel) * 13, kopfY + Math.sin(winkel) * 13] as const;
      kritzle(stift, oval(ort, 9, 9), malfarbe(nummer + i), 2.5);
    }
    kritzle(stift, oval([x + weit, kopfY], 8, 8), '#ffd91e', 2.5);
  }
};
