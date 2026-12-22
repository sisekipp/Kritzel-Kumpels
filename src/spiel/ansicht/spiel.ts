import type Phaser from 'phaser';
import durchlauf from '../../../karten/durchlauf/alles-gefunden.json';
import level1 from '../../../karten/level1.json';
import type { Ablage } from '../kern/ablage.ts';
import { leseAufzeichnung } from '../kern/aufzeichnung.ts';
import { Durchgang } from '../kern/durchgang.ts';
import type { Eingabe } from '../kern/eingabe.ts';
import type { Einstellungen } from '../kern/einstellungen.ts';
import { figurdaten, STARTFIGUR } from '../kern/figurendaten.ts';
import { leseKarte } from '../kern/karte.ts';
import type { Level } from '../kern/level.ts';
import { Selbstlauf } from '../kern/selbstlauf.ts';
import type { Spielbeginn } from '../kern/spielbeginn.ts';
import { standhoehe, umriss } from '../kern/welt.ts';
import type { Punkt } from '../kern/welt.ts';
import type { Fortschritt } from '../netz/fortschritt.ts';
import { Anhalter } from './anhalter.ts';
import { Spielablauf } from './ablauf.ts';
import { malauftraege } from './bilder.ts';
import { Geschichte } from './geschichte.ts';
import { Klang } from './klang.ts';
import { Ladeszene } from './ladeszene.ts';
import { levelauftraege } from './levelbilder.ts';
import { Levelszene } from './levelszene.ts';
import { Qualitaet } from './qualitaetssteuerung.ts';
import { oeffneSpielfenster } from './spielfenster.ts';
import type { Spielfenster } from './spielfenster.ts';
import { Steuerung } from './steuerung.ts';
import { meldeBewegung } from './testspuren.ts';

interface Vorgaben {
  readonly einstellungen: Einstellungen;
  readonly beginn: Spielbeginn;
  readonly ablage: Ablage;
  readonly fortschritt: Fortschritt;
}

function findeStart({ start, welt }: Level, ort: number | undefined): Punkt {
  if (ort === undefined) {
    return start;
  }
  const obenDrauf = umriss({ x: ort, y: 0 }, figurdaten(STARTFIGUR));
  return { x: ort, y: Math.max(0, standhoehe(welt, obenDrauf)) };
}

function zeigeLadestand(anteil: number): void {
  document.documentElement.style.setProperty('--geladen', String(anteil));
}

/** Fragt die Tasten einmal je Zeitschritt ab und hinterlässt dabei Spuren für die Tests. */
function verfolgeEingaben(steuerung: Steuerung): { naechste(): Eingabe } {
  return {
    naechste: () => {
      const eingabe = steuerung.stand.naechste();
      meldeBewegung(eingabe);
      return eingabe;
    },
  };
}

/** Führt vom Ladebalken zur Geschichte oder, wenn sie schon bekannt ist, direkt ins Level. */
function baueLadeszene(
  { einstellungen, beginn, fortschritt }: Vorgaben,
  level: Level,
  allesGeladen: () => void,
): Ladeszene {
  const mitGeschichte = fortschritt.istNeu && beginn.ort === undefined && !einstellungen.messung;
  return new Ladeszene({
    auftraege: (texturen) => [...malauftraege(texturen), ...levelauftraege(texturen, level)],
    zeige: zeigeLadestand,
    fertig: (szene) => {
      if (!einstellungen.messung) {
        fortschritt.beginneAbgleich();
        allesGeladen();
      }
      szene.scene.start(mitGeschichte ? 'geschichte' : 'level');
    },
  });
}

function baueQualitaet({ einstellungen }: Vorgaben, fenster: Spielfenster): Qualitaet {
  const fest = einstellungen.messung || new URLSearchParams(location.search).has('stufe');
  return new Qualitaet(einstellungen.stufe, fest, fenster.setzeStufe);
}

/** Für Messläufe: der aufgezeichnete Durchgang mit allen Funden, bei jedem Mal genau gleich. */
function beginneSelbstlauf(level: Level): Durchgang {
  const eingaben = new Selbstlauf(leseAufzeichnung(durchlauf), (zu) => void durchgang.wechsle(zu));
  const durchgang = new Durchgang(level, { eingaben, funde: [] });
  return durchgang;
}

/** Setzt das Spiel zusammen und startet es: laden, Geschichte beim ersten Mal, dann Level 1. */
export function starteSpiel(vorgaben: Vorgaben): Phaser.Game {
  const { einstellungen, beginn, ablage, fortschritt } = vorgaben;
  const level = leseKarte(level1);
  const [klang, anhalter] = [new Klang(ablage.tonwahl), new Anhalter()];
  const buehne = document.querySelector<HTMLElement>('#spiel') ?? document.body;
  const selbstlaufend = einstellungen.messung && beginn.ort === undefined;
  const wechsle = () => levelszene.wechsle();
  const steuerung = new Steuerung(buehne, (befehl) =>
    befehl === 'pause' ? ablauf.pausiere() : wechsle(),
  );
  const teile = { ablage, fortschritt, klang, anhalter, level };
  const beginneNeu = () => void levelszene.scene.restart();
  const ablauf = new Spielablauf(teile, steuerung, { wechsle, beginneNeu, selbstlaufend });
  const fenster = oeffneSpielfenster(einstellungen.stufe);
  const tasten = verfolgeEingaben(steuerung);
  const start = findeStart(level, beginn.ort);
  const levelszene = new Levelszene({
    klang,
    anhalter,
    beobachter: ablauf,
    qualitaet: baueQualitaet(vorgaben, fenster),
    neuerDurchgang: () => {
      const { figuren: funde } = fortschritt.stand;
      return selbstlaufend
        ? beginneSelbstlauf(level)
        : new Durchgang(level, { eingaben: tasten, funde, start });
    },
  });
  fortschritt.beobachte(() => levelszene.uebernimmFunde(fortschritt.stand.figuren));
  const laden = baueLadeszene(vorgaben, level, () => ablauf.allesGeladen());
  return fenster.starte([laden, new Geschichte({ level, klang, anhalter }), levelszene]);
}
