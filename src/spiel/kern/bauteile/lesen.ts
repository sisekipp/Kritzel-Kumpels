import { istFigurkennung } from '../../../protokoll/figuren.ts';
import { Kartenfehler } from '../tiled.ts';
import type { Tiledkarte, Tiledobjekt } from '../tiled.ts';
import type { Kasten } from '../welt.ts';
import { leseFahrgeschaefte } from './fahrgeschaefte.ts';
import type { Lies } from './fahrgeschaefte.ts';
import { leseNachgiebiges } from './nachgiebiges.ts';
import type { Spielart, Streckenart } from './strecken.ts';
import { KEINE_BAUTEILE } from './teile.ts';
import type { Bauteile, Belag, Trampolin, Wunderkiste, Zauberart } from './teile.ts';
import { Umrechner, waehle, zahl } from './umrechner.ts';

const BELAEGE: readonly Belag['art'][] = ['eis', 'honig', 'links', 'rechts'];
const TRAMPOLINE: readonly Trampolin['art'][] = ['tuch', 'pudding', 'wolke', 'pilz', 'trommel'];
const STRECKEN: readonly Streckenart[] = ['sausen', 'fliegen', 'huepfen', 'dunkel'];
const ZAUBER: readonly Zauberart[] = ['mond', 'flitz', 'huepf', 'magnet'];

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

const leseLuftUndWasser = (
  lies: Lies,
  um: Umrechner,
): Pick<Bauteile, 'gewaesser' | 'aufwinde' | 'stroemungen'> => ({
  gewaesser: lies('gewaesser', um.kasten),
  aufwinde: lies('aufwinde', um.kasten),
  stroemungen: lies('stroemungen', (o) => ({ flaeche: um.kasten(o), tempo: zahl(o, 'tempo') })),
});

/** Was den ganzen Weg zum Ziel verändert: Strecken mit eigenen Regeln, Küken und ein Wettlauf. */
function leseSpielart(lies: Lies, um: Umrechner, wettlauf: unknown): Spielart {
  if (wettlauf !== undefined && !istFigurkennung(wettlauf)) {
    throw new Kartenfehler(`Die Figur für den Wettlauf gibt es nicht`);
  }
  return {
    strecken: lies('strecken', (o) => ({
      id: String(o.id),
      art: waehle(STRECKEN, o.name, `Strecke ${o.id}`),
      flaeche: um.kasten(o),
    })),
    kueken: lies('kueken', (o) => ({ ...um.mitKennung(o), gruppe: o.name })),
    ...(wettlauf === undefined ? {} : { wettlauf }),
  };
}

/** Liest alle Ebenen mit beweglichen und antwortenden Teilen. Fehlende Ebenen sind leer. */
export function leseBauteile({ ebenen, werte }: Tiledkarte, boden: number): Bauteile {
  const um = new Umrechner(boden);
  const lies = <Teil>(name: string, baue: (objekt: Tiledobjekt) => Teil): Teil[] =>
    (ebenen.get(name) ?? []).map(baue);
  const { zauber = KEINE_BAUTEILE.zauber, schwerkraft = 1, wettlauf } = Object.fromEntries(werte);
  return {
    trampoline: lies('trampoline', (o) => ({
      id: String(o.id),
      art: waehle(TRAMPOLINE, o.name === '' ? 'tuch' : o.name, `Trampolin ${o.id}`),
      flaeche: um.kasten(o),
    })),
    ...leseFahrgeschaefte(lies, um),
    ...leseNachgiebiges(lies, um),
    broeselbretter: lies('broeselbretter', (o) => {
      const { links, rechts, oben } = um.kasten(o);
      return { id: String(o.id), links, rechts, oben };
    }),
    tiere: lies('tiere', (o) => ({ ...um.fahrt(o), art: o.name })),
    kanonen: lies('kanonen', (o) => ({
      ...um.mitKennung(o),
      tempo: zahl(o, 'tempo'),
      hoehe: zahl(o, 'hoehe'),
    })),
    belaege: lies('belaege', (o) => ({
      art: waehle(BELAEGE, o.name, `Belag ${o.id}`),
      flaeche: um.kasten(o),
    })),
    ...leseLuftUndWasser(lies, um),
    wunderkisten: lies('wunderkisten', (o) => leseKiste(o, um.kasten(o))),
    schalter: lies('schalter', (o) => ({ gruppe: o.name, ...um.punkt(o) })),
    tore: lies('tore', (o) => ({ gruppe: o.name, flaeche: um.kasten(o) })),
    sterne: lies('sterne', (o) => ({ id: o.name, ...um.punkt(o) })),
    zaubersterne: lies('zaubersterne', um.punkt),
    zauberbretter: lies('zauberbretter', um.oberkante),
    hinweise: lies('hinweise', (o) => ({ ...um.mitKennung(o), text: o.name })),
    ...leseSpielart(lies, um, wettlauf),
    zauber: waehle(ZAUBER, zauber, 'Zauber der Karte'),
    schwerkraft: typeof schwerkraft === 'number' ? schwerkraft : 1,
  };
}
