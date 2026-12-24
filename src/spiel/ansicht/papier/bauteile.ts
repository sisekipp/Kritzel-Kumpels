import { block, eck, klebe, kuppel, laechle, oval, punkt, strich } from './formen.ts';
import { stern } from './fundsachen.ts';
import { rechteck } from './papier.ts';
import { RAND } from './pappteile.ts';
import type { Groesse } from './pappteile.ts';
import type { Stift } from './zeichenblatt.ts';

const sternform = (x: number, y: number, radius: number) => ({
  pfad: stern(x, y, radius),
  rahmen: { x: x - radius, y: y - radius, breite: 2 * radius, hoehe: 2 * radius },
});

export const STERNBLATT = { breite: 96, hoehe: 96 } as const;

/** Goldstern mit Gesicht; ohne Gold bleibt nur ein blasser Umriss zum Einkleben. */
export function maleGoldstern(stift: Stift, gold: boolean): void {
  klebe(stift, sternform(48, 50, 44), gold ? '#f0a828' : '#cfc6b4', 3);
  klebe(stift, sternform(48, 50, 33), gold ? '#ffd84d' : '#e6dfd0', 0);
  if (gold) {
    punkt(stift, [41, 47], 4, '#3a2f45');
    punkt(stift, [56, 47], 4, '#3a2f45');
    laechle(stift, 48, 52, 6);
  }
}

/** Regenbogenstern, der verzaubert. */
export function maleZauberstern(stift: Stift): void {
  const farben = ['#e4505a', '#f59b32', '#ffe27a', '#57b95d', '#3d94d6', '#9a62c4'];
  farben.forEach((farbe, i) =>
    klebe(stift, sternform(48, 50, 46 - i * 6.5), farbe, i === 0 ? 3 : 0),
  );
  punkt(stift, [48, 50], 6, '#fffaf0');
}

/** Rundes Sprungtuch auf Beinen oder ein großer Wasserball, der aus dem Sand schaut. */
export function maleTrampolin(stift: Stift, breite: number, art: 'tuch' | 'ball'): void {
  const mitte = RAND + breite / 2;
  if (art === 'ball') {
    klebe(stift, kuppel(mitte, RAND + 62, breite / 2, 62), '#fffaf0', 4);
    for (const [von, bis, farbe] of [
      [-0.8, -0.36, '#e4505a'],
      [-0.1, 0.34, '#3d94d6'],
      [0.6, 0.92, '#ffd043'],
    ] as const) {
      const [links, rechts] = [mitte + (von * breite) / 2, mitte + (bis * breite) / 2];
      const hoch = (x: number) => RAND + 62 - 58 * Math.sqrt(1 - ((x - mitte) / (breite / 2)) ** 2);
      const feld = eck(
        [mitte, RAND + 3],
        [rechts, hoch(rechts)],
        [rechts, RAND + 62],
        [links, RAND + 62],
        [links, hoch(links)],
      );
      klebe(stift, feld, farbe, 0);
    }
    return;
  }
  for (const x of [RAND + 12, RAND + breite - 22]) {
    klebe(stift, block([x, RAND + 14], 11, 24, 4), '#4b5a7a', 3);
  }
  klebe(stift, oval([mitte, RAND + 16], breite / 2, 16), '#3d94d6', 4);
  klebe(stift, oval([mitte, RAND + 13], breite / 2 - 13, 9), '#2b3550', 0);
  strich(
    stift,
    ['#ffd043', 4],
    [mitte - 14, RAND + 14],
    [mitte, RAND + 8],
    [mitte + 14, RAND + 14],
  );
}

/** Kanone aus einer Chipsdose auf zwei Rädern, die nach rechts oben zielt. */
export function maleKanone(stift: Stift): void {
  stift.save();
  stift.translate(92, 104);
  stift.rotate(-0.85);
  klebe(stift, block([-58, -36], 134, 72, 16), '#e4505a', 6);
  klebe(stift, block([64, -42], 20, 84, 6), '#ffd043', 4);
  strich(stift, ['#fffaf0', 9], [-20, -34], [-20, 34]);
  strich(stift, ['#fffaf0', 9], [16, -34], [16, 34]);
  stift.restore();
  for (const x of [58, 122]) {
    klebe(stift, oval([x, 142], 30, 30), '#8a5a34', 5);
    klebe(stift, oval([x, 142], 11, 11), '#ffd043', 2);
  }
}

/** Kiste mit Fragezeichen; leer ist sie nur noch braune Pappe. */
export function maleWunderkiste(stift: Stift, { breite, hoehe }: Groesse, voll: boolean): void {
  klebe(stift, block([RAND, RAND], breite, hoehe, 12), voll ? '#ffc53d' : '#c39b6b', 5);
  const innen = rechteck({ x: RAND + 9, y: RAND + 9, breite: breite - 18, hoehe: hoehe - 18 }, 8);
  stift.strokeStyle = voll ? '#fff3c4' : '#a87d52';
  stift.lineWidth = 5;
  stift.stroke(innen);
  if (voll) {
    stift.font = "800 76px ui-rounded, 'Arial Rounded MT Bold', system-ui, sans-serif";
    stift.textAlign = 'center';
    stift.textBaseline = 'middle';
    stift.fillStyle = '#b8621b';
    stift.fillText('?', RAND + breite / 2 + 3, RAND + hoehe / 2 + 8);
    stift.fillStyle = '#ffffff';
    stift.fillText('?', RAND + breite / 2, RAND + hoehe / 2 + 4);
  }
}

/** Großer Druckknopf. Die Farbe der Gruppe kommt beim Zeichnen dazu. */
export function maleSchalter(stift: Stift, gedrueckt: boolean): void {
  klebe(stift, kuppel(64, gedrueckt ? 62 : 54, 36, gedrueckt ? 14 : 38), '#ffffff', 3);
  klebe(stift, block([14, 52], 100, 22, 7), '#d9d4e0', 4);
}

/** Gittertor mit Schloss, ebenfalls weiß zum Einfärben. */
export function maleTor(stift: Stift, { breite, hoehe }: Groesse): void {
  for (let y = RAND + 20; y < RAND + hoehe - 10; y += 74) {
    klebe(stift, block([RAND, y], breite, 13, 4), '#e6e2ee', 3);
  }
  const staebe = Math.max(2, Math.round(breite / 26));
  for (let i = 0; i < staebe; i += 1) {
    const x = RAND + (i * (breite - 13)) / (staebe - 1);
    klebe(stift, block([x, RAND], 13, hoehe, 5), '#ffffff', 3);
  }
  klebe(stift, oval([RAND + breite / 2, RAND + hoehe * 0.6], 21, 21), '#ffffff', 3);
  punkt(stift, [RAND + breite / 2, RAND + hoehe * 0.6], 7, '#3a2f45');
}

/** Wegweiser mit Ausrufezeichen; der Rat erscheint beim Vorbeilaufen. */
export function maleHinweisschild(stift: Stift): void {
  klebe(stift, block([54, 66], 13, 82, 3), '#a87d52', 3);
  klebe(stift, eck([10, 12], [92, 12], [114, 44], [92, 76], [10, 76]), '#fffaf0', 4);
  strich(stift, ['#e4505a', 11], [54, 26], [54, 46]);
  punkt(stift, [54, 63], 6, '#e4505a');
}
