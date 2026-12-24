import { auge, block, eck, klebe, kuppel, laechle, oval, punkt, strich } from '../formen.ts';
import type { Rahmen } from '../papier.ts';
import { RAND } from '../pappteile.ts';
import type { Stift } from '../zeichenblatt.ts';
import type { Kleinteil } from './nahes.ts';

const BUNT = ['#e4505a', '#ffc83a', '#4fb3d9', '#6cc06a', '#b48ae0', '#f59b32'] as const;
export const zimmerfarbe = (i: number) => BUNT[i % BUNT.length] ?? BUNT[0];

/** Turm aus Holzklötzen, der gleich umfällt; `y` ist der Boden. */
export function stapleBauturm(stift: Stift, x: number, y: number, mass: number): void {
  stift.save();
  stift.translate(x, y);
  stift.scale(mass, mass);
  for (const [i, [weit, breite, hoehe]] of (
    [
      [-70, 56, 60],
      [14, 56, 60],
      [-84, 168, 34],
      [-46, 88, 66],
      [-60, 124, 30],
      [-24, 60, 62],
    ] as const
  ).entries()) {
    const unten = [0, 0, -60, -94, -160, -190][i] ?? 0;
    klebe(stift, block([weit, unten - hoehe], breite, hoehe, 5), zimmerfarbe(i), 5);
    strich(
      stift,
      ['rgb(255 255 255 / 45%)', 4],
      [weit + 8, unten - hoehe + 9],
      [weit + breite - 10, unten - hoehe + 9],
    );
  }
  klebe(stift, eck([-44, -252], [6, -316], [56, -252]), '#e4505a', 5);
  klebe(stift, kuppel(0, -96, 24, 26), '#fff4dc', 1);
  auge(stift, -8, -216, 8);
  auge(stift, 18, -216, 8);
  laechle(stift, 6, -206, 9);
  stift.restore();
}

/** Schiefer Bücherstapel mit einem Bücherwurm. */
export function stapleBuecher(stift: Stift, x: number, y: number): void {
  for (const [i, [weit, breite]] of (
    [
      [-104, 204],
      [-88, 184],
      [-98, 176],
      [-70, 158],
    ] as const
  ).entries()) {
    const oben = y - (i + 1) * 36;
    klebe(stift, block([x + weit + 6, oben + 6], breite - 8, 25, 2), '#fff8e8', 2);
    klebe(stift, block([x + weit, oben], breite, 9, 3), zimmerfarbe(i + 1), 3);
    klebe(stift, block([x + weit, oben + 27], breite, 9, 3), zimmerfarbe(i + 1), 3);
    klebe(stift, block([x + weit - 5, oben], 22, 36, 7), zimmerfarbe(i + 1), 3);
    punkt(stift, [x + weit + 6, oben + 18], 5, '#fff0b8');
  }
  for (const [weit, hoch] of [
    [-30, 152],
    [-14, 164],
    [6, 158],
  ] as const) {
    klebe(stift, oval([x + weit, y - hoch], 15, 14), '#8fd05a', 2);
  }
  klebe(stift, oval([x + 26, y - 172], 20, 20), '#a8e06a', 3);
  auge(stift, x + 22, y - 176, 7);
  auge(stift, x + 38, y - 176, 7);
  laechle(stift, x + 30, y - 166, 7);
}

/** Leselampe, die neugierig um die Ecke guckt. */
export function stelleLampe(stift: Stift): void {
  const licht = stift.createLinearGradient(0, 120, 0, 306);
  licht.addColorStop(0, 'rgb(255 236 150 / 62%)');
  licht.addColorStop(1, 'rgb(255 236 150 / 0%)');
  stift.fillStyle = licht;
  stift.beginPath();
  stift.moveTo(136, 118);
  stift.lineTo(222, 118);
  stift.lineTo(256, 306);
  stift.lineTo(98, 306);
  stift.fill();
  klebe(stift, kuppel(76, 308, 62, 26), '#3a8ac0', 5);
  strich(stift, ['#7d8aa3', 11], [76, 286], [40, 176], [128, 70]);
  punkt(stift, [40, 176], 12, '#ffd043');
  klebe(stift, oval([179, 118], 25, 21), '#fff6c0', 1);
  klebe(stift, eck([148, 36], [202, 32], [240, 116], [118, 122]), '#e4505a', 6);
  klebe(stift, block([156, 18], 40, 22, 8), '#c23a4a', 3);
  auge(stift, 164, 84, 11);
  auge(stift, 198, 82, 11);
}

