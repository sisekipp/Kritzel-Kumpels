/** Eigene Werte, die in Tiled unter „Custom Properties“ stehen. */
type Zusatzwerte = ReadonlyMap<string, unknown>;

/** Ein Objekt aus einer Tiled-Karte. Dort zählt `y` von oben nach unten. */
export interface Tiledobjekt {
  readonly id: number;
  readonly name: string;
  readonly x: number;
  readonly y: number;
  readonly breite: number;
  readonly hoehe: number;
  /** Eckpunkte einer Linie, bezogen auf x und y. */
  readonly linie: readonly { readonly x: number; readonly y: number }[];
  readonly werte: Zusatzwerte;
}

export interface Tiledkarte {
  readonly breite: number;
  readonly hoehe: number;
  readonly werte: Zusatzwerte;
  readonly ebenen: ReadonlyMap<string, readonly Tiledobjekt[]>;
}

/** Fehler in einer Karte, mit einem Satz, der beim Beheben hilft. */
export class Kartenfehler extends Error {
  override readonly name = 'Kartenfehler';
}

type Felder = ReadonlyMap<string, unknown>;

function felder(wert: unknown, was: string): Felder {
  if (typeof wert !== 'object' || wert === null) {
    throw new Kartenfehler(`${was} fehlt oder ist kein Objekt`);
  }
  return new Map<string, unknown>(Object.entries(wert));
}

function liste(wert: unknown): readonly unknown[] {
  return Array.isArray(wert) ? wert : [];
}

function zahl(quelle: Felder, feld: string, was: string): number {
  const wert = quelle.get(feld);
  if (typeof wert !== 'number' || !Number.isFinite(wert)) {
    throw new Kartenfehler(`${was}: „${feld}“ ist keine Zahl`);
  }
  return wert;
}

function text(quelle: Felder, feld: string): string {
  const wert = quelle.get(feld);
  return typeof wert === 'string' ? wert : '';
}

function leseWerte(quelle: Felder, was: string): Zusatzwerte {
  return new Map(
    liste(quelle.get('properties')).map((eintrag) => {
      const wert = felder(eintrag, `Ein Wert von ${was}`);
      return [text(wert, 'name'), wert.get('value')] as const;
    }),
  );
}

function leseObjekt(wert: unknown, ebene: string): Tiledobjekt {
  const objekt = felder(wert, `Objekt in „${ebene}“`);
  const id = zahl(objekt, 'id', `Objekt in „${ebene}“`);
  const was = `Objekt ${id} in „${ebene}“`;
  return {
    id,
    name: text(objekt, 'name'),
    x: zahl(objekt, 'x', was),
    y: zahl(objekt, 'y', was),
    breite: zahl(objekt, 'width', was),
    hoehe: zahl(objekt, 'height', was),
    linie: liste(objekt.get('polyline')).map((ecke) => {
      const punkt = felder(ecke, was);
      return { x: zahl(punkt, 'x', was), y: zahl(punkt, 'y', was) };
    }),
    werte: leseWerte(objekt, was),
  };
}

/** Liest die JSON-Ausgabe von Tiled (https://doc.mapeditor.org/en/stable/reference/json-map-format/). */
export function leseTiledkarte(wert: unknown): Tiledkarte {
  const karte = felder(wert, 'Die Karte');
  const ebenen = new Map<string, readonly Tiledobjekt[]>();
  for (const eintrag of liste(karte.get('layers'))) {
    const ebene = felder(eintrag, 'Eine Ebene');
    const name = text(ebene, 'name');
    if (ebene.get('type') === 'objectgroup') {
      ebenen.set(
        name,
        liste(ebene.get('objects')).map((objekt) => leseObjekt(objekt, name)),
      );
    }
  }
  return {
    breite: zahl(karte, 'width', 'Karte') * zahl(karte, 'tilewidth', 'Karte'),
    hoehe: zahl(karte, 'height', 'Karte') * zahl(karte, 'tileheight', 'Karte'),
    werte: leseWerte(karte, 'Karte'),
    ebenen,
  };
}
