import type { Eingabe } from '../eingabe.ts';
import type { Koerper } from '../koerperzustand.ts';
import { ueberschneiden, umkreis } from '../welt.ts';
import type { Kasten, Masse, Punkt } from '../welt.ts';
import { unterwegs } from './bahnen.ts';
import type { Reise } from './neuteile.ts';
import type { Bauteile, Griff } from './teile.ts';

const GRIFFRADIUS = 46;
/** Die Hände sind etwas unter dem Scheitel. */
const HANDHOEHE = 0.88;
/** So viele Schritte nach Absprung oder Loslassen greift die Figur nicht zu. */
const GRIFFPAUSE = 24;
const ABSPRUNG = 980;
/** Mindestens so schnell fliegt, wer beim Loslassen in eine Richtung drückt. */
const LANGSAMSTER_WURF = 460;
const SCHNELLSTER_WURF = 780;
const SCHRITTE_JE_SEKUNDE = 60;
/** Hub, mit dem ein Rohr seinen Gast ausspuckt und eine Blase ihn beim Platzen freigibt. */
const AUSWURF = {
  rohr: 1000,
  portal: 760,
  blase: 520,
  pusteblume: 420,
  seilbahn: 420,
} as const;
/** So nah kommt die Körpermitte der Öffnung, bevor das Rohr ansaugt. */
const SOG = { quer: 34, hoch: 60 } as const;
const SCHWEBEN = 34;
const SCHWEBT: ReadonlySet<Griff['art']> = new Set(['blase', 'pusteblume']);

/** Rohre und Portale saugen ihren Gast ein; unterwegs ist er nicht zu fassen. */
export const istSchleuse = ({ art }: Pick<Griff, 'art'>): boolean =>
  art === 'rohr' || art === 'portal';

/** Fährt sanft an und kommt sanft an; in der Luft schwebt der Weg dabei auf und ab. */
function ortDerReise({ art, ort, weg, dauer }: Reise, reisezeit: number): Punkt {
  const anteil = (1 - Math.cos(Math.min(1, reisezeit / dauer) * Math.PI)) / 2;
  const welle = !SCHWEBT.has(art) ? 0 : Math.sin(anteil * 4 * Math.PI) * SCHWEBEN;
  return { x: ort.x + weg.x * anteil, y: ort.y + weg.y * anteil + welle };
}

/** Wo man den Griff zur Zeit `uhr` zu fassen bekommt. Eine Liane schwingt wie ein Pendel. */
export function ortDesGriffs(griff: Griff, uhr: number, reisezeit = 0): Punkt {
  if (griff.art === 'ballon') {
    return unterwegs(griff, uhr);
  }
  if (griff.art !== 'liane') {
    return ortDerReise(griff, reisezeit);
  }
  const { ort, laenge, ausschlag, dauer } = griff;
  const winkel = (ausschlag / laenge) * Math.sin((uhr / dauer) * 2 * Math.PI);
  return { x: ort.x + Math.sin(winkel) * laenge, y: ort.y - Math.cos(winkel) * laenge };
}

/** In Rohr oder Portal gerät auch, wer davor nur steht oder läuft. */
function saugtAn(griff: Griff, { links, rechts, unten }: Kasten): boolean {
  return (
    istSchleuse(griff) &&
    Math.abs((links + rechts) / 2 - griff.ort.x) < SOG.quer &&
    Math.abs(unten - griff.ort.y) < SOG.hoch
  );
}

/** Findet den Griff, den eine Figur im Sprung gerade zu fassen bekommt. */
export function greifeZu(
  { griffe }: Bauteile,
  { amBoden, luftschritte, griffpause }: Koerper,
  flaeche: Kasten,
  uhr: number,
): Griff | undefined {
  const rohr = griffpause > 0 ? undefined : griffe.find((griff) => saugtAn(griff, flaeche));
  if (rohr !== undefined || amBoden || griffpause > 0 || luftschritte < GRIFFPAUSE) {
    return rohr;
  }
  const oberkoerper = { ...flaeche, unten: (flaeche.unten + flaeche.oben) / 2 };
  return griffe.find(
    (griff) =>
      !istSchleuse(griff) &&
      ueberschneiden(oberkoerper, umkreis(ortDesGriffs(griff, uhr), GRIFFRADIUS)),
  );
}

/** Schwung beim Loslassen: Wer in eine Richtung drückt, kommt immer ein gutes Stück weit. */
function findeWurf(schwung: number, laufen: Eingabe['laufen']): number {
  if (laufen === 0) {
    return Math.abs(schwung) > LANGSAMSTER_WURF / 2 ? schwung : 0;
  }
  return laufen * Math.min(SCHNELLSTER_WURF, Math.max(LANGSAMSTER_WURF, schwung * laufen));
}

/** Wo die Füße sind, während die Figur mitreist: im Rohr am Boden, sonst baumeln sie unter den Händen. */
export const fussort = (griff: Griff, { x, y }: Punkt, hoehe: number): Punkt => ({
  x,
  y: istSchleuse(griff) ? y : y - hoehe * HANDHOEHE,
});

/** Reisen enden von selbst, an Lianen und Ballons hängt man, solange man will. */
export const istReise = (griff: Griff): griff is Reise =>
  griff.art !== 'liane' && griff.art !== 'ballon';

/** Hält die Figur am Griff fest; im Rohr rutscht sie auf den Füßen, sonst hängt sie an den Händen. */
function halte(
  koerper: Koerper,
  griff: Griff,
  laufen: Eingabe['laufen'],
  { hoehe, uhr }: Haltepunkt,
): Koerper {
  const griffzeit = koerper.griff === griff.id ? koerper.griffzeit + 1 : 0;
  const ort = fussort(griff, ortDesGriffs(griff, uhr, griffzeit), hoehe);
  return {
    ...koerper,
    ...ort,
    blick: laufen === 0 ? koerper.blick : laufen,
    steigen: 0,
    amBoden: false,
    sprungwunsch: 0,
    luftsprungFrei: true,
    einsatz: false,
    griff: griff.id,
    griffzeit,
    wurf: 0,
  };
}

const lasseLos = (koerper: Koerper, steigen: number, wurf: number): Koerper => ({
  ...koerper,
  // Ohne Taste bestimmt der Schwung, wohin es geht
  blick: wurf === 0 ? koerper.blick : wurf > 0 ? 1 : -1,
  griff: '',
  griffzeit: 0,
  steigen,
  luftschritte: GRIFFPAUSE / 3,
  griffpause: GRIFFPAUSE,
  wurf,
});

type Haltepunkt = Pick<Masse, 'hoehe'> & { readonly uhr: number };

/** Lässt die Figur am Griff hängen oder mit Schwung abspringen. */
export function haenge(
  koerper: Koerper,
  griff: Griff,
  { laufen, springt }: Eingabe,
  punkt: Haltepunkt,
): Koerper {
  const haengend = halte(koerper, griff, laufen, punkt);
  if (istReise(griff) && haengend.griffzeit >= griff.dauer) {
    return lasseLos(haengend, AUSWURF[griff.art], 0);
  }
  if (!springt || istSchleuse(griff)) {
    return haengend;
  }
  const { uhr } = punkt;
  const vorher = ortDesGriffs(griff, uhr - 1, haengend.griffzeit - 1);
  const jetzt = ortDesGriffs(griff, uhr, haengend.griffzeit);
  const schwung = (jetzt.x - vorher.x) * SCHRITTE_JE_SEKUNDE;
  return lasseLos(haengend, ABSPRUNG, findeWurf(schwung, laufen));
}
