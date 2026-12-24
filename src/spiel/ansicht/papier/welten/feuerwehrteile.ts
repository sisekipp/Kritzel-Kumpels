import { auge, block, eck, klebe, kuppel, laechle, oval, punkt, strich } from '../formen.ts';
import type { Stift } from '../zeichenblatt.ts';
import type { Kleinteil } from './nahes.ts';

const ROT = '#dc3c40';
const TINTE = '#3a2f45';

/** Spritzenhaus mit Schlauchturm; aus dem Tor schaut das Löschauto. */
export function maleSpritzenhaus(stift: Stift): void {
  klebe(stift, block([62, -300], 74, 300, 3), '#c8604c', 5);
  klebe(stift, eck([54, -298], [99, -344], [144, -298]), '#5a4a68', 4);
  klebe(stift, oval([99, -262], 22, 22), '#fff6e4', 3);
  strich(stift, [TINTE, 4], [99, -262], [99, -276]);
  strich(stift, [TINTE, 4], [99, -262], [109, -256]);
  for (const [i, x] of [82, 99, 116].entries()) {
    strich(stift, ['#f4dca0', 7], [x, -226], [x, -120 - i * 14]);
  }
  klebe(stift, block([-140, -178], 210, 178, 3), '#d8705a', 6);
  klebe(stift, block([-150, -192], 230, 20, 4), '#fff0dc', 4);
  for (let i = 0; i < 26; i += 1) {
    stift.fillStyle = 'rgb(130 40 40 / 26%)';
    stift.fillRect(-134 + ((i * 53) % 184), -164 + ((i * 37) % 150), 20, 8);
  }
  klebe(stift, block([-122, -122], 158, 122, 4), '#4a3c54', 3);
  maleLoeschauto(stift);
  klebe(stift, block([-126, -132], 166, 20, 4), '#8898b0', 3);
  klebe(stift, block([-84, -170], 82, 30, 5), '#fff6e4', 3);
  schreibe(stift, '112', [-43, -154], 26);
}

function schreibe(stift: Stift, text: string, [x, y]: readonly [number, number], hoch: number) {
  stift.font = `800 ${hoch}px ui-rounded, system-ui, sans-serif`;
  stift.textAlign = 'center';
  stift.textBaseline = 'middle';
  stift.fillStyle = ROT;
  stift.fillText(text, x, y);
}

/** Von vorne: Scheinwerfer als Augen, Stoßstange als Mund. */
function maleLoeschauto(stift: Stift): void {
  klebe(stift, block([-96, -98], 106, 84, 12), ROT, 5);
  klebe(stift, block([-86, -90], 86, 34, 7), '#bfe6f7', 2);
  klebe(stift, kuppel(-43, -97, 15, 13), '#4aa0f0', 2);
  auge(stift, -74, -40, 9);
  auge(stift, -12, -40, 9);
  klebe(stift, block([-90, -26], 94, 12, 5), '#dce4ee', 2);
  for (const x of [-86, -14]) {
    klebe(stift, block([x, -14], 18, 14, 4), '#3a3848', 1);
  }
}

/** Freundlicher Hydrant mit angeschlossenem Schlauch. */
export function maleHydrant(stift: Stift): void {
  stift.strokeStyle = '#f0d088';
  stift.lineWidth = 13;
  stift.beginPath();
  stift.moveTo(34, -62);
  stift.bezierCurveTo(96, -70, 34, -6, 104, -12);
  stift.stroke();
  klebe(stift, block([96, -22], 18, 20, 4), '#e8b83c', 2);
  klebe(stift, block([-38, -16], 76, 16, 5), '#a82c34', 4);
  klebe(stift, block([-28, -116], 56, 104, 8), ROT, 5);
  klebe(stift, block([-36, -122], 72, 14, 6), '#ffd043', 3);
  klebe(stift, kuppel(0, -120, 29, 27), ROT, 4);
  punkt(stift, [0, -148], 8, '#ffd043');
  for (const seite of [-1, 1]) {
    klebe(stift, block([seite * 34 - 9, -76], 18, 28, 4), '#ffd043', 3);
  }
  auge(stift, -10, -92, 8);
  auge(stift, 12, -92, 8);
  laechle(stift, 1, -76, 11);
}

