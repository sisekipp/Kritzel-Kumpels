import { auge, block, eck, klebe, kuppel, oval, punkt, strich } from '../formen.ts';
import type { Rahmen } from '../papier.ts';
import type { Stift } from '../zeichenblatt.ts';
import { maleKatze } from './feuerwehrteile.ts';

function setzeFenster(stift: Stift, x: number, y: number, farbe: string): void {
  klebe(stift, block([x - 19, y - 24], 38, 48, 3), '#fffaf0', 2);
  klebe(stift, block([x - 14, y - 19], 28, 38, 2), farbe, 0);
  strich(stift, ['#fffaf0', 4], [x, y - 19], [x, y + 19]);
}

/** Wohnhaus, in dem nur der Toast angebrannt ist. */
export function maleQualmhaus(stift: Stift): void {
  for (const [x, y, radius] of [
    [58, -318, 17],
    [76, -340, 22],
    [54, -352, 16],
  ] as const) {
    klebe(stift, oval([x, y], radius, radius * 0.8), '#9a94a8', 1);
  }
  klebe(stift, block([44, -304], 24, 50, 3), '#a8604c', 3);
  klebe(stift, block([-88, -250], 176, 250, 3), '#f4c078', 6);
  klebe(stift, eck([-102, -246], [-70, -290], [70, -290], [102, -246]), '#7a5a8a', 4);
  for (const y of [-206, -140]) {
    for (const x of [-52, 0, 52]) {
      setzeFenster(stift, x, y, x === y + 140 ? '#ffd86b' : '#9ad4ee');
    }
  }
  klebe(stift, block([-20, -80], 40, 80, 8), '#4a8ab0', 4);
  punkt(stift, [12, -38], 4, '#ffd043');
  for (const x of [-56, 56]) {
    setzeFenster(stift, x, -62, '#ffe8a0');
  }
}

/** Baum mit Katze und einer zweiten, die ihr Gesellschaft leistet. */
export function maleKatzenbaum(stift: Stift): void {
  strich(stift, ['#8a5a3c', 24], [0, 0], [0, -120]);
  for (const [x, y, radius] of [
    [-50, -160, 54],
    [50, -156, 54],
    [0, -212, 60],
    [0, -150, 50],
  ] as const) {
    klebe(stift, oval([x, y], radius, radius * 0.86), y < -200 ? '#79c05e' : '#62ac50', 4);
  }
  for (const [x, y, mass] of [
    [-34, -126, 0.6],
    [30, -200, 0.7],
  ] as const) {
    stift.save();
    stift.translate(x, y);
    stift.scale(mass, mass);
    maleKatze(stift);
    stift.restore();
  }
}

/** Löschauto von der Seite, die Leiter eingefahren. */
export function maleLoeschzug(stift: Stift): void {
  klebe(stift, block([-126, -100], 190, 80, 6), '#dc3c40', 5);
  klebe(stift, eck([62, -108], [104, -108], [128, -64], [128, -20], [62, -20]), '#dc3c40', 5);
  klebe(stift, eck([74, -98], [100, -98], [116, -64], [74, -64]), '#bfe6f7', 2);
  strich(stift, ['#fffaf0', 9], [-124, -48], [126, -48]);
  for (const x of [-108, -64, -20]) {
    klebe(stift, block([x, -92], 38, 34, 3), '#c8d0dc', 2);
    strich(stift, ['#8898b0', 3], [x + 4, -80], [x + 34, -80]);
    strich(stift, ['#8898b0', 3], [x + 4, -70], [x + 34, -70]);
  }
  for (const y of [-124, -108]) {
    strich(stift, ['#e8edf4', 6], [-130, y], [50, y]);
  }
  for (let x = -118; x < 50; x += 22) {
    strich(stift, ['#b8c4d4', 5], [x, -124], [x, -108]);
  }
  klebe(stift, kuppel(84, -108, 13, 15), '#4aa0f0', 2);
  for (const x of [-76, 78]) {
    klebe(stift, oval([x, -18], 25, 25), '#3a3848', 4);
    klebe(stift, oval([x, -18], 11, 11), '#e8edf4', 1);
  }
  auge(stift, 118, -38, 7);
}

/** Hydrant, aus dem ein Springbrunnen für die Tauben geworden ist. */
export function maleSprudler(stift: Stift): void {
  for (const seite of [-1, 1]) {
    for (const [weit, hoch] of [
      [36, 100],
      [60, 78],
    ] as const) {
      stift.strokeStyle = 'rgb(150 220 250 / 85%)';
      stift.lineWidth = 9;
      stift.beginPath();
      stift.moveTo(0, -64);
      stift.quadraticCurveTo(seite * weit * 0.7, -hoch - 70, seite * weit, -10);
      stift.stroke();
    }
  }
  klebe(stift, oval([0, -4], 84, 13), '#9ad8f4', 2);
  klebe(stift, block([-15, -60], 30, 58, 6), '#ffd043', 4);
  klebe(stift, kuppel(0, -58, 18, 17), '#ffd043', 3);
}

/** Ziegel mit gelbem Warnband. */
export function mauereWache(stift: Stift, { x, y, breite, hoehe }: Rahmen): void {
  for (let reihe = 0; reihe * 30 < hoehe; reihe += 1) {
    for (let stein = -1; stein * 60 < breite; stein += 1) {
      const links = x + stein * 60 + (reihe % 2) * 30;
      stift.fillStyle = (stein * 3 + reihe) % 4 === 0 ? '#e88a6a' : '#d4694f';
      stift.fillRect(links + 2, y + reihe * 30 + 2, 56, 26);
    }
  }
  stift.fillStyle = '#ffd043';
  stift.fillRect(x, y, breite, 24);
  stift.fillStyle = '#4a4058';
  for (let weit = -20; weit < breite; weit += 40) {
    stift.beginPath();
    stift.moveTo(x + weit, y + 24);
    stift.lineTo(x + weit + 20, y + 24);
    stift.lineTo(x + weit + 38, y);
    stift.lineTo(x + weit + 18, y);
    stift.fill();
  }
}
