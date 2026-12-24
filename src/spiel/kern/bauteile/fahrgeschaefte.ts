import type { Tiledobjekt } from '../tiled.ts';
import { haengeGondeln } from './bahnen.ts';
import type { Bauteile, Griff, Riesenrad } from './teile.ts';
import { waehle, zahl } from './umrechner.ts';
import type { Umrechner } from './umrechner.ts';

const GRIFFE: readonly Griff['art'][] = ['liane', 'ballon'];

type Lies = <Teil>(name: string, baue: (objekt: Tiledobjekt) => Teil) => Teil[];

function leseGriff(objekt: Tiledobjekt, um: Umrechner): Griff {
  const art = waehle(GRIFFE, objekt.name, `Griff ${objekt.id}`);
  if (art === 'ballon') {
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
      ort: um.punkt(o),
      laenge: zahl(o, 'laenge'),
    })),
    geysire: lies('geysire', (o) => ({
      id: String(o.id),
      flaeche: um.kasten(o),
      dauer: zahl(o, 'dauer'),
    })),
  };
}
