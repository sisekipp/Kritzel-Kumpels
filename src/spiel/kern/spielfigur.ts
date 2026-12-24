import { zaehleBroesel } from './bauteile/bewegtes.ts';
import type { Broesel } from './bauteile/bewegtes.ts';
import { RUHELAGE } from './bauteile/lagen.ts';
import type { Lagen } from './bauteile/lagen.ts';
import { KEINE_RITTE } from './bauteile/reittiere.ts';
import type { Ritte } from './bauteile/reittiere.ts';
import { beruehre, beruehrtZauberstern } from './bauteile/wirkung.ts';
import type { Vorfall } from './bauteile/wirkung.ts';
import type { Eingabe } from './eingabe.ts';
import { raeumeAuf } from './faehigkeiten/aufraeumen.ts';
import { figurdaten } from './figurendaten.ts';
import { bewegeImLevel } from './fortgang.ts';
import type { Umfeld } from './fortgang.ts';
import { stelleAuf } from './koerperzustand.ts';
import type { Koerper } from './koerperzustand.ts';
import type { Ereignis, Level, Levelzustand } from './level.ts';
import { ueberschneiden, umkreis, umriss } from './welt.ts';
import type { Kasten, Punkt } from './welt.ts';

/** Unter dieser Höhe ist die Figur aus dem Bild gefallen. */
const ABGRUND = -260;
/** Eine Sekunde bis zum Weitermachen, erlaubt sind höchstens zwei. */
const PAUSE_NACH_STURZ = 60;
const STIFTRADIUS = 26;
const ZIELBREITE = 120;
/** Zwölf Sekunden, danach leuchtet der Zauberstern wieder. */
export const ZAUBERDAUER = 720;
const UNBERUEHRT: Broesel = new Map();

/** Eine Figur im Level. Rücksetzpunkt und Sturz gehören ihr allein, nicht dem ganzen Spiel. */
export interface Spielfigur {
  readonly koerper: Koerper;
  readonly ruecksetzpunkt: Punkt;
  readonly erreichte: ReadonlySet<string>;
  /** Verbleibende Schritte, bis die Figur nach einem Sturz wieder erscheint. */
  readonly wartet: number;
  /** Verbleibende Schritte, in denen der Zauberstern wirkt. */
  readonly zauber: number;
  readonly broesel: Broesel;
  readonly ritte: Ritte;
  readonly lagen: Lagen;
  readonly schwimmt: boolean;
  readonly rutscht: boolean;
  /** Was beim letzten Schritt mit der Figur geschah, nur zum Zeigen. */
  readonly vorfaelle: readonly Vorfall[];
}

export interface Schrittfolge {
  readonly figur: Spielfigur;
  readonly ereignisse: readonly Ereignis[];
}

export function setzeEin(koerper: Koerper): Spielfigur {
  return {
    koerper,
    ruecksetzpunkt: koerper,
    erreichte: new Set(),
    wartet: 0,
    zauber: 0,
    broesel: UNBERUEHRT,
    ritte: KEINE_RITTE,
    lagen: RUHELAGE,
    schwimmt: false,
    rutscht: false,
    vorfaelle: [],
  };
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
  return [...ereignisse, ...beruehre(level.teile, flaeche, zustand)];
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
  const ruhig = {
    ...figur,
    wartet,
    vorfaelle: [],
    broesel: UNBERUEHRT,
    ritte: KEINE_RITTE,
    lagen: RUHELAGE,
    zauber: 0,
  };
  return wartet > 0
    ? ruhig
    : { ...ruhig, koerper: stelleAuf(figur.koerper.kennung, figur.ruecksetzpunkt) };
}

/** Ein Schritt einer Figur: bewegen, einsammeln, stürzen oder nach dem Sturz warten. */
export function spieleSchritt(figur: Spielfigur, eingabe: Eingabe, umfeld: Umfeld): Schrittfolge {
  if (figur.wartet > 0) {
    return { figur: warte(figur), ereignisse: [] };
  }
  const { level, zustand } = umfeld;
  const fortgang = bewegeImLevel(figur, eingabe, umfeld);
  const { koerper, vorfaelle, ereignisse, schwimmt, rutscht, ritte, lagen, fuesse } = fortgang;
  const flaeche = umriss(koerper, figurdaten(koerper.kennung));
  const gestuerzt =
    !rutscht &&
    (koerper.y < ABGRUND || level.gefahren.some((gefahr) => ueberschneiden(gefahr, flaeche)));
  const gesammelt = [
    ...ereignisse,
    ...sammle(flaeche, level, zustand),
    ...raeumeAuf(koerper, eingabe, level.muell)
      .filter((id) => !zustand.geraeumt.has(id))
      .map((id) => ({ art: 'geraeumt', id }) as const),
  ];
  const verzaubert = figur.zauber === 0 && beruehrtZauberstern(level.teile, flaeche);
  return {
    figur: {
      ...merkeRuecksetzpunkt({ ...figur, koerper }, level),
      wartet: gestuerzt ? PAUSE_NACH_STURZ : 0,
      zauber: verzaubert ? ZAUBERDAUER : Math.max(0, figur.zauber - 1),
      broesel: zaehleBroesel(level.teile.broeselbretter, figur.broesel, fuesse),
      ritte,
      lagen,
      schwimmt,
      rutscht,
      vorfaelle: verzaubert ? [...vorfaelle, { art: 'verzaubert', id: '' }] : vorfaelle,
    },
    ereignisse: gesammelt,
  };
}
