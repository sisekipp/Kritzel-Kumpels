import type { Koerper } from '../koerperzustand.ts';
import { federe } from '../koerper.ts';
import type { Ereignis, Levelzustand } from '../level.ts';
import { ueberschneiden, umkreis, umriss } from '../welt.ts';
import type { Kasten } from '../welt.ts';
import { ortDesTiers, TIERMASSE } from './bewegtes.ts';
import type { Bauteile, Wunderkiste } from './teile.ts';

/** Wer beim Aufkommen springt, fliegt noch höher. */
const FEDERHOEHE = {
  tuch: { sonst: 420, springt: 600 },
  pudding: { sonst: 210, springt: 470 },
  wolke: { sonst: 330, springt: 560 },
  pilz: { sonst: 380, springt: 640 },
  trommel: { sonst: 260, springt: 520 },
} as const;
const TIERHOEHE = 230;
const ZAUBERHOEHE = 280;
const STERNRADIUS = 40;
const KUEKENRADIUS = 46;
const KANONENMASSE = { breite: 90, hoehe: 90 } as const;
const SCHALTERMASSE = { breite: 80, hoehe: 40 } as const;

/** Sofort sichtbare Folgen eines Schritts. Anders als Ereignisse dürfen sie sich wiederholen. */
export interface Vorfall {
  readonly art:
    | 'gefedert'
    | 'geschossen'
    | 'gehuepft'
    | 'angestossen'
    | 'verzaubert'
    | 'gegriffen'
    /** Am Ende einer Reise wieder frei. */
    | 'abgesetzt'
    | 'geklungen';
  readonly id: string;
}

export interface Wirkung {
  readonly koerper: Koerper;
  readonly vorfaelle: readonly Vorfall[];
  readonly ereignisse: readonly Ereignis[];
}

/** Eine Figur vor und nach ihrer eigenen Bewegung in diesem Schritt. */
export interface Bewegung {
  readonly vorher: Koerper;
  readonly nachher: Koerper;
  readonly flaeche: Kasten;
  readonly uhr: number;
  readonly schwerkraft: number;
  /** Beim Hüpfzauber wird jeder Boden zum Trampolin. */
  readonly huepft: boolean;
}

function schiesse({ kanonen }: Bauteile, bewegung: Bewegung): Wirkung | undefined {
  const { nachher, flaeche, schwerkraft } = bewegung;
  const kanone = kanonen.find((stueck) => ueberschneiden(flaeche, umriss(stueck, KANONENMASSE)));
  if (kanone === undefined || nachher.steigen > 0) {
    return undefined;
  }
  const { id, x, tempo, hoehe } = kanone;
  const blick = tempo < 0 ? -1 : 1;
  const koerper = { ...federe(nachher, hoehe, schwerkraft), x, blick, wurf: tempo } as const;
  return { koerper, vorfaelle: [{ art: 'geschossen', id }], ereignisse: [] };
}

function springeTrampolin({ trampoline }: Bauteile, bewegung: Bewegung): Wirkung | undefined {
  const { nachher, flaeche, schwerkraft } = bewegung;
  // Auf dem Tuch zu stehen heißt, seine Oberkante genau zu berühren; deshalb ein Stück tiefer
  const fuesse = { ...flaeche, unten: flaeche.unten - 1 };
  const trampolin = trampoline.find((stueck) => ueberschneiden(fuesse, stueck.flaeche));
  if (trampolin === undefined || !nachher.amBoden) {
    return undefined;
  }
  const { sonst, springt } = FEDERHOEHE[trampolin.art];
  const hoehe = nachher.sprungwunsch > 0 ? springt : sonst;
  return {
    koerper: federe(nachher, hoehe, schwerkraft),
    vorfaelle: [{ art: 'gefedert', id: trampolin.id }],
    ereignisse: [],
  };
}

/** Alle Tiere sind harmlos. Wer von oben auf sie fällt, hüpft weiter. */
function huepfeAufTier({ tiere }: Bauteile, bewegung: Bewegung): Wirkung | undefined {
  const { vorher, nachher, flaeche, uhr, schwerkraft } = bewegung;
  if (vorher.steigen >= 0) {
    return undefined;
  }
  const getroffen = tiere.find((tier) => {
    const ort = ortDesTiers(tier, uhr);
    return (
      vorher.y > ort.y + TIERMASSE.hoehe / 2 && ueberschneiden(flaeche, umriss(ort, TIERMASSE))
    );
  });
  return (
    getroffen && {
      koerper: federe(nachher, TIERHOEHE, schwerkraft),
      vorfaelle: [{ art: 'gehuepft', id: getroffen.id }],
      ereignisse: [{ art: 'gehuepft', id: getroffen.id }],
    }
  );
}