export function maleKatze(stift: Stift): void {
  strich(stift, ['#f0a04a', 9], [-26, -8], [-46, -16], [-44, -44]);
  klebe(stift, oval([0, -22], 27, 22), '#f0a04a', 3);
  klebe(stift, eck([-2, -62], [0, -84], [14, -68]), '#f0a04a', 2);
  klebe(stift, eck([18, -68], [32, -84], [34, -60]), '#f0a04a', 2);
  klebe(stift, oval([16, -52], 23, 20), '#f0a04a', 3);
  for (const x of [-12, 0, 12]) {
    strich(stift, ['#c87428', 4], [x, -40], [x - 2, -28]);
  }
  auge(stift, 9, -55, 6);
  auge(stift, 26, -55, 6);
  klebe(stift, eck([14, -48], [21, -48], [17, -43]), '#f07a90', 0);
}

/** Drehleiter; ganz oben wartet die Katze, die gar nicht herunter will. */
export function maleLeiter(stift: Stift): void {
  klebe(stift, block([-68, -44], 122, 36, 7), ROT, 5);
  for (const x of [-42, 28]) {
    klebe(stift, oval([x, -13], 17, 17), '#3a3848', 3);
    punkt(stift, [x, -13], 7, '#c8d0dc');
  }
  klebe(stift, oval([-6, -48], 19, 13), '#8898b0', 3);
  stift.save();
  stift.translate(-6, -48);
  stift.rotate(0.22);
  for (const x of [-15, 15]) {
    strich(stift, ['#e8edf4', 9], [x, 0], [x, -206]);
  }
  for (let y = -18; y > -204; y -= 24) {
    strich(stift, ['#b8c4d4', 7], [-15, y], [15, y]);
  }
  stift.restore();
  klebe(stift, block([10, -262], 68, 14, 4), '#ffd043', 3);
  stift.save();
  stift.translate(38, -262);
  stift.scale(0.72, 0.72);
  maleKatze(stift);
  stift.restore();
}

export const feuerwehrrand: Kleinteil = (stift, x, y, nummer) => {
  if (nummer % 3 === 0) {
    // Zusammengerollter Schlauch
    for (const [radius, farbe] of [
      [38, '#e8c070'],
      [27, '#c89a48'],
      [16, '#f0d088'],
    ] as const) {
      klebe(stift, oval([x, y - 36], radius, radius), farbe, 2);
    }
    punkt(stift, [x, y - 36], 6, '#7a5a34');
    strich(stift, ['#e8c070', 11], [x + 30, y - 12], [x + 62, y - 4]);
    return;
  }
  if (nummer % 3 === 1) {
    klebe(stift, eck([x - 30, y - 50], [x + 30, y - 50], [x + 22, y + 4], [x - 22, y + 4]), ROT, 4);
    klebe(stift, oval([x, y - 50], 30, 8), '#9ad8f0', 2);
    stift.strokeStyle = '#8898b0';
    stift.lineWidth = 5;
    stift.beginPath();
    stift.arc(x, y - 52, 29, Math.PI, 2 * Math.PI);
    stift.stroke();
    return;
  }
  klebe(stift, kuppel(x, y - 14, 36, 48), ROT, 4);
  klebe(stift, block([x - 50, y - 20], 100, 12, 6), '#b82c34', 3);
  klebe(
    stift,
    eck([x - 14, y - 48], [x + 14, y - 48], [x + 10, y - 22], [x, y - 16], [x - 10, y - 22]),
    '#ffd043',
    2,
  );
};

function stelleKegel(stift: Stift, mitte: number, hoehe: number): void {
  klebe(stift, eck([mitte - 26, hoehe], [mitte, hoehe * 0.35], [mitte + 26, hoehe]), '#f58232', 4);
  klebe(
    stift,
    eck(
      [mitte - 14, hoehe * 0.72],
      [mitte - 7, hoehe * 0.54],
      [mitte + 7, hoehe * 0.54],
      [mitte + 14, hoehe * 0.72],
    ),
    '#fffaf0',
    0,
  );
}

export function maleFeuerwehrbueschel(
  stift: Stift,
  { breite, hoehe }: { breite: number; hoehe: number },
  nummer: number,
): void {
  const mitte = breite / 2;
  if (nummer === 0) {
    stelleKegel(stift, mitte, hoehe);
    return;
  }
  for (const [weit, hoch] of [
    [-24, 0.42],
    [0, 0.6],
    [24, 0.46],
  ] as const) {
    klebe(
      stift,
      oval([mitte + weit, hoehe * (1 - hoch * 0.6)], 24, hoehe * hoch * 0.6),
      '#6cb85a',
      3,
    );
  }
  punkt(stift, [mitte, hoehe * 0.62], 6, '#ff8fa0');
  punkt(stift, [mitte - 22, hoehe * 0.8], 5, '#ff8fa0');
}
