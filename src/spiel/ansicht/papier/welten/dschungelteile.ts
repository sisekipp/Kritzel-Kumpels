import { erzeugeZufall, zwischen } from '../../../kern/zufall.ts';
import { stelleRolle } from '../bastelteile.ts';
import { block, eck, klebe, kuppel, laechle, oval, punkt, strich } from '../formen.ts';
import type { Stift } from '../zeichenblatt.ts';

/** Gefingertes Riesenblatt; es wächst von (x, y) in Richtung `winkel`. */
function klebeWedel(
  stift: Stift,
  [x, y]: readonly [number, number],
  [winkel, laenge]: readonly [number, number],
  farbe: string,
): void {
  stift.save();
  stift.translate(x, y);
  stift.rotate(winkel);
  const oben = [0.2, 0.4, 0.6, 0.8].flatMap((weit) => [
    [laenge * weit, -laenge * 0.2 * Math.sin(weit * Math.PI + 0.3)] as const,
    [laenge * (weit + 0.05), -laenge * 0.06] as const,
  ]);
  const unten = oben.map((_, i) => {
    const [weit, hoch] = oben[oben.length - 1 - i] ?? [0, 0];
    return [weit, -hoch] as const;
  });
  klebe(stift, eck([0, 0], ...oben, [laenge, 0], ...unten), farbe, 3);
  strich(stift, ['rgb(20 70 40 / 45%)', 3], [0, 0], [laenge * 0.92, 0]);
  stift.restore();
}

export function stelleUrwaldbaum(stift: Stift, x: number, y: number, hoehe: number): void {
  const breite = hoehe * 0.13;
  const oben = y - hoehe * 0.72;
  klebe(stift, eck([x - breite * 1.4, y], [x, y - hoehe * 0.2], [x + breite * 1.4, y]), '#8a6a48');
  stelleRolle(stift, { x: x - breite / 2, y: oben, breite, hoehe: hoehe * 0.7 }, '#a8845c');
  for (const [winkel, farbe] of [
    [0.35, '#1f7a48'],
    [2.8, '#1f7a48'],
    [-0.15, '#2f9a56'],
    [3.3, '#2f9a56'],
    [-0.75, '#57b95d'],
    [-2.4, '#57b95d'],
    [-1.55, '#7fd06a'],
  ] as const) {
    klebeWedel(stift, [x, oben + 6], [winkel, hoehe * 0.36], farbe);
  }
}

/** Lianen, die von oben ins Bild hängen, mit kleinen Blüten. */
export function haengeRanken(stift: Stift): void {
  const zufall = erzeugeZufall(90);
  for (let i = 0; i < 17; i += 1) {
    const [x, tief] = [20 + i * 80, zwischen(zufall, 90, 290)];
    strich(stift, ['#2c7a4a', 8], [x, -10], [x + 9, tief * 0.4], [x - 6, tief * 0.75], [x, tief]);
    for (let y = 26; y < tief; y += 34) {
      const seite = (y / 34) % 2 < 1 ? -1 : 1;
      klebe(stift, oval([x + seite * 13, y], 15, 8, seite * 0.5), '#3f9a56', 1);
    }
    if (i % 3 === 0) {
      klebe(stift, oval([x, tief], 13, 13), '#f28bc0');
      punkt(stift, [x, tief], 5, '#ffe27a');
    }
  }
}

/** Überwucherter Tempel aus Stufen. */
export function stelleTempel(stift: Stift, x: number, y: number): void {
  for (let stufe = 0; stufe < 4; stufe += 1) {
    const breite = 260 - stufe * 58;
    klebe(stift, block([x - breite / 2, y - 52 - stufe * 46], breite, 50, 4), '#b9ae93', 4);
    strich(
      stift,
      ['#8f8468', 3],
      [x - breite / 2 + 14, y - 30 - stufe * 46],
      [x + breite / 2 - 14, y - 30 - stufe * 46],
    );
  }
  klebe(stift, kuppel(x, y - 188, 20, 30), '#4a3d44', 0);
  klebe(stift, oval([x - 86, y - 98], 34, 12), '#57b95d');
  klebe(stift, oval([x + 60, y - 144], 30, 11), '#57b95d');
}

/** Alter Steinkopf, halb im Farn. */
export function stelleGoetze(stift: Stift): void {
  klebe(stift, block([26, 24], 148, 176, 26), '#a99e88', 6);
  klebe(stift, block([16, 14], 168, 34, 8), '#c2b79c', 4);
  for (const x of [66, 132]) {
    klebe(stift, oval([x, 84], 19, 15), '#57503f', 0);
    punkt(stift, [x, 84], 7, '#ffd043');
  }
  klebe(stift, eck([100, 88], [84, 130], [116, 130]), '#8f8468');
  klebe(stift, block([62, 146], 76, 24, 8), '#57503f', 0);
  [72, 92, 112].forEach((x) => klebe(stift, block([x, 147], 14, 11, 2), '#f3ead2', 0));
  klebe(stift, oval([44, 18], 34, 11), '#57b95d');
}

export function stelleBlume(stift: Stift): void {
  strich(stift, ['#2f8a4a', 13], [105, 250], [98, 170], [105, 96]);
  klebeWedel(stift, [102, 214], [-0.4, 84], '#57b95d');
  klebeWedel(stift, [100, 226], [-2.7, 84], '#3f9a56');
  for (let i = 0; i < 7; i += 1) {
    const winkel = (i / 7) * 2 * Math.PI;
    const ort = [105 + Math.cos(winkel) * 48, 82 + Math.sin(winkel) * 48] as const;
    klebe(stift, oval(ort, 34, 20, winkel), i % 2 === 0 ? '#ef6f9b' : '#f59bc0', 3);
  }
  klebe(stift, oval([105, 82], 30, 30), '#ffd043', 3);
  punkt(stift, [96, 76], 4, '#3a2f45');
  punkt(stift, [116, 76], 4, '#3a2f45');
  laechle(stift, 106, 84, 9);
}

export function maleFarn(
  stift: Stift,
  groesse: { breite: number; hoehe: number },
  nummer: number,
): void {
  const [mitte, unten] = [groesse.breite / 2, groesse.hoehe + 6];
  const farben = nummer === 0 ? ['#1f7a48', '#2f9a56'] : ['#2b6e5a', '#3f9a74'];
  [-2.75, -2.25, -1.75, -1.35, -0.9, -0.4].forEach((winkel, i) =>
    klebeWedel(stift, [mitte, unten], [winkel, 118 - (i % 2) * 18], farben[i % 2] ?? '#1f7a48'),
  );
}

export function maleFarnbusch(stift: Stift, x: number, y: number, mass: number): void {
  [-2.8, -2.2, -1.6, -1, -0.4].forEach((winkel, i) =>
    klebeWedel(stift, [x, y], [winkel, 96 * mass], i % 2 === 0 ? '#2f8a50' : '#3f9f5c'),
  );
}
