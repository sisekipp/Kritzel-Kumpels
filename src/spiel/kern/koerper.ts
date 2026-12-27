import { GEWOEHNLICH, istNass } from './bauteile/umgebung.ts';
import type { Umgebung } from './bauteile/umgebung.ts';
import type { Eingabe } from './eingabe.ts';
import { figurdaten } from './figurendaten.ts';
import { tempoDurchFaehigkeit } from './faehigkeiten/index.ts';
import type { Koerper } from './koerperzustand.ts';
import { luftDarueber, schiebe, standhoehe, STUFE, umriss } from './welt.ts';
import type { Welt } from './welt.ts';
import { SCHRITT_MS } from './zeitschritt.ts';

const SCHRITT_S = SCHRITT_MS / 1000;
const LAUFTEMPO = 420;
const SPRUNGTEMPO = 1150;
const SCHWERKRAFT = 3000;
const SCHNELLSTER_FALL = -1500;
/** 100 ms: So lange nach der Kante zählt ein Sprung noch wie vom Boden. */
const KARENZ = 6;
/** Ein 100 ms vor der Landung gedrückter Sprung wirkt noch im ersten Schritt am Boden. */
const SPRUNGPUFFER = 8;
const WASSER = {
  schwerkraft: 0.28,
  lauftempo: 0.72,
  schwimmzug: 560,
  satz: 1000,
  sinken: -230,
} as const;
/** Aufwind trägt stärker, als die Schwerkraft zieht, aber nur bis zu diesem Tempo. */
const WIND = { schub: 88, hoechstens: 560 } as const;
/** Jeder Druck auf die Sprungtaste ist ein Flügelschlag, dazwischen segelt die Figur. */
const FLUEGEL = { schlag: 640, schwerkraft: 0.36, sinken: -210 } as const;
/** So viel von der gewünschten Geschwindigkeit nimmt die Figur auf Eis je Schritt an. */
const HALT_AUF_EIS = 0.045;
/** Im Flug aus der Kanone lässt sich nur noch wenig lenken. */
const LENKUNG = 160;

/** Schleudert die Figur nach oben, gleich hoch bei jeder Schwerkraft. */
export function federe(koerper: Koerper, hoehe: number, schwerkraft = 1): Koerper {
  return {
    ...koerper,
    steigen: Math.sqrt(2 * SCHWERKRAFT * schwerkraft * hoehe),
    amBoden: false,
    luftschritte: KARENZ + 1,
    luftsprungFrei: true,
    sprungwunsch: 0,
    wurf: 0,
  };
}

/** Im Wasser und mit Flügeln wirkt jeder Druck auf die Sprungtaste, so oft man will. */
function schwimme(koerper: Koerper, eingabe: Eingabe, zug: number): Koerper {
  // Für den Doppelsprung fehlt dabei der Halt; danach ist er sofort wieder da
  const nass = { ...koerper, luftsprungFrei: false, wurf: 0, sprungwunsch: 0 };
  const bereit = eingabe.springt
    ? { ...nass, steigen: zug, luftschritte: KARENZ + 1, einsatz: false }
    : tempoDurchFaehigkeit(nass, eingabe);
  return { ...bereit, luftsprungFrei: true };
}

/** Wo jeder Druck auf die Sprungtaste gleich wirkt, und wie stark. */
const ZUEGE: Readonly<Partial<Record<Umgebung['auftrieb'], number>>> = {
  wasser: WASSER.schwimmzug,
  oberflaeche: WASSER.satz,
  fluegel: FLUEGEL.schlag,
};

function springe(koerper: Koerper, eingabe: Eingabe, umgebung: Umgebung): Koerper {
  const { auftrieb } = umgebung;
  const zug = ZUEGE[auftrieb];
  if (zug !== undefined) {
    return schwimme(koerper, eingabe, zug);
  }
  const sprungwunsch = eingabe.springt ? SPRUNGPUFFER : Math.max(0, koerper.sprungwunsch - 1);
  if (sprungwunsch > 0 && koerper.luftschritte <= KARENZ) {
    return { ...koerper, steigen: SPRUNGTEMPO, luftschritte: KARENZ + 1, sprungwunsch: 0 };
  }
  const bereit = tempoDurchFaehigkeit({ ...koerper, sprungwunsch }, eingabe);
  return auftrieb === 'wind' && bereit.steigen < WIND.hoechstens
    ? { ...bereit, steigen: Math.min(WIND.hoechstens, bereit.steigen + WIND.schub) }
    : bereit;
}

