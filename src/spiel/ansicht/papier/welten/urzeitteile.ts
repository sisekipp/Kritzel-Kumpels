import { block, eck, klebe, oval, punkt, strich } from '../formen.ts';
import type { Stift } from '../zeichenblatt.ts';

/** Vulkan aus Pappmaché mit Lava, die in Tropfen herunterläuft. */
export function stelleVulkan(stift: Stift, x: number, unten: number, mass: number): void {
  stift.save();
  stift.translate(x, unten);
  stift.scale(mass, mass);
  klebe(stift, eck([-210, 0], [-62, -250], [62, -250], [210, 0]), '#8a5a58', 8);
  klebe(stift, eck([-90, 0], [-20, -240], [62, -250], [210, 0]), '#754a4c', 0);
  klebe(stift, oval([0, -250], 64, 17), '#ffb03a', 3);
  for (const [weit, lang, breite] of [
    [-34, 96, 24],
    [4, 150, 28],
    [40, 78, 20],
  ] as const) {
    klebe(stift, block([weit - breite / 2, -254], breite, lang, breite / 2), '#f2602c', 3);
    klebe(stift, block([weit - breite / 5, -250], breite / 2.6, lang - 26, 5), '#ffd043', 0);
  }
  stift.restore();
}

/** Schachtelhalm-Palme aus der Urzeit. */
export function stelleUrpalme(stift: Stift, x: number, y: number, hoehe: number): void {
  const [breite, oben] = [hoehe * 0.11, y - hoehe * 0.74];
  for (let i = 0; i < 8; i += 1) {
    const unten = y - i * hoehe * 0.093;
    const halb = breite * (0.75 - i * 0.04);
    const ring = eck(
      [x - halb, unten],
      [x + halb, unten],
      [x + halb * 1.25, unten - hoehe * 0.1],
      [x - halb * 1.25, unten - hoehe * 0.1],
    );
    klebe(stift, ring, i % 2 === 0 ? '#a8744c' : '#c08a5a', 3);
  }
  for (const [winkel, farbe] of [
    [0.7, '#4f7a3a'],
    [2.45, '#4f7a3a'],
    [0.1, '#6a9a44'],
    [3.05, '#6a9a44'],
    [-0.6, '#8fbd54'],
    [-2.55, '#8fbd54'],
    [-1.55, '#a8d064'],
  ] as const) {
    const laenge = hoehe * 0.19;
    const ort = [x + Math.cos(winkel) * laenge, oben + Math.sin(winkel) * laenge] as const;
    klebe(stift, oval(ort, laenge, hoehe * 0.05, winkel), farbe, 3);
  }
}

/** Langhals im Mittelgrund, der Blätter frisst. */
export function stelleLanghals(stift: Stift, x: number, y: number, farbe: string): void {
  for (const weit of [-52, -26, 26, 52]) {
    klebe(stift, block([x + weit - 11, y - 72], 22, 76, 9), farbe, 3);
  }
  klebe(stift, eck([x - 60, y - 118], [x - 176, y - 58], [x - 60, y - 74]), farbe, 3);
  klebe(
    stift,
    eck([x + 40, y - 130], [x + 92, y - 262], [x + 122, y - 256], [x + 84, y - 90]),
    farbe,
    3,
  );
  klebe(stift, oval([x, y - 100], 88, 48), farbe, 4);
  klebe(stift, oval([x + 118, y - 266], 34, 20), farbe, 3);
  punkt(stift, [x + 124, y - 272], 5, '#3a2f45');
  [-36, 0, 34].forEach((weit) => punkt(stift, [x + weit, y - 116], 10, 'rgb(255 255 255 / 25%)'));
}

export function legeKnochen(
  stift: Stift,
  [x, y]: readonly [number, number],
  laenge: number,
  winkel: number,
): void {
  stift.save();
  stift.translate(x, y);
  stift.rotate(winkel);
  klebe(stift, block([-laenge / 2, -9], laenge, 18, 7), '#fff6e0', 3);
  for (const seite of [-1, 1]) {
    klebe(stift, oval([(seite * laenge) / 2, -10], 14, 13), '#fff6e0', 3);
    klebe(stift, oval([(seite * laenge) / 2, 10], 14, 13), '#fff6e0', 3);
  }
  stift.restore();
}

/** Nest mit großen gesprenkelten Eiern; eines bekommt schon Risse. */
export function stelleEier(stift: Stift): void {
  for (const [x, farbe, fleck] of [
    [70, '#f3e2b8', '#c98a5a'],
    [168, '#cfe6d8', '#6aa88a'],
    [120, '#fbead0', '#e08a6a'],
  ] as const) {
    klebe(stift, oval([x, 92], 42, 56), farbe, 5);
    [
      [-14, 70],
      [12, 92],
      [-8, 114],
    ].forEach(([weit = 0, y = 0]) => punkt(stift, [x + weit, y], 8, fleck));
  }
  strich(stift, ['#7a5a40', 4], [104, 52], [116, 64], [108, 74], [126, 84]);
  for (let i = 0; i < 9; i += 1) {
    strich(stift, [i % 2 === 0 ? '#b08a4c' : '#d0aa64', 9], [10 + i * 24, 146], [44 + i * 20, 126]);
  }
}

export function maleFelsen(
  stift: Stift,
  groesse: { breite: number; hoehe: number },
  nummer: number,
): void {
  const [mitte, unten] = [groesse.breite / 2, groesse.hoehe + 4];
  const farbe = nummer === 0 ? '#8a6a5a' : '#a07a5c';
  klebe(
    stift,
    eck(
      [mitte - 96, unten],
      [mitte - 62, unten - 66],
      [mitte - 8, unten - 82],
      [mitte + 34, unten],
    ),
    farbe,
    6,
  );
  klebe(
    stift,
    eck(
      [mitte + 4, unten],
      [mitte + 30, unten - 48],
      [mitte + 74, unten - 40],
      [mitte + 98, unten],
    ),
    farbe,
    5,
  );
  [-60, -44, -28].forEach((weit, i) =>
    strich(
      stift,
      ['#8fbd54', 9],
      [mitte + weit, unten - 60],
      [mitte + weit * 1.3, unten - 116 + i * 9],
    ),
  );
}
