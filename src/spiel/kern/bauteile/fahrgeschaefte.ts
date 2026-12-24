import { Kartenfehler } from '../tiled.ts';
import type { Tiledobjekt } from '../tiled.ts';
import { haengeGondeln } from './bahnen.ts';
import type { Bauteile, Griff, Reittier, Riesenrad } from './teile.ts';
import { waehle, zahl } from './umrechner.ts';
import type { Umrechner } from './umrechner.ts';

const GRIFFE: readonly Griff['art'][] = [
  'liane',
  'ballon',
  'blase',
  'pusteblume',
  'rohr',
  'portal',
  'seilbahn',
];

export type Lies = <Teil>(name: string, baue: (objekt: Tiledobjekt) => Teil) => Teil[];

function leseGriff(objekt: Tiledobjekt, um: Umrechner): Griff {
  const art = waehle(GRIFFE, objekt.name, `Griff ${objekt.id}`);
  if (art !== 'liane') {
    return { art, ...um.fahrt(objekt) };
  }
  return {
    art,
    id: String(objekt.id),
    ort: um.punkt(objekt),
    laenge: zahl(objekt, 'laenge'),
    ausschlag: zahl(objekt, 'ausschlag'),
    dauer: zahl(objekt, 'dauer'),
  };
}

/** Schienen sind eine Linie; ihre Länge ergibt sich daraus von selbst. */
function leseStrecke(objekt: Tiledobjekt, um: Umrechner): Omit<Reittier, 'id' | 'art'> {
  const gleis = um.linie(objekt);
  const [ort, letzte] = [gleis[0], gleis.at(-1)];
  if (ort === undefined || letzte === undefined) {
    return { ort: um.punkt(objekt), laenge: zahl(objekt, 'laenge') };
  }
  if (gleis.some(({ x }, i) => x <= (gleis[i - 1]?.x ?? -Infinity))) {
    throw new Kartenfehler(`Gleis ${objekt.id}: Die Schienen müssen von links nach rechts führen`);
  }
  return { ort, laenge: letzte.x - ort.x, gleis };
}

function leseRiesenrad(objekt: Tiledobjekt, um: Umrechner): Riesenrad {
  return {
    id: String(objekt.id),
    mitte: um.punkt(objekt),
    radius: zahl(objekt, 'radius'),
    gondeln: zahl(objekt, 'gondeln'),
    breite: zahl(objekt, 'breite'),
    dauer: zahl(objekt, 'dauer'),
  };
}

/** Liest alles, worauf, woran oder womit eine Figur mitfährt. */
export function leseFahrgeschaefte(
  lies: Lies,
  um: Umrechner,
): Pick<Bauteile, 'fahrbretter' | 'riesenraeder' | 'griffe' | 'reittiere' | 'geysire'> {
  const riesenraeder = lies('riesenraeder', (o) => leseRiesenrad(o, um));
  return {
    fahrbretter: [
      ...lies('fahrbretter', (o) => ({ ...um.fahrt(o), breite: o.breite })),
      ...riesenraeder.flatMap(haengeGondeln),
    ],
    riesenraeder,
    griffe: lies('griffe', (o) => leseGriff(o, um)),
    reittiere: lies('reittiere', (o) => ({
      id: String(o.id),
      art: o.name,
      ...leseStrecke(o, um),
    })),
    geysire: lies('geysire', (o) => ({
      id: String(o.id),
      flaeche: um.kasten(o),
      dauer: zahl(o, 'dauer'),
    })),
  };
}
