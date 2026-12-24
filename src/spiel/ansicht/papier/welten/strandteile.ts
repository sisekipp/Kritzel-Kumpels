import { erzeugeZufall } from '../../../kern/zufall.ts';
import { stelleRolle } from '../bastelteile.ts';
import { block, eck, klebe, kuppel, oval, punkt, strich } from '../formen.ts';
import type { Stift } from '../zeichenblatt.ts';

/** Der Fuß steht bei (x, y), wie bei allen Kulissenteilen dieser Welt. */
export function stellePalme(stift: Stift, x: number, y: number, hoehe: number): void {
  const breite = hoehe * 0.09;
  stelleRolle(stift, { x: x - breite / 2, y: y - hoehe * 0.78, breite, hoehe: hoehe * 0.76 });
  const oben = y - hoehe * 0.78;
  for (const [winkel, farbe] of [
    [0.55, '#2f9a56'],
    [2.6, '#2f9a56'],
    [0.05, '#45b364'],
    [3.1, '#45b364'],
    [-0.5, '#6cc96f'],
    [-2.65, '#6cc96f'],
    [-1.35, '#6cc96f'],
  ] as const) {
    const laenge = hoehe * 0.21;
    const mitte = [x + Math.cos(winkel) * laenge, oben + Math.sin(winkel) * laenge] as const;
    klebe(stift, oval([mitte[0], mitte[1]], laenge, hoehe * 0.055, winkel), farbe);
  }
  punkt(stift, [x - hoehe * 0.03, oben + 6], hoehe * 0.035, '#8a5a34');
  punkt(stift, [x + hoehe * 0.04, oben + 8], hoehe * 0.035, '#8a5a34');
}

export function stelleSchirm(stift: Stift, x: number, y: number, breite: number): void {
  const oben = y - breite * 0.86;
  strich(stift, ['#fffaf0', 9], [x, y - 4], [x, oben]);
  const halb = breite / 2;
  klebe(stift, kuppel(x, oben + halb * 0.6, halb, halb * 0.72), '#e4505a', 3);
  for (const [von, bis] of [
    [-0.6, -0.2],
    [0.2, 0.6],
  ] as const) {
    const [links, rechts] = [x + von * halb, x + bis * halb];
    const streifen = eck([x, oben - 4], [rechts, oben + halb * 0.59], [links, oben + halb * 0.59]);
    klebe(stift, streifen, '#fffaf0', 0);
  }
}

export function setzeBoot(stift: Stift, x: number, y: number): void {
  strich(stift, ['#a87d52', 6], [x, y], [x, y - 88]);
  klebe(stift, eck([x + 5, y - 86], [x + 52, y - 18], [x + 5, y - 18]), '#fffaf0');
  klebe(stift, eck([x - 5, y - 70], [x - 36, y - 18], [x - 5, y - 18]), '#ffd043');
  klebe(
    stift,
    eck([x - 52, y - 10], [x + 60, y - 10], [x + 38, y + 18], [x - 34, y + 18]),
    '#e4505a',
  );
}

export function stelleBurg(stift: Stift): void {
  for (const [x, breite, hoehe] of [
    [30, 54, 112],
    [174, 54, 112],
    [92, 74, 152],
  ] as const) {
    klebe(stift, block([x, 182 - hoehe], breite, hoehe - 4, 4), '#eac77f', 4);
    for (let zinne = 0; zinne < 3; zinne += 1) {
      const links = x + (zinne * breite) / 3 + 2;
      klebe(stift, block([links, 170 - hoehe], breite / 3 - 5, 16, 1), '#eac77f');
    }
  }
  klebe(stift, kuppel(129, 178, 19, 38), '#8a6238', 0);
  strich(stift, ['#a87d52', 5], [129, 22], [129, 2]);
  klebe(stift, eck([131, 2], [164, 10], [131, 19]), '#3d94d6');
}

export function stelleKoralle(stift: Stift): void {
  const zufall = erzeugeZufall(5);
  for (const [x, farbe] of [
    [58, '#ef6f7b'],
    [118, '#f59b32'],
    [88, '#e77fa8'],
  ] as const) {
    for (const seite of [-1, 0, 1]) {
      const spitze = [x + seite * 32, 26 + zufall() * 44] as const;
      strich(stift, ['rgb(60 30 60 / 35%)', 18], [x + 3, 164], [x + seite * 22 + 3, 104], spitze);
      strich(stift, [farbe, 15], [x, 162], [x + seite * 22, 102], spitze);
      punkt(stift, spitze, 11, farbe);
    }
  }
}

/** Seesterne, Muscheln und Strandhafer dicht vor der Kamera. */
export function maleStrandgut(
  stift: Stift,
  groesse: { breite: number; hoehe: number },
  nummer: number,
) {
  const { breite, hoehe } = groesse;
  for (let i = 0; i < 8; i += 1) {
    const x = breite / 2 - 90 + i * 24;
    const spitze = [x + (i - 4) * 9, hoehe - 70 - ((i * 37) % 50)] as const;
    strich(stift, [i % 2 === 0 ? '#9db85a' : '#c3cf73', 11], [x, hoehe + 6], spitze);
  }
  const [x, y] = [breite / 2 + 40, hoehe - 34];
  if (nummer === 0) {
    klebe(stift, kuppel(x, y + 20, 44, 46), '#f7b9c8');
    [-24, 0, 24].forEach((weit) => strich(stift, ['#e4808f', 4], [x, y + 18], [x + weit, y - 14]));
  } else {
    const arme = Array.from({ length: 10 }, (_, i) => {
      const [winkel, weite] = [(i / 10) * 2 * Math.PI, i % 2 === 0 ? 48 : 21];
      return [x + Math.sin(winkel) * weite, y - Math.cos(winkel) * weite] as const;
    });
    klebe(stift, eck(...arme), '#f59b32');
  }
}
