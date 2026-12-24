import { block, eck, klebe, kuppel, laechle, oval, punkt, strich } from '../formen.ts';
import type { Rahmen } from '../papier.ts';
import { RAND } from '../pappteile.ts';
import type { Stift } from '../zeichenblatt.ts';
import type { Kleinteil } from './nahes.ts';

const NEON = ['#6ff0e4', '#ff7ac8', '#ffe45a', '#9cf06a', '#b49aff'] as const;
export const neonfarbe = (i: number) => NEON[i % NEON.length] ?? NEON[0];

/** Hochhaus mit Leuchtstreifen; manche haben ein Gesicht. */
export function stelleNeonturm(
  stift: Stift,
  { x, breite, oben, unten }: { x: number; breite: number; oben: number; unten: number },
  nummer: number,
): void {
  const wand = ['#4a5288', '#5a4a8c', '#3f6088'][nummer % 3] ?? '#4a5288';
  const neon = neonfarbe(nummer);
  strich(stift, ['#8a94c4', 5], [x + breite / 2, oben], [x + breite / 2, oben - 34]);
  punkt(stift, [x + breite / 2, oben - 36], 13, 'rgb(255 255 255 / 22%)');
  punkt(stift, [x + breite / 2, oben - 36], 6, neon);
  if (nummer % 2 === 0) {
    klebe(stift, kuppel(x + breite / 2, oben + 4, breite / 2, 30), wand, 4);
  }
  klebe(stift, block([x, oben], breite, unten - oben, 10), wand, 6);
  strich(stift, [neon, 4], [x + 8, unten], [x + 8, oben + 12], [x + breite - 8, oben + 12]);
  for (let hoch = oben + 28, reihe = 0; hoch < unten - 26; hoch += 30, reihe += 1) {
    for (let weit = 20, i = 0; weit < breite - 24; weit += 26, i += 1) {
      const hell = (reihe * 3 + i * 2 + nummer) % 4 !== 0;
      stift.fillStyle = hell ? neonfarbe(reihe + i + nummer) : '#2c325c';
      stift.globalAlpha = hell ? 0.8 : 1;
      stift.fillRect(x + weit, hoch, 16, 13);
    }
  }
  stift.globalAlpha = 1;
  if (nummer % 3 === 0) {
    const mitte = x + breite / 2;
    klebe(stift, block([mitte - 34, oben + 26], 68, 50, 12), '#1f2448', 3);
    punkt(stift, [mitte - 14, oben + 46], 7, neon);
    punkt(stift, [mitte + 14, oben + 46], 7, neon);
    strich(stift, [neon, 4], [mitte - 10, oben + 62], [mitte, oben + 66], [mitte + 10, oben + 62]);
  }
}

/** Funkmast mit Schüssel, der gerade etwas Lustiges hört. */
export function stelleAntenne(stift: Stift, x: number, y: number, mass: number): void {
  stift.save();
  stift.translate(x, y);
  stift.scale(mass, mass);
  for (let i = 0; i < 5; i += 1) {
    const [unten, oben] = [46 - i * 7, 39 - i * 7];
    strich(stift, ['#7a88bc', 5], [-unten, -i * 40], [oben, -(i + 1) * 40]);
    strich(stift, ['#7a88bc', 5], [unten, -i * 40], [-oben, -(i + 1) * 40]);
  }
  strich(stift, ['#a4b0dc', 9], [-50, 0], [-8, -206]);
  strich(stift, ['#a4b0dc', 9], [50, 0], [8, -206]);
  klebe(stift, oval([14, -238], 62, 34, -0.7), '#eef4ff', 6);
  klebe(stift, oval([20, -234], 48, 22, -0.7), '#b8c4e8', 0);
  strich(stift, ['#6a78b0', 6], [20, -234], [62, -272]);
  punkt(stift, [64, -274], 10, '#ff7ac8');
  for (const radius of [26, 42]) {
    stift.strokeStyle = 'rgb(111 240 228 / 85%)';
    stift.lineWidth = 5;
    stift.beginPath();
    stift.arc(64, -274, radius, -Math.PI * 0.55, 0.05);
    stift.stroke();
  }
  stift.restore();
}

/** Hier tanken Roboter Strom, mit Strohhalm. */
export function stelleLadesaeule(stift: Stift): void {
  strich(stift, ['#38406a', 9], [128, 98], [170, 120], [166, 190], [192, 176]);
  klebe(stift, block([180, 158], 26, 26, 6), '#ff7ac8', 3);
  klebe(stift, block([28, 26], 106, 200, 20), '#eef4ff', 6);
  klebe(stift, block([42, 44], 78, 62, 10), '#1f2448', 2);
  punkt(stift, [64, 68], 8, '#6ff0e4');
  punkt(stift, [98, 68], 8, '#6ff0e4');
  strich(stift, ['#6ff0e4', 4], [70, 86], [81, 92], [92, 86]);
  klebe(
    stift,
    eck([88, 116], [58, 160], [78, 160], [70, 196], [106, 146], [84, 146]),
    '#ffe45a',
    3,
  );
  klebe(stift, block([14, 218], 136, 16, 6), '#6a78b0', 4);
  strich(stift, ['#6a78b0', 5], [81, 26], [81, 10]);
  punkt(stift, [81, 10], 8, '#9cf06a');
}

