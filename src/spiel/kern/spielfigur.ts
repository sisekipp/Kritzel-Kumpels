import { fahrtUnter, weltImAugenblick, zaehleBroesel } from './bauteile/bewegtes.ts';
import type { Broesel } from './bauteile/bewegtes.ts';
import { istNass, spuere } from './bauteile/umgebung.ts';
import { beruehre, beruehrtZauberstern, wirke } from './bauteile/wirkung.ts';
import type { Vorfall, Wirkung } from './bauteile/wirkung.ts';
import type { Eingabe } from './eingabe.ts';
import { raeumeAuf } from './faehigkeiten/aufraeumen.ts';
import { figurdaten } from './figurendaten.ts';
import { bewege, stelleAuf } from './koerper.ts';
import type { Koerper } from './koerper.ts';
import type { Ereignis, Level, Levelzustand } from './level.ts';
import { luftDarueber, schiebe, ueberschneiden, umkreis, umriss } from './welt.ts';
import type { Kasten, Punkt, Welt } from './welt.ts';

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
  readonly schwimmt: boolean;
  /** Was beim letzten Schritt mit der Figur geschah, nur zum Zeigen. */
  readonly vorfaelle: readonly Vorfall[];
}

export interface Umfeld {
  readonly level: Level;
  readonly zustand: Levelzustand;
  readonly welt: Welt;
  /** Zeitschritte seit Levelbeginn. */
  readonly uhr?: number;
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
    schwimmt: false,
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
  const ruhig = { ...figur, wartet, vorfaelle: [], broesel: UNBERUEHRT, zauber: 0 };
  return wartet > 0
    ? ruhig
    : { ...ruhig, koerper: stelleAuf(figur.koerper.kennung, figur.ruecksetzpunkt) };
}

/** Wer auf einem fahrenden Brett steht, fährt mit, solange nichts im Weg ist. */
function fahreMit(koerper: Koerper, { level, welt, uhr = 0 }: Umfeld): Koerper {
  if (!koerper.amBoden || level.teile.fahrbretter.length === 0) {
    return koerper;
  }
  const flaeche = umriss(koerper, figurdaten(koerper.kennung));
  const { x, y } = fahrtUnter(level.teile, flaeche, uhr);
  return {
    ...koerper,
    x: koerper.x + schiebe(welt, flaeche, x),
    y: koerper.y + Math.min(y, luftDarueber(welt, flaeche)),
  };
}

interface Fortgang extends Wirkung {
  readonly schwimmt: boolean;
  /** Umriss bei der Landung, auch wenn ein Bauteil die Figur gleich wieder hochwirft. */
  readonly fuesse: Kasten | undefined;
}

/** Bewegt die Figur und lässt danach die Bauteile auf sie wirken. */
function bewegeImLevel(figur: Spielfigur, eingabe: Eingabe, umfeld: Umfeld): Fortgang {
  const { level, welt, uhr = 0 } = umfeld;
  const { teile } = level;
  const zaubert = figur.zauber > 0;
  const vorher = fahreMit(figur.koerper, umfeld);
  const daten = figurdaten(vorher.kennung);
  const umgebung = spuere(teile, umriss(vorher, daten), zaubert);
  const jetzt = weltImAugenblick(welt, teile, { uhr, broesel: figur.broesel, zaubert });
  const nachher = bewege(vorher, eingabe, jetzt, umgebung);
  const flaeche = umriss(nachher, daten);
  const wirkung = wirke(teile, {
    vorher,
    nachher,
    flaeche,
    uhr,
    schwerkraft: umgebung.schwerkraft,
    huepft: zaubert && teile.zauber === 'huepf',
  });
  return {
    ...wirkung,
    schwimmt: istNass(umgebung),
    fuesse: nachher.amBoden ? flaeche : undefined,
  };
}

/** Ein Schritt einer Figur: bewegen, einsammeln, stürzen oder nach dem Sturz warten. */
export function spieleSchritt(figur: Spielfigur, eingabe: Eingabe, umfeld: Umfeld): Schrittfolge {
  if (figur.wartet > 0) {
    return { figur: warte(figur), ereignisse: [] };
  }
  const { level, zustand } = umfeld;
  const fortgang = bewegeImLevel(figur, eingabe, umfeld);
  const { koerper, vorfaelle, ereignisse, schwimmt, fuesse } = fortgang;
  const flaeche = umriss(koerper, figurdaten(koerper.kennung));
  const gestuerzt =
    koerper.y < ABGRUND || level.gefahren.some((gefahr) => ueberschneiden(gefahr, flaeche));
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
      schwimmt,
      vorfaelle: verzaubert ? [...vorfaelle, { art: 'verzaubert', id: '' }] : vorfaelle,
    },
    ereignisse: gesammelt,
  };
}
