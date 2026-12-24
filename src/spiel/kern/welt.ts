/** Orte im Level. `y` zählt vom Boden nach oben, damit Höhe und Sprung dieselbe Richtung haben. */
export interface Punkt {
  readonly x: number;
  readonly y: number;
}

export interface Kasten {
  readonly links: number;
  readonly rechts: number;
  readonly unten: number;
  readonly oben: number;
}

/** Oberfläche von Hügeln und Brettern: Von oben trägt sie, von unten springt man hindurch. */
export type Hoehenlinie = readonly Punkt[];

export interface Welt {
  readonly breite: number;
  /** Höher kommt keine Figur, sonst flöge sie aus dem Bild. */
  readonly decke: number;
  readonly kaesten: readonly Kasten[];
  readonly linien: readonly Hoehenlinie[];
}

export interface Masse {
  readonly breite: number;
  readonly hoehe: number;
}

/** So hoch steigt eine laufende Figur ohne Sprung, das reicht für jeden Hügel. */
export const STUFE = 12;

export function umriss({ x, y }: Punkt, { breite, hoehe }: Masse): Kasten {
  return { links: x - breite / 2, rechts: x + breite / 2, unten: y, oben: y + hoehe };
}

export function umkreis({ x, y }: Punkt, radius: number): Kasten {
  return { links: x - radius, rechts: x + radius, unten: y - radius, oben: y + radius };
}

export function ueberschneiden(a: Kasten, b: Kasten): boolean {
  return a.links < b.rechts && a.rechts > b.links && a.unten < b.oben && a.oben > b.unten;
}

/** Ist an dieser Stelle Platz? */
export function istFrei(welt: Welt, flaeche: Kasten): boolean {
  return (
    flaeche.links >= 0 &&
    flaeche.rechts <= welt.breite &&
    flaeche.oben <= welt.decke &&
    !welt.kaesten.some((kasten) => ueberschneiden(kasten, flaeche))
  );
}

/** Höhe einer Linie an der Stelle x; jenseits der Enden zählt das nähere Ende. */
export function linienhoehe(linie: Hoehenlinie, x: number): number {
  let vorher = linie[0];
  for (const punkt of linie) {
    if (vorher !== undefined && punkt.x > x) {
      const anteil = Math.max(0, x - vorher.x) / Math.max(1, punkt.x - vorher.x);
      return vorher.y + (punkt.y - vorher.y) * anteil;
    }
    vorher = punkt;
  }
  return vorher?.y ?? 0;
}

function beruehrtLinie(linie: Hoehenlinie, { links, rechts }: Kasten): boolean {
  return rechts > (linie[0]?.x ?? Infinity) && links < (linie.at(-1)?.x ?? -Infinity);
}

/** Höchste Fläche, auf der die Figur von `flaeche.unten` aus stehen kann. */
export function standhoehe(welt: Welt, flaeche: Kasten): number {
  const erreichbar = flaeche.unten + STUFE;
  const mitte = (flaeche.links + flaeche.rechts) / 2;
  const hoehen = [
    ...welt.kaesten
      .filter(({ links, rechts }) => links < flaeche.rechts && rechts > flaeche.links)
      .map(({ oben }) => oben),
    ...welt.linien
      .filter((linie) => beruehrtLinie(linie, flaeche))
      .map((linie) => linienhoehe(linie, mitte)),
  ];
  return Math.max(-Infinity, ...hoehen.filter((hoehe) => hoehe <= erreichbar));
}

/** Verschiebt zur Seite, höchstens bis an das nächste Hindernis. */
export function schiebe(welt: Welt, flaeche: Kasten, weg: number): number {
  const imWeg = welt.kaesten.filter(
    ({ unten, oben }) => unten < flaeche.oben && oben > flaeche.unten,
  );
  if (weg > 0) {
    const wand = imWeg.filter(({ links }) => links >= flaeche.rechts).map(({ links }) => links);
    return Math.min(weg, Math.min(welt.breite, ...wand) - flaeche.rechts);
  }
  const wand = imWeg.filter(({ rechts }) => rechts <= flaeche.links).map(({ rechts }) => rechts);
  return Math.max(weg, Math.max(0, ...wand) - flaeche.links);
}

/** Wie weit es nach oben geht, bis der Kopf anstößt. */
export function luftDarueber(welt: Welt, flaeche: Kasten): number {
  const decken = welt.kaesten
    .filter(
      ({ links, rechts, unten }) =>
        links < flaeche.rechts && rechts > flaeche.links && unten >= flaeche.oben,
    )
    .map(({ unten }) => unten);
  return Math.min(welt.decke, ...decken) - flaeche.oben;
}
