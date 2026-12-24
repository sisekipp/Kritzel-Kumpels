import { block, eck, klebe, oval, punkt, strich } from './formen.ts';
import { RAND } from './pappteile.ts';
import type { Groesse } from './pappteile.ts';
import type { Stift } from './zeichenblatt.ts';

export const BLASENBLATT = { breite: 230, hoehe: 230 } as const;
export const PUSTEBLATT = { breite: 170, hoehe: 200 } as const;
export const ROHRKACHEL = { breite: 120, hoehe: 160 } as const;
export const ROHRMUND = { breite: 56, hoehe: 200 } as const;
export const LORENBLATT = { breite: 230, hoehe: 130 } as const;
export const LORENRAD = { breite: 56, hoehe: 56 } as const;
export const GLEISKACHEL = { breite: 80, hoehe: 34 } as const;

/** Schillernde Hülle; man sieht hindurch, wer darin schwebt. */
export function maleSeifenblase(stift: Stift): void {
  const [mitte, radius] = [115, 104];
  const huelle = stift.createRadialGradient(mitte, mitte, radius * 0.5, mitte, mitte, radius);
  huelle.addColorStop(0, 'rgb(220 245 255 / 6%)');
  huelle.addColorStop(0.72, 'rgb(190 225 255 / 24%)');
  huelle.addColorStop(0.9, 'rgb(240 180 235 / 48%)');
  huelle.addColorStop(1, 'rgb(150 230 240 / 75%)');
  punkt(stift, [mitte, mitte], radius, 'rgb(255 255 255 / 4%)');
  stift.fillStyle = huelle;
  stift.beginPath();
  stift.arc(mitte, mitte, radius, 0, 2 * Math.PI);
  stift.fill();
  for (const [von, bis, breite, farbe] of [
    [0, 2 * Math.PI, 4, 'rgb(255 255 255 / 85%)'],
    [3.5, 4.5, 13, 'rgb(255 255 255 / 80%)'],
    [0.5, 1.2, 7, 'rgb(255 255 255 / 60%)'],
  ] as const) {
    stift.strokeStyle = farbe;
    stift.lineWidth = breite;
    stift.beginPath();
    stift.arc(mitte, mitte, breite === 4 ? radius : radius - 18, von, bis);
    stift.stroke();
  }
}

/** Schirmchen einer Riesenpusteblume; unten am Stiel hält man sich fest. */
export function malePusteblume(stift: Stift): void {
  strich(stift, ['#8a9a4a', 7], [85, 84], [82, 140], [85, 196]);
  klebe(stift, oval([85, 190], 8, 11), '#8a5a34', 2);
  for (let i = 0; i < 15; i += 1) {
    const winkel = Math.PI + (i / 14) * Math.PI;
    const [x, y] = [85 + Math.cos(winkel) * 76, 84 + Math.sin(winkel) * 70];
    strich(stift, ['rgb(255 255 255 / 85%)', 4], [85, 86], [x, y]);
    punkt(stift, [x, y], 9, 'rgb(150 165 190 / 45%)');
    punkt(stift, [x, y], 7, '#ffffff');
  }
  klebe(stift, oval([85, 86], 14, 10), '#c9b27a', 2);
}

/** Hintere Wand einer Glasröhre, zum Aneinanderreihen. */
export function maleRohrwand(stift: Stift, { breite, hoehe }: Groesse): void {
  const glas = stift.createLinearGradient(0, 0, 0, hoehe);
  glas.addColorStop(0, 'rgb(90 150 190 / 85%)');
  glas.addColorStop(0.5, 'rgb(150 205 230 / 60%)');
  glas.addColorStop(1, 'rgb(80 135 180 / 85%)');
  stift.fillStyle = glas;
  stift.fillRect(0, 0, breite, hoehe);
  stift.fillStyle = 'rgb(255 255 255 / 30%)';
  stift.fillRect(breite * 0.45, 0, 7, hoehe);
}

