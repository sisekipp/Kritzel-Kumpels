import { Kartenfehler } from '../tiled.ts';
import type { Tiledobjekt } from '../tiled.ts';
import type { Hoehenlinie, Kasten, Punkt } from '../welt.ts';

export function zahl({ id, werte }: Tiledobjekt, name: string): number {
  const wert = werte.get(name);
  if (typeof wert !== 'number' || !Number.isFinite(wert)) {
    throw new Kartenfehler(`Objekt ${id}: Der Wert „${name}“ ist keine Zahl`);
  }
  return wert;
}

/** Findet eine erlaubte Bezeichnung oder erklärt, welche es gibt. */
export function waehle<Wort extends string>(
  worte: readonly Wort[],
  wort: unknown,
  was: string,
): Wort {
  const gefunden = worte.find((erlaubt) => erlaubt === wort);
  if (gefunden === undefined) {
    throw new Kartenfehler(`${was}: „${String(wort)}“ gibt es nicht, nur ${worte.join(', ')}`);
  }
  return gefunden;
}

/** Rechnet Tiled-Maße in Höhen über dem Boden um. */
export class Umrechner {
  readonly #boden: number;

  constructor(boden: number) {
    this.#boden = boden;
  }

  readonly punkt = ({ x, y }: Tiledobjekt): Punkt => ({ x, y: this.#boden - y });

  readonly kasten = ({ x, y, breite, hoehe }: Tiledobjekt): Kasten => ({
    links: x,
    rechts: x + breite,
    unten: this.#boden - y - hoehe,
    oben: this.#boden - y,
  });

  /** Eckpunkte einer in Tiled gezogenen Linie. */
  readonly linie = ({ x, y, linie }: Tiledobjekt): Punkt[] =>
    linie.map((ecke) => ({ x: x + ecke.x, y: this.#boden - y - ecke.y }));

  readonly oberkante = (objekt: Tiledobjekt): Hoehenlinie => {
    const { links, rechts, oben } = this.kasten(objekt);
    return [
      { x: links, y: oben },
      { x: rechts, y: oben },
    ];
  };

  readonly mitKennung = (objekt: Tiledobjekt) => ({
    id: String(objekt.id),
    ...this.punkt(objekt),
  });

  /** Ort, Umkehrpunkt und Dauer; der Weg nach oben zählt wie im Spiel positiv. */
  readonly fahrt = (objekt: Tiledobjekt) => ({
    id: String(objekt.id),
    ort: this.punkt(objekt),
    weg: { x: zahl(objekt, 'wegX'), y: zahl(objekt, 'wegY') },
    dauer: zahl(objekt, 'dauer'),
  });
}