/** Roboter geht mit seinem Staubsauger spazieren. */
export function fuehreGassi(stift: Stift, x: number, y: number, farbe: string): void {
  strich(stift, ['#38406a', 9], [x - 13, y - 34], [x - 13, y - 4]);
  strich(stift, ['#38406a', 9], [x + 13, y - 34], [x + 13, y - 4]);
  klebe(stift, block([x - 28, y - 84], 56, 54, 10), farbe, 4);
  punkt(stift, [x - 8, y - 60], 6, '#ffe45a');
  punkt(stift, [x + 9, y - 60], 6, '#ff7ac8');
  klebe(stift, block([x - 24, y - 128], 48, 40, 12), farbe, 4);
  punkt(stift, [x - 8, y - 110], 6, '#1f2448');
  punkt(stift, [x + 12, y - 110], 6, '#1f2448');
  laechle(stift, x + 2, y - 103, 7);
  strich(stift, ['#38406a', 4], [x, y - 128], [x, y - 144]);
  punkt(stift, [x, y - 146], 6, '#ff7ac8');
  strich(stift, ['#38406a', 7], [x + 28, y - 72], [x + 48, y - 62]);
  strich(stift, ['#ffe45a', 3], [x + 48, y - 62], [x + 92, y - 26]);
  klebe(stift, kuppel(x + 118, y, 34, 32), '#eef4ff', 4);
  punkt(stift, [x + 134, y - 16], 5, '#1f2448');
  strich(stift, ['#38406a', 6], [x + 86, y - 10], [x + 72, y - 30]);
}

/** Leiterbahnen auf dunklem Grund. */
export function verdrahte(stift: Stift, { x, y, breite, hoehe }: Rahmen): void {
  stift.lineWidth = 4;
  for (let i = 0; i * 34 < breite + hoehe; i += 1) {
    const [links, knick] = [x + 18 + i * 34, y + 26 + ((i * 53) % Math.max(40, hoehe - 40))];
    stift.strokeStyle = neonfarbe(i);
    stift.globalAlpha = 0.75;
    stift.beginPath();
    stift.moveTo(links, y);
    stift.lineTo(links, knick);
    stift.lineTo(links + 22, knick + 22);
    stift.stroke();
    stift.globalAlpha = 1;
    punkt(stift, [links + 22, knick + 22], 7, neonfarbe(i));
  }
  stift.strokeStyle = '#a4b0dc';
  stift.lineWidth = 12;
  stift.strokeRect(x, y, breite, hoehe);
}

/** Zuckende Funken zwischen zwei Polen. */
export function spruehe(stift: Stift, breite: number, hoehe: number): void {
  const unten = RAND + hoehe;
  klebe(stift, block([RAND, unten - 14], breite, 14, 5), '#38406a', 3);
  const anzahl = Math.max(2, Math.round(breite / 36));
  for (let i = 0; i < anzahl; i += 1) {
    const x = RAND + ((i + 0.5) / anzahl) * breite;
    const oben = unten - hoehe * (0.8 + (i % 2) * 0.18);
    const blitz = eck(
      [x + 5, oben],
      [x - 13, unten - hoehe * 0.42],
      [x - 2, unten - hoehe * 0.42],
      [x - 8, unten - 12],
      [x + 13, unten - hoehe * 0.54],
      [x + 2, unten - hoehe * 0.54],
    );
    klebe(stift, blitz, i % 2 === 0 ? '#ffe45a' : '#6ff0e4', 2);
  }
}

export const strassenneon: Kleinteil = (stift, x, y, nummer) => {
  const neon = neonfarbe(nummer);
  if (nummer % 3 === 1) {
    fuehreGassi(stift, x - 40, y + 2, ['#ff9a6a', '#8fd0f0', '#b49aff'][nummer % 3] ?? '#ff9a6a');
    return;
  }
  klebe(stift, block([x - 46, y - 34], 92, 38, 8), '#5a689c', 4);
  for (const [i, weit] of [-28, 0, 28].entries()) {
    const hoch = 72 + ((i + nummer) % 2) * 22;
    strich(stift, ['#38406a', 5], [x + weit, y - 32], [x + weit, y - hoch]);
    punkt(stift, [x + weit, y - hoch], 18, 'rgb(255 255 255 / 16%)');
    klebe(stift, oval([x + weit, y - hoch], 12, 12), i === 1 ? neon : neonfarbe(nummer + i), 2);
  }
};
