import { auge, block, eck, klebe, kuppel, laechle, oval, punkt, strich } from '../formen.ts';
import { kleiner } from '../inselbau.ts';
import { RAND } from '../pappteile.ts';
import type { Groesse } from '../pappteile.ts';
import type { Rahmen } from '../papier.ts';
import type { Stift } from '../zeichenblatt.ts';
import type { Kleinteil } from './nahes.ts';

const LEUCHTFARBEN = ['#4affd8', '#ff7ae0', '#ffe066', '#7ab8ff'] as const;
const leuchtfarbe = (i: number) => LEUCHTFARBEN[i % LEUCHTFARBEN.length] ?? LEUCHTFARBEN[0];

/** Weicher Lichthof um alles, was in der Tiefe leuchtet. */
function glimme(stift: Stift, [x, y]: readonly [number, number], radius: number): void {
  const schein = stift.createRadialGradient(x, y, 0, x, y, radius);
  schein.addColorStop(0, 'rgb(190 255 240 / 50%)');
  schein.addColorStop(1, 'rgb(120 220 255 / 0%)');
  stift.fillStyle = schein;
  stift.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
}

/** Alle Teile stehen mit dem Fuß auf (0, 0). */
export function maleSaeule(stift: Stift): void {
  klebe(stift, block([-58, -26], 116, 26, 4), '#7fa8b8', 5);
  klebe(stift, block([-46, -46], 92, 22, 5), '#a8cbd2', 3);
  klebe(
    stift,
    eck([-36, -44], [36, -44], [34, -236], [10, -254], [-8, -238], [-34, -250]),
    '#c4dfe0',
    5,
  );
  for (const x of [-20, -2, 16]) {
    strich(stift, ['#8fb4c0', 6], [x, -54], [x, -226]);
  }
  klebe(stift, oval([-24, -120], 16, 9, 0.5), '#3fa88a');
  klebe(stift, oval([22, -72], 15, 8, -0.4), '#3fa88a');
  // Ein kleiner Krake wohnt oben drin
  klebe(stift, kuppel(2, -240, 26, 34), '#ff8ab0', 3);
  auge(stift, -6, -254, 6);
  auge(stift, 10, -254, 6);
}

export function maleAmphore(stift: Stift): void {
  strich(stift, ['#a8602c', 12], [-34, -140], [-68, -128], [-52, -84]);
  strich(stift, ['#a8602c', 12], [34, -140], [68, -128], [52, -84]);
  klebe(stift, eck([-24, -20], [24, -20], [32, 0], [-32, 0]), '#a8602c', 4);
  klebe(stift, oval([0, -76], 58, 64), '#e08a48', 5);
  klebe(stift, block([-24, -164], 48, 40, 5), '#e08a48', 3);
  klebe(stift, block([-36, -174], 72, 16, 6), '#c8702f', 4);
  strich(stift, ['#3a4a78', 6], [-52, -98], [-26, -86], [0, -98], [26, -86], [52, -98]);
  strich(stift, ['#fff0c8', 5], [-54, -62], [54, -62]);
  auge(stift, -12, -146, 7);
  auge(stift, 10, -146, 7);
}

export function maleLeuchtkoralle(stift: Stift): void {
  glimme(stift, [0, -130], 128);
  for (const [i, [weit, hoch, dick]] of (
    [
      [-76, 128, 18],
      [-34, 196, 22],
      [18, 222, 22],
      [70, 150, 18],
    ] as const
  ).entries()) {
    const farbe = leuchtfarbe(i);
    strich(
      stift,
      ['#2c4a80', dick + 6],
      [weit * 0.25, 0],
      [weit * 0.7, -hoch * 0.5],
      [weit, -hoch],
    );
    strich(stift, [farbe, dick - 4], [weit * 0.25, 0], [weit * 0.7, -hoch * 0.5], [weit, -hoch]);
    punkt(stift, [weit, -hoch], dick, farbe);
    punkt(stift, [weit - 4, -hoch - 4], dick * 0.45, '#ffffff');
  }
  klebe(stift, kuppel(0, 0, 62, 30), '#3f6a98', 4);
}

/** Tempel, aus dessen Tür jemand herausschaut. */
export function maleTempel(stift: Stift): void {
  klebe(stift, block([-170, -26], 340, 30, 4), '#5f8fb0', 5);
  klebe(stift, block([-150, -48], 300, 24, 4), '#7aa8c0', 4);
  klebe(stift, block([-132, -170], 264, 126, 2), '#36608c', 2);
  klebe(stift, kuppel(0, -46, 34, 96), '#1c3560', 2);
  auge(stift, -10, -84, 9);
  auge(stift, 14, -84, 9);
  for (const x of [-124, -72, 48, 100]) {
    klebe(stift, block([x, -172], 26, 128, 4), '#a8cfd8', 4);
    strich(stift, ['#7aa8c0', 4], [x + 13, -164], [x + 13, -52]);
  }
  klebe(stift, block([-150, -194], 300, 26, 4), '#8fbccc', 5);
  klebe(stift, eck([-158, -194], [0, -268], [158, -194]), '#a8cfd8', 6);
  klebe(stift, oval([0, -218], 18, 18), '#ffe066', 3);
  laechle(stift, 0, -218, 9);
}

