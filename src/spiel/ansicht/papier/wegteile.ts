import { block, klebe, kuppel, oval, punkt, strich } from './formen.ts';
import { RAND } from './pappteile.ts';
import type { Groesse } from './pappteile.ts';
import type { Stift } from './zeichenblatt.ts';

const wirbel = (
  stift: Stift,
  [breit, hoch]: readonly [number, number],
  farbe: string,
  dreh: number,
) => {
  stift.strokeStyle = farbe;
  stift.lineWidth = 9;
  stift.lineCap = 'round';
  stift.beginPath();
  for (let i = 0; i <= 40; i += 1) {
    const winkel = dreh + (i / 40) * 3.6 * Math.PI;
    const weit = 1 - i / 44;
    stift.lineTo(Math.cos(winkel) * breit * weit, Math.sin(winkel) * hoch * weit);
  }
  stift.stroke();
};

export const PORTALBLATT = { breite: 190, hoehe: 280 } as const;

/** Leuchtender Strudel; die Farbe bekommt er erst im Level, damit beide Enden zusammengehören. */
export function malePortal(stift: Stift): void {
  const { breite, hoehe } = PORTALBLATT;
  stift.save();
  stift.translate(breite / 2, hoehe / 2);
  klebe(stift, oval([0, 0], 84, 130), '#ffffff', 7);
  klebe(stift, oval([0, 0], 68, 112), '#8a8aa0', 0);
  wirbel(stift, [62, 104], '#ffffff', 0);
  wirbel(stift, [62, 104], '#d4d4e4', Math.PI);
  stift.restore();
}

export const SEILKACHEL = { breite: 60, hoehe: 16 } as const;
export const ROLLENBLATT = { breite: 90, hoehe: 100 } as const;

export function maleSeil(stift: Stift): void {
  stift.fillStyle = '#7a5630';
  stift.fillRect(0, 3, SEILKACHEL.breite, 10);
  for (let x = -4; x < SEILKACHEL.breite; x += 12) {
    strich(stift, ['#d8a868', 4], [x, 12], [x + 8, 4]);
  }
}

/** Laufrolle mit Haltegriff. */
export function maleSeilrolle(stift: Stift): void {
  strich(stift, ['#5a6478', 9], [45, 26], [45, 80]);
  klebe(stift, block([10, 78], 70, 17, 8), '#e4505a', 3);
  klebe(stift, kuppel(45, 40, 30, 34), '#ffd043', 3);
  klebe(stift, oval([45, 24], 17, 17), '#8a94a8', 2);
  punkt(stift, [45, 24], 6, '#3a4254');
}

/** Brett, das im Takt auftaucht. Beide Hälften des Takts haben ihre eigene Farbe. */
export function maleTaktbrett(stift: Stift, { breite, hoehe }: Groesse, zweites: boolean): void {
  const [farbe, hell] = zweites ? ['#3d94d6', '#a8dcff'] : ['#e4505a', '#ffc0b8'];
  klebe(stift, block([RAND, RAND], breite, hoehe, 9), farbe, 5);
  klebe(stift, block([RAND + 8, RAND + 6], breite - 16, 9, 4), hell, 0);
  for (let x = RAND + 28; x < RAND + breite - 12; x += 44) {
    punkt(stift, [x, RAND + hoehe - 11], 6, hell);
  }
}

/** Honig zum Aneinanderreihen: zäh, golden und mit Tropfen am Rand. */
export function maleHonig(stift: Stift, { breite, hoehe }: Groesse): void {
  stift.fillStyle = '#e8961c';
  stift.fillRect(0, 0, breite, hoehe * 0.55);
  for (let x = 0; x <= breite; x += breite / 5) {
    klebe(stift, oval([x, hoehe * 0.5], 17, 15), '#e8961c', 0);
  }
  stift.fillStyle = '#ffd45a';
  stift.fillRect(0, 0, breite, 8);
  for (let x = 20; x < breite; x += 50) {
    punkt(stift, [x, 17], 5, 'rgb(255 236 170 / 80%)');
  }
}
