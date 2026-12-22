import type { Eingabe } from './eingabe.ts';
import { raeumeAuf } from './faehigkeiten/aufraeumen.ts';
import { figurdaten } from './figurendaten.ts';
import { bewege, stelleAuf } from './koerper.ts';
import type { Koerper } from './koerper.ts';
import type { Ereignis, Level, Levelzustand } from './level.ts';
import { ueberschneiden, umriss } from './welt.ts';
import type { Kasten, Punkt, Welt } from './welt.ts';

/** Unter dieser Höhe ist die Figur aus dem Bild gefallen. */
const ABGRUND = -260;
/** Eine Sekunde bis zum Weitermachen, erlaubt sind höchstens zwei. */
const PAUSE_NACH_STURZ = 60;
const STIFTRADIUS = 26;
const ZIELBREITE = 120;

/** Eine Figur im Level. Rücksetzpunkt und Sturz gehören ihr allein, nicht dem ganzen Spiel. */
export interface Spielfigur {
  readonly koerper: Koerper;
  readonly ruecksetzpunkt: Punkt;
  readonly erreichte: ReadonlySet<string>;
  /** Verbleibende Schritte, bis die Figur nach einem Sturz wieder erscheint. */
  readonly wartet: number;
}

export interface Schrittfolge {
  readonly figur: Spielfigur;
  readonly ereignisse: readonly Ereignis[];
}

export function setzeEin(koerper: Koerper): Spielfigur {
  return { koerper, ruecksetzpunkt: koerper, erreichte: new Set(), wartet: 0 };
}

function umkreis({ x, y }: Punkt, radius: number): Kasten {
  return { links: x - radius, rechts: x + radius, unten: y - radius, oben: y + radius };
}

function sammle(flaeche: Kasten, level: Level, zustand: Levelzustand): Ereignis[] {
  const ereignisse: Ereignis[] = [];
  for (const stift of level.stifte) {
    if (!zustand.stifte.has(stift.id) && ueberschneiden(flaeche, umkreis(stift, STIFTRADIUS))) {
      ereignisse.push({ art: 'stift', id: stift.id });
    }
  }
  for (const { kennung, x, y } of level.verstecke) {
    const versteckt = umriss({ x, y }, figurdaten(kennung));
    if (!zustand.funde.has(kennung) && ueberschneiden(flaeche, versteckt)) {
      ereignisse.push({ art: 'fund', id: kennung });
    }
  }
  if (ueberschneiden(flaeche, umriss(level.ziel, { breite: ZIELBREITE, hoehe: 400 }))) {
    ereignisse.push({ art: 'ziel' });
  }
  return ereignisse;
}

/** Vorbeilaufen genügt, auch im Sprung. Gemerkt wird immer der zuletzt neu erreichte Punkt. */
function merkeRuecksetzpunkt(figur: Spielfigur, { ruecksetzpunkte }: Level): Spielfigur {
  const { x } = figur.koerper;
  const neuer = ruecksetzpunkte.find(
    (punkt) => !figur.erreichte.has(punkt.id) && Math.abs(punkt.x - x) < 40,
  );
  return neuer === undefined
    ? figur
    : { ...figur, ruecksetzpunkt: neuer, erreichte: new Set([...figur.erreichte, neuer.id]) };
}

function warte(figur: Spielfigur): Spielfigur {
  const wartet = figur.wartet - 1;
  return wartet > 0
    ? { ...figur, wartet }
    : { ...figur, wartet, koerper: stelleAuf(figur.koerper.kennung, figur.ruecksetzpunkt) };
}

/** Ein Schritt einer Figur: bewegen, einsammeln, stürzen oder nach dem Sturz warten. */
export function spieleSchritt(
  figur: Spielfigur,
  eingabe: Eingabe,
  { level, zustand, welt }: { level: Level; zustand: Levelzustand; welt: Welt },
): Schrittfolge {
  if (figur.wartet > 0) {
    return { figur: warte(figur), ereignisse: [] };
  }
  const koerper = bewege(figur.koerper, eingabe, welt);
  const flaeche = umriss(koerper, figurdaten(koerper.kennung));
  const gestuerzt =
    koerper.y < ABGRUND || level.gefahren.some((gefahr) => ueberschneiden(gefahr, flaeche));
  const geraeumt = raeumeAuf(koerper, eingabe, level.muell);
  const weiter = merkeRuecksetzpunkt({ ...figur, koerper }, level);
  return {
    figur: gestuerzt ? { ...weiter, wartet: PAUSE_NACH_STURZ } : weiter,
    ereignisse: [
      ...sammle(flaeche, level, zustand),
      ...geraeumt
        .filter((id) => !zustand.geraeumt.has(id))
        .map((id) => ({ art: 'geraeumt', id }) as const),
    ],
  };
}
