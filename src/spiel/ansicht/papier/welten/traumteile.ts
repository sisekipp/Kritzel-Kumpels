import { block, eck, klebe, oval, punkt, strich } from '../formen.ts';
import type { Rahmen } from '../papier.ts';
import type { Stift } from '../zeichenblatt.ts';
import type { Kleinteil } from './nahes.ts';

const FLICKEN = ['#ff9ab8', '#ffd88a', '#9ad8f0', '#b8e09a', '#c8a8f0', '#fff0dc'] as const;
export const flickenfarbe = (i: number) => FLICKEN[i % FLICKEN.length] ?? FLICKEN[0];

/** Torte mit Kerzen, höher als jedes Haus. */
export function stelleTorte(stift: Stift, x: number, y: number, mass: number): void {
  stift.save();
  stift.translate(x, y);
  stift.scale(mass, mass);
  for (const [lage, halb, farbe] of [
    [0, 130, '#ff9ab8'],
    [1, 96, '#fff0dc'],
    [2, 62, '#9ad8f0'],
  ] as const) {
    const oben = -(lage + 1) * 74;
    klebe(stift, block([-halb, oben], halb * 2, 80, 10), farbe, 6);
    for (let i = 0; i * 26 < halb * 2 - 8; i += 1) {
      klebe(stift, oval([-halb + 16 + i * 26, oben + 11], 15, 13 + (i % 2) * 8), '#fffdf6', 1);
    }
    for (let i = 0; i * 40 < halb * 2 - 30; i += 1) {
      punkt(stift, [-halb + 26 + i * 40, oben + 52], 6, flickenfarbe(i + lage));
    }
  }
  for (const [i, weit] of [-36, -12, 12, 36].entries()) {
    klebe(stift, block([weit - 5, -264], 10, 44, 2), flickenfarbe(i), 2);
    punkt(stift, [weit, -276], 16, 'rgb(255 230 140 / 35%)');
    klebe(stift, eck([weit - 6, -266], [weit, -290], [weit + 6, -266]), '#ffb03a', 1);
  }
  stift.restore();
}

/** Bett, das durch die Nacht fliegt. */
export function haengeBett(stift: Stift, x: number, y: number, mass: number): void {
  stift.save();
  stift.translate(x, y);
  stift.scale(mass, mass);
  stift.rotate(-0.06);
  for (const seite of [-1, 1]) {
    klebe(
      stift,
      eck([seite * 60, 0], [seite * 176, -56], [seite * 150, 4], [seite * 124, 14]),
      '#fffdf6',
      4,
    );
  }
  klebe(stift, block([-112, -78], 20, 116, 6), '#c08a54', 4);
  klebe(stift, block([94, -46], 18, 84, 6), '#c08a54', 4);
  klebe(stift, block([-100, -8], 204, 30, 5), '#d8a468', 4);
  klebe(stift, oval([-62, -20], 34, 17), '#fffdf6', 3);
  for (let i = 0; i < 5; i += 1) {
    klebe(stift, block([-34 + i * 26, -34 + (i % 2) * 2], 28, 44, 5), flickenfarbe(i), 2);
  }
  stift.restore();
}

export function haengeStern(stift: Stift, x: number, y: number, radius: number): void {
  strich(stift, ['rgb(255 255 255 / 55%)', 3], [x, 4], [x, y - radius]);
  const ecken = Array.from({ length: 10 }, (_, i) => {
    const winkel = (i / 10) * 2 * Math.PI - Math.PI / 2;
    const weit = i % 2 === 0 ? radius : radius * 0.52;
    return [x + Math.cos(winkel) * weit, y + Math.sin(winkel) * weit] as const;
  });
  klebe(stift, eck(...ecken), '#ffe08a', 4);
  strich(
    stift,
    ['#a8782c', 3],
    [x - radius * 0.32, y],
    [x - radius * 0.2, y + 4],
    [x - radius * 0.08, y],
  );
  strich(
    stift,
    ['#a8782c', 3],
    [x + radius * 0.08, y],
    [x + radius * 0.2, y + 4],
    [x + radius * 0.32, y],
  );
}

