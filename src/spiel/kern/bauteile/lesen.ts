import { Kartenfehler } from '../tiled.ts';
import type { Tiledkarte, Tiledobjekt } from '../tiled.ts';
import type { Hoehenlinie, Kasten, Punkt } from '../welt.ts';
import { KEINE_BAUTEILE } from './teile.ts';
import type { Bauteile, Belag, Wunderkiste, Zauberart } from './teile.ts';

const BELAEGE: readonly Belag['art'][] = ['eis', 'links', 'rechts'];
const ZAUBER: readonly Zauberart[] = ['mond', 'flitz', 'huepf'];

function zahl({ id, werte }: Tiledobjekt, name: string): number {
  const wert = werte.get(name);
  if (typeof wert !== 'number' || !Number.isFinite(wert)) {
    throw new Kartenfehler(`Objekt ${id}: Der Wert „${name}“ ist keine Zahl`);
  }
  return wert;
}

/** Findet eine erlaubte Bezeichnung oder erklärt, welche es gibt. */
function waehle<Wort extends string>(worte: readonly Wort[], wort: unknown, was: string): Wort {
  const gefunden = worte.find((erlaubt) => erlaubt === wort);
  if (gefunden === undefined) {
    throw new Kartenfehler(`${was}: „${String(wort)}“ gibt es nicht, nur ${worte.join(', ')}`);
  }
  return gefunden;
}

function leseKiste(objekt: Tiledobjekt, flaeche: Kasten): Wunderkiste {
  const stern = objekt.werte.get('stern');
  const anzahl = objekt.werte.has('stifte') ? zahl(objekt, 'stifte') : 0;
  return {
    id: String(objekt.id),
    flaeche,
    stifte: Array.from({ length: anzahl }, (_, i) => `${objekt.id}-${i + 1}`),
    ...(typeof stern === 'string' ? { stern } : {}),
  };
}

/** Rechnet Tiled-Maße in Höhen über dem Boden um. */
class Umrechner {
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

  readonly oberkante = (objekt: Tiledobjekt): Hoehenlinie => {
    const { links, rechts, oben } = this.kasten(objekt);
    return [
      { x: links, y: oben },
      { x: rechts, y: oben },
    ];
  };

  /** Ort, Umkehrpunkt und Dauer; der Weg nach oben zählt wie im Spiel positiv. */
  readonly fahrt = (objekt: Tiledobjekt) => ({
    id: String(objekt.id),
    ort: this.punkt(objekt),
    weg: { x: zahl(objekt, 'wegX'), y: zahl(objekt, 'wegY') },
    dauer: zahl(objekt, 'dauer'),
  });
}

/** Liest alle Ebenen mit beweglichen und antwortenden Teilen. Fehlende Ebenen sind leer. */
export function leseBauteile({ ebenen, werte }: Tiledkarte, boden: number): Bauteile {
  const um = new Umrechner(boden);
  const lies = <Teil>(name: string, baue: (objekt: Tiledobjekt) => Teil): Teil[] =>
    (ebenen.get(name) ?? []).map(baue);
  const mitKennung = (objekt: Tiledobjekt) => ({ id: String(objekt.id), ...um.punkt(objekt) });
  const { zauber = KEINE_BAUTEILE.zauber, schwerkraft = 1 } = Object.fromEntries(werte);
  return {
    trampoline: lies('trampoline', (o) => ({ id: String(o.id), flaeche: um.kasten(o) })),
    fahrbretter: lies('fahrbretter', (o) => ({ ...um.fahrt(o), breite: o.breite })),
    broeselbretter: lies('broeselbretter', (o) => {
      const { links, rechts, oben } = um.kasten(o);
      return { id: String(o.id), links, rechts, oben };
    }),
    tiere: lies('tiere', (o) => ({ ...um.fahrt(o), art: o.name })),
    kanonen: lies('kanonen', (o) => ({
      ...mitKennung(o),
      tempo: zahl(o, 'tempo'),
      hoehe: zahl(o, 'hoehe'),
    })),
    belaege: lies('belaege', (o) => ({
      art: waehle(BELAEGE, o.name, `Belag ${o.id}`),
      flaeche: um.kasten(o),
    })),
    gewaesser: lies('gewaesser', um.kasten),
    aufwinde: lies('aufwinde', um.kasten),
    wunderkisten: lies('wunderkisten', (o) => leseKiste(o, um.kasten(o))),
    schalter: lies('schalter', (o) => ({ gruppe: o.name, ...um.punkt(o) })),
    tore: lies('tore', (o) => ({ gruppe: o.name, flaeche: um.kasten(o) })),
    sterne: lies('sterne', (o) => ({ id: o.name, ...um.punkt(o) })),
    zaubersterne: lies('zaubersterne', um.punkt),
    zauberbretter: lies('zauberbretter', um.oberkante),
    hinweise: lies('hinweise', (o) => ({ ...mitKennung(o), text: o.name })),
    zauber: waehle(ZAUBER, zauber, 'Zauber der Karte'),
    schwerkraft: typeof schwerkraft === 'number' ? schwerkraft : 1,
  };
}
