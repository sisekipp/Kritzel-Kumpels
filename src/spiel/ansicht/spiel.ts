import type Phaser from 'phaser';
import type { Figurkennung } from '../../protokoll/figuren.ts';
import type { Ablage } from '../kern/ablage.ts';
import type { Eingabe } from '../kern/eingabe.ts';
import type { Einstellungen } from '../kern/einstellungen.ts';
import { LEVELVERZEICHNIS } from '../kern/levelverzeichnis.ts';
import type { Spielbeginn } from '../kern/spielbeginn.ts';
import type { Fortschritt } from '../netz/fortschritt.ts';
import { Anhalter } from './anhalter.ts';
import { Spielablauf } from './ablauf.ts';
import { grundbilder, maleBild } from './bilder.ts';
import { Bildervorrat } from './bildervorrat.ts';
import { baueDurchgang } from './durchgangsbau.ts';
import { Geschichte } from './geschichte.ts';
import { kartenauftraege } from './kartenbilder.ts';
import { Kartenszene } from './kartenszene.ts';
import { Klang } from './klang.ts';
import { Ladeszene } from './ladeszene.ts';
import { fundbilder } from './levelbilder.ts';
import { Levelladeszene } from './levelladeszene.ts';
import { Levelszene } from './levelszene.ts';
import { Levelwahl, liesLevel } from './levelwahl.ts';
import { Qualitaet } from './qualitaetssteuerung.ts';
import { oeffneSpielfenster } from './spielfenster.ts';
import type { Spielfenster } from './spielfenster.ts';
import { baueWettlauf } from './spielart/wettlaufbau.ts';
import { Steuerung } from './steuerung.ts';
import { meldeBewegung } from './testspuren.ts';

interface Vorgaben {
  readonly einstellungen: Einstellungen;
  readonly beginn: Spielbeginn;
  readonly ablage: Ablage;
  readonly fortschritt: Fortschritt;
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

interface Bestand {
  readonly wahl: Levelwahl;
  readonly vorrat: Bildervorrat;
}

/** Führt vom Ladebalken zur Geschichte oder, wenn sie schon bekannt ist, zur Karte. */
function baueLadeszene(
  vorgaben: Vorgaben,
  { wahl, vorrat }: Bestand,
  allesGeladen: () => void,
): Ladeszene {
  const { einstellungen, fortschritt } = vorgaben;
  const ersteSzene = waehleErsteSzene(vorgaben);
  return new Ladeszene({
    auftraege: (texturen) => [
      ...[...grundbilder(), ...fundbilder()].map((bild) => () => maleBild(texturen, bild)),
      // Auf der Karte ist noch offen, welches Level es wird
      ...(ersteSzene === 'karte' ? [] : vorrat.auftraege(texturen, wahl)),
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

const findeBuehne = () => document.querySelector<HTMLElement>('#spiel') ?? document.body;

/** Setzt das Spiel zusammen und startet es: laden, Geschichte beim ersten Mal, dann die Karte. */
export function starteSpiel(vorgaben: Vorgaben): Phaser.Game {
  const { einstellungen, beginn, ablage, fortschritt } = vorgaben;
  const [klang, anhalter, vorrat] = [new Klang(ablage.tonwahl), new Anhalter(), new Bildervorrat()];
  const wahl = new Levelwahl(beginn.eintrag);
  const selbstlaufend = einstellungen.messung && beginn.ort === undefined;
  const wechsle = (zu?: Figurkennung) => levelszene.wechsle(zu);
  const steuerung = new Steuerung(findeBuehne(), (befehl) =>
    befehl === 'pause' ? ablauf.pausiere() : wechsle(),
  );
  const ablauf = new Spielablauf({ ablage, fortschritt, klang, anhalter, wahl }, steuerung, {
    wechsle,
    beginneNeu: () => void levelszene.scene.restart(),
    zurKarte: () => void levelszene.scene.start('karte'),
    selbstlaufend,
  });
  const fenster = oeffneSpielfenster(einstellungen.stufe);
  const tasten = verfolgeEingaben(steuerung);
  const qualitaet = baueQualitaet(vorgaben, fenster);
  const umgebung = { wahl, klang, anhalter, beobachter: ablauf, qualitaet };
  const karte = new Kartenszene({ ...umgebung, steuerung, tasten, fortschritt });
  const levelszene = new Levelszene({
    ...umgebung,
    melder: ablauf.melder,
    neuerDurchgang: baueDurchgang({ wahl, tasten, fortschritt, beginn, selbstlaufend }),
    neuerWettlauf: () => baueWettlauf(wahl),
  });
  fortschritt.beobachte(() => {
    levelszene.uebernimmFunde(fortschritt.stand.figuren);
    karte.frischeAuf();
  });
  return fenster.starte([
    baueLadeszene(vorgaben, { wahl, vorrat }, () => ablauf.allesGeladen()),
    new Geschichte({ level: liesLevel(LEVELVERZEICHNIS[0]), klang, anhalter }),
    karte,
    new Levelladeszene({ wahl, vorrat, anhalter, klang }),
    levelszene,
  ]);
}