/** Teddy im Sessel, der schon eingeschlafen ist. */
export function setzeSchlafteddy(stift: Stift, x: number, y: number, mass: number): void {
  stift.save();
  stift.translate(x, y);
  stift.scale(mass, mass);
  klebe(stift, block([-108, -190], 216, 176, 46), '#5fa8c8', 6);
  klebe(stift, block([-134, -96], 52, 96, 22), '#4a90b4', 5);
  klebe(stift, block([82, -96], 52, 96, 22), '#4a90b4', 5);
  klebe(stift, block([-86, -50], 172, 44, 14), '#78bcd8', 4);
  for (const seite of [-1, 1]) {
    klebe(stift, oval([seite * 34, -190], 19, 19), '#b07a44', 3);
    klebe(stift, oval([seite * 40, -46], 22, 30), '#b07a44', 4);
  }
  klebe(stift, oval([0, -84], 48, 50), '#c48e54', 4);
  klebe(stift, oval([0, -154], 44, 40), '#c48e54', 4);
  klebe(stift, oval([0, -140], 20, 15), '#f0d4a8', 1);
  punkt(stift, [0, -147], 6, '#4a3024');
  strich(stift, ['#4a3024', 4], [-26, -158], [-19, -154], [-11, -158]);
  strich(stift, ['#4a3024', 4], [11, -158], [19, -154], [26, -158]);
  stift.fillStyle = '#ffffff';
  stift.font = '800 34px ui-rounded, system-ui, sans-serif';
  stift.fillText('z', 58, -198);
  stift.fillText('Z', 80, -224);
  stift.restore();
}

/** Schubladen mit runden Knäufen. */
export function setzeSchubladen(stift: Stift, { x, y, breite, hoehe }: Rahmen): void {
  const reihen = Math.max(1, Math.round(hoehe / 72));
  const je = hoehe / reihen;
  for (let i = 0; i < reihen; i += 1) {
    const oben = y + i * je;
    klebe(stift, block([x + 10, oben + 8], breite - 20, je - 14, 8), zimmerfarbe(i + 1), 3);
    const knauf = [x + breite / 2, oben + je / 2 + 2] as const;
    klebe(stift, oval(knauf, 11, 11), '#fffaf0', 3);
    if (i % 3 === 1) {
      // Hier hat jemand zu schnell aufgeräumt
      const socke = [x + breite * 0.74, oben + 8] as const;
      klebe(stift, block([socke[0], socke[1]], 20, 34, 7), '#fffaf0', 2);
      strich(stift, ['#e4505a', 5], [socke[0] + 1, socke[1] + 14], [socke[0] + 19, socke[1] + 14]);
    }
  }
}

/** Bauklötze auf dem Boden: Jeder weiß, wie weh das tut. */
export function streueBausteine(stift: Stift, breite: number, hoehe: number): void {
  const anzahl = Math.max(2, Math.round(breite / 46));
  const je = breite / anzahl;
  for (let i = 0; i < anzahl; i += 1) {
    const [links, hoch] = [RAND + i * je + 2, hoehe * (0.62 + (i % 2) * 0.16)];
    const oben = RAND + hoehe - hoch;
    for (const weit of [0.14, 0.58]) {
      klebe(stift, block([links + je * weit, oben - 9], je * 0.26, 14, 3), zimmerfarbe(i), 2);
    }
    klebe(stift, block([links, oben], je - 5, hoch, 3), zimmerfarbe(i), 4);
  }
}

export const zimmerrand: Kleinteil = (stift, x, y, nummer) => {
  if (nummer % 3 === 0) {
    klebe(stift, oval([x, y - 40], 42, 42), zimmerfarbe(nummer + 2), 5);
    klebe(stift, oval([x, y - 40], 15, 42), '#fffaf0', 0);
    punkt(stift, [x - 17, y - 58], 8, 'rgb(255 255 255 / 65%)');
    return;
  }
  if (nummer % 3 === 1) {
    for (const [i, weit] of [-44, 0, 44].entries()) {
      const hoch = i === 1 ? 44 : 0;
      klebe(stift, block([x + weit - 22, y - 44 - hoch], 44, 46, 5), zimmerfarbe(nummer + i), 4);
      punkt(stift, [x + weit, y - 22 - hoch], 9, '#fffaf0');
    }
    return;
  }
  // Umgekippter Becher mit Stiften
  for (let i = 0; i < 4; i += 1) {
    strich(stift, [zimmerfarbe(i), 9], [x, y - 20], [x + 54 + i * 9, y - 62 + i * 15]);
  }
  klebe(
    stift,
    eck([x - 58, y - 46], [x + 14, y - 56], [x + 14, y + 2], [x - 58, y - 4]),
    '#4fb3d9',
    4,
  );
};