function leere({ id, stifte, stern }: Wunderkiste): Ereignis[] {
  return [
    { art: 'gestossen', id },
    ...stifte.map((stift) => ({ art: 'stift', id: stift }) as const),
    ...(stern === undefined ? [] : [{ art: 'stern', id: stern } as const]),
  ];
}

function stosseAn({ wunderkisten }: Bauteile, bewegung: Bewegung): Wirkung | undefined {
  const { vorher, nachher, flaeche } = bewegung;
  if (nachher.amBoden || nachher.steigen !== 0 || nachher.y < vorher.y) {
    return undefined;
  }
  const kiste = wunderkisten.find(
    ({ flaeche: { links, rechts, unten } }) =>
      links < flaeche.rechts && rechts > flaeche.links && Math.abs(unten - flaeche.oben) < 1,
  );
  return (
    kiste && {
      koerper: nachher,
      vorfaelle: [{ art: 'angestossen', id: kiste.id }],
      ereignisse: leere(kiste),
    }
  );
}

function huepfeVerzaubert({ nachher, huepft, schwerkraft }: Bewegung): Wirkung | undefined {
  return huepft && nachher.amBoden
    ? {
        koerper: federe(nachher, ZAUBERHOEHE, schwerkraft),
        vorfaelle: [{ art: 'gefedert', id: '' }],
        ereignisse: [],
      }
    : undefined;
}

/** Lässt höchstens ein Bauteil auf die Figur wirken, das stärkste zuerst. */
export function wirke(teile: Bauteile, bewegung: Bewegung): Wirkung {
  return (
    schiesse(teile, bewegung) ??
    springeTrampolin(teile, bewegung) ??
    huepfeAufTier(teile, bewegung) ??
    stosseAn(teile, bewegung) ??
    huepfeVerzaubert(bewegung) ?? { koerper: bewegung.nachher, vorfaelle: [], ereignisse: [] }
  );
}

export function beruehrtZauberstern({ zaubersterne }: Bauteile, flaeche: Kasten): boolean {
  return zaubersterne.some((stern) => ueberschneiden(flaeche, umkreis(stern, STERNRADIUS)));
}

/** Mit dem letzten Küken einer Gruppe öffnet sich ihr Gatter wie durch einen Schalter. */
function findeKueken(
  kueken: Bauteile['kueken'],
  flaeche: Kasten,
  { kueken: gefunden }: Levelzustand,
): Ereignis[] {
  const verirrt = kueken.filter(({ id }) => !gefunden.has(id));
  const neue = verirrt.filter((ort) => ueberschneiden(flaeche, umkreis(ort, KUEKENRADIUS)));
  const fehlen = new Set(verirrt.filter((ort) => !neue.includes(ort)).map(({ gruppe }) => gruppe));
  const komplett = new Set(neue.map(({ gruppe }) => gruppe).filter((id) => !fehlen.has(id)));
  return [
    ...neue.map(({ id }) => ({ art: 'kueken', id }) as const),
    ...[...komplett].map((id) => ({ art: 'geschaltet', id }) as const),
  ];
}

/** Sterne, Küken und Schalter, die der Umriss gerade berührt und die noch nicht ausgelöst sind. */
export function beruehre(
  { sterne, schalter, kueken }: Bauteile,
  flaeche: Kasten,
  zustand: Levelzustand,
): Ereignis[] {
  return [
    ...sterne
      .filter(({ id }) => !zustand.sterne.has(id))
      .filter((stern) => ueberschneiden(flaeche, umkreis(stern, STERNRADIUS)))
      .map(({ id }) => ({ art: 'stern', id }) as const),
    ...findeKueken(kueken, flaeche, zustand),
    ...schalter
      .filter(({ gruppe }) => !zustand.geschaltet.has(gruppe))
      .filter((ort) => ueberschneiden(flaeche, umriss(ort, SCHALTERMASSE)))
      .map(({ gruppe }) => ({ art: 'geschaltet', id: gruppe }) as const),
  ];
}
