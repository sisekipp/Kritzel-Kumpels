import type { Eingabe } from '../eingabe.ts';
import type { Koerper } from '../koerper.ts';
import { ueberschneiden, umkreis } from '../welt.ts';
import type { Kasten, Masse, Punkt } from '../welt.ts';
import { unterwegs } from './bahnen.ts';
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

/** Wo man den Griff zur Zeit `uhr` zu fassen bekommt. Eine Liane schwingt wie ein Pendel. */
export function ortDesGriffs(griff: Griff, uhr: number): Punkt {
  if (griff.art === 'ballon') {
    return unterwegs(griff, uhr);
  }
  const { ort, laenge, ausschlag, dauer } = griff;
  const winkel = (ausschlag / laenge) * Math.sin((uhr / dauer) * 2 * Math.PI);
  return { x: ort.x + Math.sin(winkel) * laenge, y: ort.y - Math.cos(winkel) * laenge };
}

/** Findet den Griff, den eine Figur im Sprung gerade zu fassen bekommt. */
export function greifeZu(
  { griffe }: Bauteile,
  { amBoden, luftschritte, griffpause }: Koerper,
  flaeche: Kasten,
  uhr: number,
): Griff | undefined {
  if (amBoden || griffpause > 0 || luftschritte < GRIFFPAUSE) {
    return undefined;
  }
  const oberkoerper = { ...flaeche, unten: (flaeche.unten + flaeche.oben) / 2 };
  return griffe.find((griff) =>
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

/** Lässt die Figur am Griff hängen oder mit Schwung abspringen. */
export function haenge(
  koerper: Koerper,
  griff: Griff,
  { laufen, springt }: Eingabe,
  { hoehe, uhr }: Pick<Masse, 'hoehe'> & { uhr: number },
): Koerper {
  const { x, y } = ortDesGriffs(griff, uhr);
  const haengend = {
    ...koerper,
    x,
    y: y - hoehe * HANDHOEHE,
    blick: laufen === 0 ? koerper.blick : laufen,
    steigen: 0,
    amBoden: false,
    sprungwunsch: 0,
    luftsprungFrei: true,
    einsatz: false,
    griff: griff.id,
    wurf: 0,
  };
  if (!springt) {
    return haengend;
  }
  const schwung = (x - ortDesGriffs(griff, uhr - 1).x) * SCHRITTE_JE_SEKUNDE;
  const wurf = findeWurf(schwung, laufen);
  return {
    ...haengend,
    // Ohne Taste bestimmt der Schwung, wohin es geht
    blick: wurf === 0 ? haengend.blick : wurf > 0 ? 1 : -1,
    griff: '',
    steigen: ABSPRUNG,
    luftschritte: GRIFFPAUSE / 3,
    griffpause: GRIFFPAUSE,
    wurf,
  };
}
