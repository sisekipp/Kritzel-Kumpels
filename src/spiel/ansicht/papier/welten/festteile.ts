import { auge, block, eck, klebe, laechle, oval, punkt, strich } from '../formen.ts';
import { stern } from '../fundsachen.ts';
import { kleiner } from '../inselbau.ts';
import { RAND } from '../pappteile.ts';
import type { Groesse } from '../pappteile.ts';
import type { Rahmen } from '../papier.ts';
import type { Stift } from '../zeichenblatt.ts';
import { buntes, haengeLichter } from './jahrmarktteile.ts';
import type { Kleinteil } from './nahes.ts';
import { packeGeschenk } from './traumteile.ts';

function klebeStern(stift: Stift, x: number, y: number, radius: number): void {
  const rahmen = { x: x - radius, y: y - radius, breite: 2 * radius, hoehe: 2 * radius };
  klebe(stift, { pfad: stern(x, y, radius), rahmen }, '#ffe066', 3);
}

/** Feuerwerk aus Papierstreifen und Punkten. */
export function zuendeFeuerwerk(
  stift: Stift,
  [x, y]: readonly [number, number],
  radius: number,
  nummer: number,
): void {
  const schein = stift.createRadialGradient(x, y, 0, x, y, radius * 1.2);
  schein.addColorStop(0, 'rgb(255 240 200 / 45%)');
  schein.addColorStop(1, 'rgb(255 220 240 / 0%)');
  stift.fillStyle = schein;
  stift.fillRect(x - radius * 1.2, y - radius * 1.2, radius * 2.4, radius * 2.4);
  for (let i = 0; i < 16; i += 1) {
    const [winkel, weit] = [(i / 16) * 2 * Math.PI, i % 2 === 0 ? radius : radius * 0.66];
    const [quer, hoch] = [Math.cos(winkel), Math.sin(winkel)];
    const farbe = buntes(nummer + (i % 2));
    strich(
      stift,
      [farbe, 6],
      [x + quer * radius * 0.3, y + hoch * radius * 0.3],
      [x + quer * weit, y + hoch * weit],
    );
    punkt(stift, [x + quer * weit, y + hoch * weit], 8, i % 2 === 0 ? '#fff6c8' : farbe);
  }
}

/** Alle folgenden Teile stehen mit dem Fuß auf (0, 0). */
export function maleFestbuehne(stift: Stift): void {
  klebe(stift, block([-176, -226], 352, 200, 4), '#4a3a98', 5);
  for (const [i, x] of [-110, 0, 110].entries()) {
    const licht = stift.createLinearGradient(0, -220, 0, -40);
    licht.addColorStop(0, 'rgb(255 245 170 / 65%)');
    licht.addColorStop(1, 'rgb(255 245 170 / 5%)');
    stift.fillStyle = licht;
    stift.beginPath();
    stift.moveTo(x - 10, -220);
    stift.lineTo(x + 10, -220);
    stift.lineTo(x + 60, -40);
    stift.lineTo(x - 60, -40);
    stift.fill();
    punkt(stift, [x, -216], 13, buntes(i));
  }
  klebeStern(stift, 0, -138, 44);
  auge(stift, -10, -142, 6);
  auge(stift, 10, -142, 6);
  laechle(stift, 0, -132, 9);
  for (const seite of [-1, 1]) {
    const x = seite * 154;
    klebe(
      stift,
      eck([x - 34, -230], [x + 34, -230], [x + 22 + seite * 10, -34], [x - 22 + seite * 10, -34]),
      '#e4505a',
      5,
    );
    strich(stift, ['#b03448', 5], [x, -222], [x + seite * 8, -40]);
    klebe(stift, block([x - 30 + seite * 4, -110], 60, 12, 4), '#ffd043', 2);
  }
  for (let i = 0; i < 9; i += 1) {
    klebe(stift, oval([-176 + i * 44, -220], 22, 22), buntes(i), 2);
  }
  klebe(stift, block([-196, -252], 392, 34, 8), '#ffd043', 6);
  klebe(stift, block([-196, -44], 392, 44, 5), '#c88848', 6);
  haengeLichter(stift, [-184, -34], [184, -34], 8);
}

export function maleBallontraube(stift: Stift): void {
  klebe(stift, block([-24, -22], 48, 22, 5), '#a068d8', 4);
  for (const [i, [x, y]] of (
    [
      [-58, -176],
      [54, -186],
      [-24, -240],
      [32, -262],
      [0, -192],
    ] as const
  ).entries()) {
    strich(stift, ['#fffaf0', 4], [0, -20], [x * 0.4, -96], [x, y + 44]);
    klebe(stift, oval([x, y], 37, 45), buntes(i), 4);
    punkt(stift, [x - 12, y - 18], 8, 'rgb(255 255 255 / 65%)');
  }
  auge(stift, -10, -196, 8);
  auge(stift, 12, -196, 8);
  laechle(stift, 1, -184, 11);
}