/** Kissenberg vor dem Horizont. */
export function stapleKissen(stift: Stift, x: number, y: number, mass: number): void {
  for (const [i, [weit, hoch, winkel]] of (
    [
      [-60, 22, 0.05],
      [58, 24, -0.08],
      [0, 66, 0.1],
      [-10, 106, -0.06],
    ] as const
  ).entries()) {
    const ort = [x + weit * mass, y - hoch * mass] as const;
    klebe(stift, oval(ort, 66 * mass, 27 * mass, winkel), flickenfarbe(i), 5);
    punkt(stift, ort, 5 * mass, 'rgb(90 60 110 / 45%)');
  }
}

/** Geschenk mit großer Schleife. */
export function packeGeschenk(
  stift: Stift,
  x: number,
  y: number,
  [farbe, band, groesse]: readonly [string, string, number],
): void {
  const halb = groesse / 2;
  klebe(stift, block([x - halb, y - groesse * 0.8], groesse, groesse * 0.8, 4), farbe, 5);
  klebe(
    stift,
    block([x - halb * 1.1, y - groesse * 0.98], groesse * 1.1, groesse * 0.24, 4),
    farbe,
    4,
  );
  klebe(
    stift,
    block([x - groesse * 0.09, y - groesse * 0.98], groesse * 0.18, groesse * 0.98, 1),
    band,
    0,
  );
  klebe(
    stift,
    oval([x - groesse * 0.2, y - groesse * 1.08], groesse * 0.22, groesse * 0.12, 0.4),
    band,
    2,
  );
  klebe(
    stift,
    oval([x + groesse * 0.2, y - groesse * 1.08], groesse * 0.22, groesse * 0.12, -0.4),
    band,
    2,
  );
  punkt(stift, [x, y - groesse * 1.03], groesse * 0.08, band);
}

/** Decke aus lauter Flicken, mit sichtbaren Stichen zusammengenäht. */
export function flicke(stift: Stift, { x, y, breite, hoehe }: Rahmen): void {
  for (let hoch = 0, reihe = 0; hoch < hoehe; hoch += 48, reihe += 1) {
    for (let weit = 0, spalte = 0; weit < breite; weit += 48, spalte += 1) {
      stift.fillStyle = flickenfarbe(spalte * 2 + reihe * 3);
      stift.fillRect(x + weit, y + hoch, 48, 48);
      if ((spalte + reihe) % 3 === 0) {
        punkt(stift, [x + weit + 24, y + hoch + 24], 9, 'rgb(255 255 255 / 70%)');
      }
      stift.strokeStyle = 'rgb(110 80 130 / 60%)';
      stift.lineWidth = 2.5;
      stift.setLineDash([7, 6]);
      stift.strokeRect(x + weit, y + hoch, 48, 48);
    }
  }
  stift.setLineDash([]);
}

export const festrand: Kleinteil = (stift, x, y, nummer) => {
  if (nummer % 3 === 0) {
    packeGeschenk(stift, x - 24, y + 4, [flickenfarbe(nummer), '#fffdf6', 74]);
    packeGeschenk(stift, x + 48, y + 4, [flickenfarbe(nummer + 2), '#ff6f8a', 50]);
    return;
  }
  if (nummer % 3 === 1) {
    stapleKissen(stift, x, y, 0.78);
    return;
  }
  for (const [i, weit] of [-36, 4, 40].entries()) {
    const hoch = 84 + (i % 2) * 24;
    strich(stift, ['#fffdf6', 3], [x, y], [x + weit, y - hoch + 18]);
    klebe(stift, oval([x + weit, y - hoch], 20, 24), flickenfarbe(i + nummer), 3);
  }
};

export function maleTraumbueschel(
  stift: Stift,
  { breite, hoehe }: { breite: number; hoehe: number },
  nummer: number,
): void {
  if (nummer === 0) {
    packeGeschenk(stift, breite / 2, hoehe, ['#ff9ab8', '#ffe08a', 96]);
    return;
  }
  stapleKissen(stift, breite / 2, hoehe, 0.92);
}