/** Vordere Wand: nur Glanz und die beiden Kanten. */
export function maleRohrglanz(stift: Stift, { breite, hoehe }: Groesse): void {
  for (const [oben, dick, farbe] of [
    [0, 9, '#3f7fa8'],
    [hoehe - 9, 9, '#3f7fa8'],
    [22, 14, 'rgb(255 255 255 / 60%)'],
    [44, 5, 'rgb(255 255 255 / 40%)'],
    [hoehe - 30, 8, 'rgb(255 255 255 / 25%)'],
  ] as const) {
    stift.fillStyle = farbe;
    stift.fillRect(0, oben, breite, dick);
  }
}

/** Messingring an beiden Enden der Röhre. */
export function maleRohrmund(stift: Stift): void {
  klebe(stift, block([8, 8], 40, 184, 14), '#f5b32c', 5);
  klebe(stift, block([16, 14], 10, 172, 5), '#ffe08a', 0);
  for (const y of [24, 100, 176]) {
    punkt(stift, [36, y], 5, '#a8701c');
  }
}

/** Vorderwand der Lore; die Füße der Gäste verschwinden dahinter. */
export function maleLore(stift: Stift): void {
  klebe(stift, eck([10, 22], [220, 22], [196, 104], [34, 104]), '#8a5a34', 6);
  for (const x of [62, 115, 168]) {
    strich(stift, ['#6d4426', 5], [x, 32], [115 + (x - 115) * 0.86, 100]);
  }
  klebe(stift, block([4, 12], 222, 18, 8), '#7d8aa3', 4);
  klebe(stift, block([26, 98], 178, 13, 5), '#5a6580', 3);
  for (const x of [20, 115, 210]) {
    punkt(stift, [x, 21], 4.5, '#e8edf5');
  }
  // Eine Lampe zeigt, wohin die Reise geht
  klebe(stift, oval([208, 56], 14, 17), '#ffd043', 3);
  punkt(stift, [210, 54], 7, '#fffaf0');
}

export function maleLorenrad(stift: Stift): void {
  klebe(stift, oval([28, 28], 24, 24), '#4b5670', 3);
  klebe(stift, oval([28, 28], 15, 15), '#8f9cb8', 0);
  strich(stift, ['#4b5670', 5], [28, 8], [28, 48]);
  strich(stift, ['#4b5670', 5], [8, 28], [48, 28]);
  punkt(stift, [28, 28], 6, '#ffd043');
}

/** Schiene mit Schwellen; die Lauffläche liegt am oberen Bildrand. */
export function maleGleis(stift: Stift, { breite, hoehe }: Groesse): void {
  for (const x of [8, 48]) {
    stift.fillStyle = '#5c3a22';
    stift.fillRect(x, 8, 24, hoehe - 8);
    stift.fillStyle = '#9a6a40';
    stift.fillRect(x + 2, 9, 20, hoehe - 15);
  }
  stift.fillStyle = '#4b5670';
  stift.fillRect(0, 0, breite, 13);
  stift.fillStyle = '#b8c3d8';
  stift.fillRect(0, 1, breite, 6);
}

/** Holzbock, der die Schienen trägt. */
export function maleGleisbock(stift: Stift, { breite, hoehe }: Groesse): void {
  const mitte = RAND + breite / 2;
  const unten = RAND + hoehe;
  for (const seite of [-1, 1]) {
    const [oben, fuss] = [mitte + seite * 22, mitte + seite * (breite / 2 - 10)];
    strich(stift, ['#5c3a22', 19], [oben, RAND], [fuss, unten]);
    strich(stift, ['#8f6038', 12], [oben, RAND], [fuss, unten]);
  }
  for (let y = RAND + 70; y < unten - 30; y += 110) {
    const weit = 22 + ((y - RAND) / hoehe) * (breite / 2 - 32);
    strich(stift, ['#5c3a22', 13], [mitte - weit, y], [mitte + weit, y]);
    strich(stift, ['#a87848', 7], [mitte - weit, y], [mitte + weit, y]);
  }
}