export function malePokal(stift: Stift): void {
  klebe(stift, block([-58, -44], 116, 44, 5), '#6a4ab8', 5);
  klebe(stift, block([-32, -34], 64, 22, 3), '#fffaf0', 1);
  klebe(stift, eck([-14, -92], [14, -92], [34, -44], [-34, -44]), '#f0b030', 4);
  for (const seite of [-1, 1]) {
    strich(
      stift,
      ['#e09a20', 13],
      [seite * 54, -190],
      [seite * 90, -182],
      [seite * 80, -140],
      [seite * 44, -122],
    );
  }
  klebe(
    stift,
    eck([-66, -206], [66, -206], [48, -124], [18, -88], [-18, -88], [-48, -124]),
    '#ffd043',
    6,
  );
  klebe(stift, block([-74, -218], 148, 20, 7), '#ffe48a', 4);
  klebe(stift, eck([-50, -194], [-36, -194], [-28, -132], [-38, -134]), '#fff4b8', 0);
  auge(stift, -14, -164, 9);
  auge(stift, 16, -164, 9);
  laechle(stift, 1, -148, 14);
  klebeStern(stift, 0, -246, 26);
}

/** Buntes Geschenkpapier mit Sternen und einem breiten Band. */
export function wickleEin(stift: Stift, { x, y, breite, hoehe }: Rahmen): void {
  for (let i = -1; i * 56 < breite + hoehe; i += 1) {
    stift.fillStyle = i % 2 === 0 ? '#ff9ac8' : '#ffc0dc';
    stift.beginPath();
    stift.moveTo(x + i * 56, y);
    stift.lineTo(x + i * 56 + 56, y);
    stift.lineTo(x + i * 56 + 56 - hoehe, y + hoehe);
    stift.lineTo(x + i * 56 - hoehe, y + hoehe);
    stift.fill();
  }
  for (let hoch = 44, i = 0; hoch < hoehe; hoch += 74, i += 1) {
    klebeStern(stift, x + (i % 2 === 0 ? 0.22 : 0.8) * breite, y + hoch, 15);
  }
  stift.fillStyle = '#7a5ad0';
  stift.fillRect(x + breite / 2 - 13, y, 26, hoehe);
  stift.fillRect(x, y, breite, 16);
}

/** Wunderkerzen: hübsch, aber heiß. */
export function stelleFunken(stift: Stift, breite: number, hoehe: number): void {
  const anzahl = Math.max(2, Math.round(breite / 34));
  const unten = RAND + hoehe;
  for (let i = 0; i < anzahl; i += 1) {
    const [x, oben] = [RAND + ((i + 0.5) / anzahl) * breite, RAND + 12];
    strich(stift, ['#5a4a78', 5], [x, unten], [x, oben]);
    for (let strahl = 0; strahl < 8; strahl += 1) {
      const winkel = (strahl / 8) * 2 * Math.PI;
      const spitze = [x + Math.cos(winkel) * 15, oben + Math.sin(winkel) * 13] as const;
      strich(stift, [strahl % 2 === 0 ? '#ffb02c' : '#ff5a3c', 4], [x, oben], spitze);
    }
    punkt(stift, [x, oben], 6, '#fffbe0');
  }
  klebe(stift, block([RAND, unten - 9], breite, 9, 4), '#d83c5a', 1);
}

export const festplatz: Kleinteil = (stift, x, y, nummer) => {
  if (nummer % 3 === 0) {
    packeGeschenk(stift, x - 26, y + 4, [buntes(nummer + 2), '#fffaf0', 78]);
    packeGeschenk(stift, x + 48, y + 4, [buntes(nummer + 1), '#e4505a', 52]);
  } else if (nummer % 3 === 1) {
    kleiner(0.4, maleBallontraube)(stift, x, y);
  } else {
    kleiner(0.42, malePokal)(stift, x, y);
  }
};

export function maleFestbueschel(stift: Stift, { breite, hoehe }: Groesse, nummer: number): void {
  if (nummer === 0) {
    packeGeschenk(stift, breite / 2, hoehe, ['#6ac8f0', '#ffd043', 98]);
    return;
  }
  kleiner(0.42, maleBallontraube)(stift, breite / 2, hoehe);
}
