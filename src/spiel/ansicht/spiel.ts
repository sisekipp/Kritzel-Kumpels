import type Phaser from 'phaser';
import durchlauf from '../../../karten/durchlauf/level1-alles-gefunden.json';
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
import { kartenauftraege } from './kartenbilder.ts';
import { Kartenszene } from './kartenszene.ts';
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

/** Messläufe und Adressen mit einem Ort oder Level überspringen Geschichte und Karte. */
function waehleErsteSzene({ einstellungen, beginn, fortschritt }: Vorgaben): string {
  if (einstellungen.messung || beginn.imLevel || beginn.ort !== undefined) {
    return 'level';
  }
  return fortschritt.istNeu ? 'geschichte' : 'karte';
}

/** Führt vom Ladebalken zur Geschichte oder, wenn sie schon bekannt ist, zur Karte. */
function baueLadeszene(vorgaben: Vorgaben, level: Level, allesGeladen: () => void): Ladeszene {
  const { einstellungen, fortschritt } = vorgaben;
  const ersteSzene = waehleErsteSzene(vorgaben);
  return new Ladeszene({
    auftraege: (texturen) => [
      ...malauftraege(texturen),
      ...levelauftraege(texturen, level),
      ...(einstellungen.messung ? [] : kartenauftraege(texturen)),
    ],
    zeige: zeigeLadestand,
    fertig: (szene) => {
      if (!einstellungen.messung) {
        fortschritt.beginneAbgleich();
        allesGeladen();
      }
      szene.scene.start(ersteSzene);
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

const findeBuehne = () => document.querySelector<HTMLElement>('#spiel') ?? document.body;

/** Setzt das Spiel zusammen und startet es: laden, Geschichte beim ersten Mal, dann die Karte. */
export function starteSpiel(vorgaben: Vorgaben): Phaser.Game {
  const { einstellungen, beginn, ablage, fortschritt } = vorgaben;
  const [level, klang, anhalter] = [leseKarte(level1), new Klang(ablage.tonwahl), new Anhalter()];
  const selbstlaufend = einstellungen.messung && beginn.ort === undefined;
  const wechsle = () => levelszene.wechsle();
  const steuerung = new Steuerung(findeBuehne(), (befehl) =>
    befehl === 'pause' ? ablauf.pausiere() : wechsle(),
  );
  const teile = { ablage, fortschritt, klang, anhalter, level };
  const ablauf = new Spielablauf(teile, steuerung, {
    wechsle,
    beginneNeu: () => void levelszene.scene.restart(),
    zurKarte: () => void levelszene.scene.start('karte'),
    selbstlaufend,
  });
  const fenster = oeffneSpielfenster(einstellungen.stufe);
  const tasten = verfolgeEingaben(steuerung);
  const start = findeStart(level, beginn.ort);
  const umgebung = {
    klang,
    anhalter,
    beobachter: ablauf,
    qualitaet: baueQualitaet(vorgaben, fenster),
  };
  const karte = new Kartenszene({ ...umgebung, steuerung, tasten, fortschritt, level });
  const levelszene = new Levelszene({
    ...umgebung,
    neuerDurchgang: () =>
      selbstlaufend
        ? beginneSelbstlauf(level)
        : new Durchgang(level, { eingaben: tasten, funde: fortschritt.stand.figuren, start }),
  });
  fortschritt.beobachte(() => {
    levelszene.uebernimmFunde(fortschritt.stand.figuren);
    karte.frischeAuf();
  });
  const laden = baueLadeszene(vorgaben, level, () => ablauf.allesGeladen());
  return fenster.starte([laden, new Geschichte({ level, klang, anhalter }), karte, levelszene]);
}
