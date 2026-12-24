import { istFigurkennung } from '../../protokoll/figuren.ts';
import type { Figurkennung } from '../../protokoll/figuren.ts';
import { leseBauteile } from './bauteile/lesen.ts';
import { waehle } from './bauteile/umrechner.ts';
import { HINDERNISARTEN } from './faehigkeiten/hindernisse.ts';
import type { Level } from './level.ts';
import { Kartenfehler, leseTiledkarte } from './tiled.ts';
import type { Tiledkarte, Tiledobjekt } from './tiled.ts';
import type { Kasten, Punkt } from './welt.ts';

/** Bildhöhe, auf der der Boden liegt; darunter ist nur noch Pappe zu sehen. */
export const BODENLINIE = 872;

const punkt = ({ x, y }: { x: number; y: number }): Punkt => ({ x, y: BODENLINIE - y });

const kasten = ({ x, y, breite, hoehe }: Tiledobjekt): Kasten => ({
  links: x,
  rechts: x + breite,
  unten: BODENLINIE - y - hoehe,
  oben: BODENLINIE - y,
});

const oberkante = ({ x, y, breite }: Tiledobjekt): Punkt[] => [
  punkt({ x, y }),
  punkt({ x: x + breite, y }),
];

/** Eindeutig, solange das Objekt in Tiled bestehen bleibt; auch Verschieben ändert die Kennung nicht. */
const fundort = (objekt: Tiledobjekt) => ({ id: String(objekt.id), ...punkt(objekt) });
const leseDeko = (objekt: Tiledobjekt) => ({ bild: objekt.name, ...punkt(objekt) });

function leseKennung(objekt: Tiledobjekt): Figurkennung {
  if (!istFigurkennung(objekt.name)) {
    throw new Kartenfehler(`Die Figur „${objekt.name}“ (Objekt ${objekt.id}) gibt es nicht`);
  }
  return objekt.name;
}

const leseVersteck = (objekt: Tiledobjekt) => ({ kennung: leseKennung(objekt), ...punkt(objekt) });

const leseHindernis = (objekt: Tiledobjekt) => ({
  id: String(objekt.id),
  art: waehle(HINDERNISARTEN, objekt.name, `Hindernis ${objekt.id}`),
  flaeche: kasten(objekt),
});

/** In Tiled steht das Team als Liste mit Kommas in den Eigenschaften der Karte. */
function leseTeam(wert: unknown): Figurkennung[] {
  const namen = typeof wert === 'string' ? wert.split(',') : [];
  return namen.map((name) => {
    if (!istFigurkennung(name)) {
      throw new Kartenfehler(`Die Figur „${name}“ aus dem Team gibt es nicht`);
    }
    return name;
  });
}

function einziger(objekte: readonly Tiledobjekt[], name: string): Punkt {
  const [objekt, zweites] = objekte.filter((eintrag) => eintrag.name === name);
  if (objekt === undefined || zweites !== undefined) {
    throw new Kartenfehler(`Die Karte braucht genau einen Ort „${name}“`);
  }
  return punkt(objekt);
}

function baueLevel(karte: Tiledkarte): Level {
  const { breite, ebenen, werte } = karte;
  const ebene = (name: string) => ebenen.get(name) ?? [];
  const boden = ebene('boden').map(kasten);
  const kisten = ebene('kisten').map(kasten);
  const teile = leseBauteile(karte, BODENLINIE);
  return {
    welt: {
      breite,
      decke: BODENLINIE,
      kaesten: [...boden, ...kisten, ...teile.wunderkisten.map(({ flaeche }) => flaeche)],
      linien: [
        ...ebene('huegel').map(({ x, y, linie }) =>
          linie.map((ecke) => punkt({ x: x + ecke.x, y: y + ecke.y })),
        ),
        ...ebene('bretter').map(oberkante),
      ],
    },
    boden,
    kisten,
    hindernisse: [
      ...ebene('muell').map((objekt) => leseHindernis({ ...objekt, name: 'muell' })),
      ...ebene('hindernisse').map(leseHindernis),
    ],
    team: leseTeam(werte.get('team')),
    kumpelstellen: ebene('kumpelstellen').map((objekt) => ({
      kennung: leseKennung(objekt),
      flaeche: kasten(objekt),
    })),
    gefahren: ebene('gefahren').map(kasten),
    stifte: ebene('stifte').map(fundort),
    verstecke: ebene('figuren').map(leseVersteck),
    ruecksetzpunkte: ebene('ruecksetzpunkte').map(fundort),
    deko: ebene('deko').map(leseDeko),
    spielzeug: ebene('spielzeug').map(leseDeko),
    teile,
    start: einziger(ebene('orte'), 'start'),
    ziel: einziger(ebene('orte'), 'ziel'),
  };
}

/** Wandelt die JSON-Ausgabe von Tiled in ein Level um oder wirft einen `Kartenfehler`. */
export function leseKarte(wert: unknown): Level {
  return baueLevel(leseTiledkarte(wert));
}