/** Tauchboot mit neugierigem Bullauge und Scheinwerfer. */
export function maleTauchboot(stift: Stift): void {
  const licht = stift.createLinearGradient(90, 0, 330, 60);
  licht.addColorStop(0, 'rgb(255 245 170 / 55%)');
  licht.addColorStop(1, 'rgb(255 245 170 / 0%)');
  stift.fillStyle = licht;
  stift.beginPath();
  stift.moveTo(96, -8);
  stift.lineTo(330, 10);
  stift.lineTo(310, 120);
  stift.fill();
  klebe(stift, block([-24, -92], 48, 40, 6), '#ffb43c', 4);
  strich(stift, ['#e0902c', 9], [6, -90], [6, -118], [30, -118]);
  klebe(stift, eck([-96, 0], [-136, -36], [-136, 36]), '#e05a4a', 4);
  klebe(stift, oval([0, 0], 106, 58), '#ffd043', 6);
  for (const x of [-46, 6, 56]) {
    klebe(stift, oval([x, -6], 21, 21), '#ffffff', 3);
    punkt(stift, [x, -6], 15, '#6ac8f0');
  }
  auge(stift, 50, -8, 5);
  auge(stift, 62, -8, 5);
  strich(stift, ['#e0902c', 5], [-84, 26], [84, 26]);
}

/** Gemeißeltes Wellenband, darunter alte Quader. */
export function meissle(stift: Stift, { x, y, breite, hoehe }: Rahmen): void {
  for (let reihe = 0; reihe * 54 < hoehe; reihe += 1) {
    for (let stein = -1; stein * 84 < breite; stein += 1) {
      stift.strokeStyle = 'rgb(40 80 120 / 45%)';
      stift.lineWidth = 4;
      stift.strokeRect(x + stein * 84 + (reihe % 2) * 42, y + 36 + reihe * 54, 84, 54);
    }
  }
  stift.fillStyle = '#4ac8c0';
  stift.fillRect(x, y, breite, 30);
  for (let weit = 0; weit < breite; weit += 34) {
    stift.strokeStyle = '#e8fffa';
    stift.lineWidth = 4;
    stift.beginPath();
    stift.arc(x + weit + 17, y + 19, 10, Math.PI, 2.6 * Math.PI);
    stift.stroke();
  }
}

/** Seeigel mit leuchtenden Spitzen. */
export function setzeLeuchtigel(stift: Stift, breite: number, hoehe: number): void {
  const anzahl = Math.max(1, Math.round(breite / 56));
  for (let i = 0; i < anzahl; i += 1) {
    const [x, y] = [RAND + ((i + 0.5) / anzahl) * breite, RAND + hoehe];
    for (let zacke = 0; zacke <= 8; zacke += 1) {
      const winkel = Math.PI * (1 + zacke / 8);
      const spitze = [x + Math.cos(winkel) * 27, y - 6 + Math.sin(winkel) * (hoehe - 8)] as const;
      strich(stift, ['#e03c78', 6], [x, y - 8], spitze);
      punkt(stift, spitze, 3.5, '#fff0a0');
    }
    klebe(stift, kuppel(x, y, 19, 25), '#8a1f58', 2);
    auge(stift, x - 6, y - 10, 4);
    auge(stift, x + 7, y - 10, 4);
  }
}

export const tiefenrand: Kleinteil = (stift, x, y, nummer) => {
  if (nummer % 3 === 0) {
    kleiner(0.52, maleAmphore)(stift, x, y);
  } else if (nummer % 3 === 1) {
    kleiner(0.46, maleLeuchtkoralle)(stift, x, y);
  } else {
    klebe(stift, block([x - 60, y - 34], 74, 38, 5), '#8fb8c8', 4);
    klebe(
      stift,
      eck([x + 6, y + 4], [x + 22, y - 62], [x + 54, y - 54], [x + 48, y + 4]),
      '#a8cfd8',
      4,
    );
    punkt(stift, [x - 26, y - 46], 9, leuchtfarbe(nummer));
  }
};

export function maleTiefenbueschel(stift: Stift, { breite, hoehe }: Groesse, nummer: number): void {
  kleiner(nummer === 0 ? 0.62 : 0.5, nummer === 0 ? maleAmphore : maleLeuchtkoralle)(
    stift,
    breite / 2,
    hoehe,
  );
}