function waehleTempo(
  { schwung, wurf }: Koerper,
  laufen: Eingabe['laufen'],
  umgebung: Umgebung,
): number {
  if (wurf !== 0) {
    return wurf + laufen * LENKUNG;
  }
  const nass = istNass(umgebung) ? WASSER.lauftempo : 1;
  const ziel = laufen * LAUFTEMPO * umgebung.lauftempo * nass;
  return umgebung.glatt ? schwung + (ziel - schwung) * HALT_AUF_EIS : ziel;
}

function laufe(
  koerper: Koerper,
  laufen: Eingabe['laufen'],
  welt: Welt,
  umgebung: Umgebung,
): Koerper {
  const flaeche = umriss(koerper, figurdaten(koerper.kennung));
  const tempo = waehleTempo(koerper, laufen, umgebung);
  const wunsch = (tempo + umgebung.schub) * SCHRITT_S;
  const weg = schiebe(welt, flaeche, wunsch);
  const prallt = Math.abs(weg) < Math.abs(wunsch);
  return {
    ...koerper,
    x: koerper.x + weg,
    blick: laufen === 0 ? koerper.blick : laufen,
    schwung: prallt ? 0 : tempo,
    wurf: prallt ? 0 : koerper.wurf,
  };
}

function lande(koerper: Koerper, y: number): Koerper {
  return {
    ...koerper,
    y,
    steigen: 0,
    amBoden: true,
    luftschritte: 0,
    luftsprungFrei: true,
    wurf: 0,
    griffpause: 0,
  };
}

/** Tempo nach oben im nächsten Schritt. Wasser bremst jeden Fall zu einem sanften Sinken. */
function falle(steigen: number, umgebung: Umgebung): number {
  if (umgebung.auftrieb === 'fluegel') {
    return Math.max(FLUEGEL.sinken, steigen - SCHWERKRAFT * FLUEGEL.schwerkraft * SCHRITT_S);
  }
  const nass = istNass(umgebung);
  const zug = SCHWERKRAFT * umgebung.schwerkraft * (nass ? WASSER.schwerkraft : 1);
  return Math.max(nass ? WASSER.sinken : SCHNELLSTER_FALL, steigen - zug * SCHRITT_S);
}

/** Im Stehen folgt die Figur Hügeln, im Fallen landet sie auf der höchsten Fläche unter ihr. */
function folgeSchwerkraft(koerper: Koerper, welt: Welt, umgebung: Umgebung): Koerper {
  const flaeche = umriss(koerper, figurdaten(koerper.kennung));
  const weg = Math.min(koerper.steigen * SCHRITT_S, luftDarueber(welt, flaeche));
  const boden = standhoehe(welt, flaeche);
  const haftung = koerper.luftschritte === 0 ? STUFE : 0;
  if (koerper.steigen <= 0 && koerper.y + weg <= boden + haftung) {
    return lande(koerper, boden);
  }
  const gestossen = weg < koerper.steigen * SCHRITT_S;
  return {
    ...koerper,
    y: koerper.y + weg,
    steigen: gestossen ? 0 : falle(koerper.steigen, umgebung),
    amBoden: false,
    luftschritte: koerper.luftschritte + 1,
    griffpause: Math.max(0, koerper.griffpause - 1),
  };
}

/** Ein fester Zeitschritt. Dieselben Eingaben ergeben immer denselben Weg. */
export function bewege(
  koerper: Koerper,
  eingabe: Eingabe,
  welt: Welt,
  umgebung: Umgebung = GEWOEHNLICH,
): Koerper {
  const bereit = springe(koerper, eingabe, umgebung);
  return folgeSchwerkraft(laufe(bereit, eingabe.laufen, welt, umgebung), welt, umgebung);
}
