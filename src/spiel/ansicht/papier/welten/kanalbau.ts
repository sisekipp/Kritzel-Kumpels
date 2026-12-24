import { block, eck, klebe, kuppel, oval, punkt, strich } from '../formen.ts';
import { KACHELBREITE, ueberDieNaht } from '../kachel.ts';
import type { Rahmen } from '../papier.ts';
import type { Stift } from '../zeichenblatt.ts';

/** Gemauerte Rückwand, durch zwei Gitter fällt Tageslicht. */
export function maleGewoelbe(stift: Stift, hoehe: number): void {
  stift.fillStyle = 'rgb(255 255 230 / 10%)';
  ueberDieNaht(stift, (versetzt) => {
    for (let reihe = 0; reihe * 52 < hoehe; reihe += 1) {
      for (let stein = 0; stein < 14; stein += 1) {
        if ((stein * 7 + reihe * 5) % 3 !== 0) {
          versetzt.fillRect((stein * KACHELBREITE) / 14 + (reihe % 2) * 48, reihe * 52, 90, 45);
        }
      }
    }
  });
  for (const x of [330, 1010]) {
    const licht = stift.createLinearGradient(0, 0, 0, hoehe * 0.8);
    licht.addColorStop(0, 'rgb(255 250 200 / 62%)');
    licht.addColorStop(1, 'rgb(255 250 200 / 0%)');
    stift.fillStyle = licht;
    stift.beginPath();
    stift.moveTo(x - 90, 0);
    stift.lineTo(x + 90, 0);
    stift.lineTo(x + 230, hoehe * 0.8);
    stift.lineTo(x - 230, hoehe * 0.8);
    stift.fill();
  }
}

function haengeSocken(stift: Stift): void {
  for (const [i, x] of [560, 604, 668].entries()) {
    const farbe = ['#e4505a', '#ffd043', '#5a9fe0'][i] ?? '#e4505a';
    const socke = eck(
      [x, 130],
      [x + 22, 130],
      [x + 22, 168],
      [x + 42, 172],
      [x + 40, 188],
      [x, 186],
    );
    klebe(stift, socke, farbe, 3);
  }
}

/** Rohre unter der Decke; daran trocknen Socken und hängen Lampen. */
export function haengeRohre(stift: Stift): void {
  for (const [y, dick, farbe, hell] of [
    [54, 42, '#6a8494', '#94b0bc'],
    [106, 26, '#c07850', '#e0a078'],
  ] as const) {
    const licht = y + dick * 0.28;
    // Beide Enden liegen außerhalb der Kachel, damit keine Naht entsteht
    klebe(stift, block([-60, y], KACHELBREITE + 120, dick, 3), farbe, 5);
    strich(stift, [hell, dick * 0.2], [-60, licht], [KACHELBREITE + 60, licht]);
    for (let x = 90 + y; x < KACHELBREITE; x += 340) {
      klebe(stift, block([x, y - 6], 26, dick + 12, 4), hell, 3);
    }
  }
  haengeSocken(stift);
  for (const x of [250, 1130]) {
    strich(stift, ['#4a5a58', 5], [x, 128], [x, 168]);
    punkt(stift, [x, 188], 15, '#fff0a0');
    klebe(stift, kuppel(x, 186, 27, 22), '#4a5a58', 3);
  }
}

/** Bogen eines Seitentunnels mit fließendem Wasser. */
export function maleTunnelbogen(stift: Stift): void {
  klebe(stift, block([-104, -214], 208, 214, 100), '#a4b49c', 5);
  klebe(stift, block([-80, -188], 160, 188, 78), '#5c7872', 3);
  klebe(stift, block([-80, -44], 160, 44, 2), '#6cc4b8', 0);
  strich(stift, ['#c8f4ea', 4], [-60, -34], [-20, -30], [20, -36], [60, -30]);
  for (let i = 0; i < 7; i += 1) {
    const winkel = Math.PI * (1.05 + i * 0.15);
    const [quer, hoch] = [Math.cos(winkel), Math.sin(winkel)];
    const innen = [quer * 81, -110 + hoch * 79] as const;
    strich(stift, ['#7c8c78', 4], innen, [quer * 102, -110 + hoch * 102]);
  }
}

/** Rohrgeflecht mit Leck, darunter ein Regenschirm. */
export function maleRohrwerk(stift: Stift): void {
  const lauf = [
    [-110, 0],
    [-110, -150],
    [-20, -150],
    [-20, -226],
    [90, -226],
    [90, 0],
  ] as const;
  strich(stift, ['#8a5238', 42], ...lauf);
  strich(stift, ['#d0845a', 34], ...lauf);
  strich(stift, ['#f0b890', 6], [-119, 0], [-119, -146]);
  strich(stift, ['#f0b890', 6], [81, 0], [81, -210]);
  for (const [x, y] of [
    [-110, -60],
    [90, -120],
    [90, -40],
  ] as const) {
    klebe(stift, block([x - 25, y], 50, 18, 4), '#a86040', 3);
  }
  for (const y of [-126, -112, -100]) {
    klebe(stift, oval([-44 + (y % 5), y], 5, 7), '#8ce0f0', 0);
  }
  strich(stift, ['#5a4a58', 5], [-44, 0], [-44, -58]);
  klebe(stift, kuppel(-44, -52, 46, 36), '#e4505a', 4);
  klebe(stift, kuppel(-44, -52, 18, 36), '#ffd043', 0);
}

/** Alte, feuchte Ziegel, oben wächst Moos über die Kante. */
export function mauereKanal(stift: Stift, { x, y, breite, hoehe }: Rahmen): void {
  const farben = ['#a8785c', '#94664e', '#b88a6c', '#7c9070'];
  for (let reihe = 0; reihe * 34 < hoehe; reihe += 1) {
    for (let stein = -1; stein * 66 < breite; stein += 1) {
      stift.fillStyle = farben[(stein * 3 + reihe * 5 + 3) % 4] ?? '#a8785c';
      stift.fillRect(x + stein * 66 + (reihe % 2) * 33 + 2, y + reihe * 34 + 2, 61, 29);
    }
  }
  for (let weit = 8; weit < breite; weit += 22) {
    punkt(stift, [x + weit, y + 2], 13 + (weit % 3) * 3, '#8cc860');
  }
}
