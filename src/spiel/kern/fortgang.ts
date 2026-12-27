import { fahrtUnter, weltImAugenblick } from './bauteile/bewegtes.ts';
import type { Broesel } from './bauteile/bewegtes.ts';
import { greifeZu, haenge, istSchleuse } from './bauteile/griffe.ts';
import { reite, reittempo } from './bauteile/reittiere.ts';
import type { Ritte } from './bauteile/reittiere.ts';
import { schlageAn } from './bauteile/klangtasten.ts';
import { gibNach } from './bauteile/lagen.ts';
import type { Lagen } from './bauteile/lagen.ts';
import type { Griff } from './bauteile/teile.ts';
import { gehorche } from './bauteile/strecken.ts';
import { istNass, spuere } from './bauteile/umgebung.ts';
import { wirke } from './bauteile/wirkung.ts';
import type { Wirkung } from './bauteile/wirkung.ts';
import type { Eingabe } from './eingabe.ts';
import { figurdaten } from './figurendaten.ts';
import { bewege } from './koerper.ts';
import type { Koerper } from './koerperzustand.ts';
import type { Level, Levelzustand } from './level.ts';
import { luftDarueber, schiebe, umriss } from './welt.ts';
import type { Kasten, Welt } from './welt.ts';

export interface Umfeld {
  readonly level: Level;
  readonly zustand: Levelzustand;
  readonly welt: Welt;
  /** Zeitschritte seit Levelbeginn. */
  readonly uhr?: number;
}

/** Was eine Figur außer ihrem Körper von Schritt zu Schritt mitnimmt. */
interface Bewegungsstand {
  readonly koerper: Koerper;
  /** Verbleibende Schritte, in denen der Zauberstern wirkt. */
  readonly zauber: number;
  readonly broesel: Broesel;
  readonly ritte: Ritte;
  readonly lagen: Lagen;
}

interface Fortgang extends Wirkung {
  readonly schwimmt: boolean;
  /** Unterwegs in einem Rohr: Dort kann ihr nichts passieren. */
  readonly rutscht: boolean;
  readonly ritte: Ritte;
  readonly lagen: Lagen;
  /** Umriss bei der Landung, auch wenn ein Bauteil die Figur gleich wieder hochwirft. */
  readonly fuesse: Kasten | undefined;
}

const flaecheVon = (koerper: Koerper): Kasten => umriss(koerper, figurdaten(koerper.kennung));

/** Wer auf einem fahrenden Brett steht, fährt mit, solange nichts im Weg ist. */
function fahreMit(koerper: Koerper, { level, welt, uhr = 0 }: Umfeld): Koerper {
  if (!koerper.amBoden || level.teile.fahrbretter.length === 0) {
    return koerper;
  }
  const flaeche = flaecheVon(koerper);
  const { x, y } = fahrtUnter(level.teile, flaeche, uhr);
  return {
    ...koerper,
    x: koerper.x + schiebe(welt, flaeche, x),
    y: koerper.y + Math.min(y, luftDarueber(welt, flaeche)),
  };
}

function bleibeHaengen(
  { koerper, ritte, lagen }: Bewegungsstand,
  griff: Griff,
  eingabe: Eingabe,
  { level, uhr = 0 }: Umfeld,
): Fortgang {
  const { hoehe } = figurdaten(koerper.kennung);
  const nachher = haenge(koerper, griff, eingabe, { hoehe, uhr });
  const figur = { flaeche: flaecheVon(nachher), amBoden: false };
  return {
    koerper: nachher,
    vorfaelle: nachher.griff === '' && !eingabe.springt ? [{ art: 'abgesetzt', id: griff.id }] : [],
    ereignisse: [],
    schwimmt: false,
    rutscht: istSchleuse(griff) && nachher.griff !== '',
    ritte: reite(level.teile, ritte, figur),
    lagen: gibNach(level.teile, lagen, undefined),
    fuesse: undefined,
  };
}

/** Wer im Sprung eine Liane oder einen Ballon erwischt, hält sich daran fest. */
function fange(wirkung: Wirkung, { level, uhr = 0 }: Umfeld): Wirkung {
  const { koerper, vorfaelle } = wirkung;
  const griff = greifeZu(level.teile, koerper, flaecheVon(koerper), uhr);
  return griff === undefined
    ? wirkung
    : {
        ...wirkung,
        koerper: { ...koerper, griff: griff.id, griffzeit: 0, steigen: 0, wurf: 0 },
        vorfaelle: [...vorfaelle, { art: 'gegriffen', id: griff.id }],
      };
}

/** Bewegt die Figur und lässt danach die Bauteile auf sie wirken. */
export function bewegeImLevel(stand: Bewegungsstand, eingabe: Eingabe, umfeld: Umfeld): Fortgang {
  const { level, welt, uhr = 0 } = umfeld;
  const [{ teile }, { broesel, ritte, lagen }] = [level, stand];
  const griff = teile.griffe.find(({ id }) => id === stand.koerper.griff);
  if (griff !== undefined) {
    return bleibeHaengen(stand, griff, eingabe, umfeld);
  }
  const [zaubert, vorher] = [stand.zauber > 0, fahreMit(stand.koerper, umfeld)];
  const fuesse = flaecheVon(vorher);
  const gespuert = spuere(teile, fuesse, zaubert, uhr);
  const umgebung = {
    ...gespuert,
    schub: gespuert.schub + (vorher.amBoden ? reittempo(teile, ritte, fuesse) : 0),
  };
  const jetzt = weltImAugenblick(welt, teile, { uhr, broesel, ritte, lagen, zaubert });
  const regeln = gehorche(teile.strecken, vorher.x, eingabe);
  const nachher = bewege(vorher, regeln.eingabe, jetzt, umgebung);
  const flaeche = flaecheVon(nachher);
  const wirkung = wirke(teile, {
    vorher,
    nachher,
    flaeche,
    uhr,
    schwerkraft: umgebung.schwerkraft,
    huepft: regeln.huepft || (zaubert && teile.zauber === 'huepf'),
  });
  const [stehend, gefangen] = [nachher.amBoden ? flaeche : undefined, fange(wirkung, umfeld)];
  return {
    ...gefangen,
    vorfaelle: [
      ...gefangen.vorfaelle,
      ...schlageAn(teile, vorher.amBoden ? fuesse : undefined, stehend),
    ],
    lagen: gibNach(teile, lagen, stehend),
    schwimmt: istNass(umgebung),
    rutscht: false,
    ritte: reite(teile, ritte, { flaeche, amBoden: nachher.amBoden }),
    fuesse: stehend,
  };
}
