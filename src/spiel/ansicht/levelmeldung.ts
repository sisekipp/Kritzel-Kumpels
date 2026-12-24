import type { Figurkennung } from '../../protokoll/figuren.ts';
import type { Durchgang } from '../kern/durchgang.ts';
import type { Fortschritt } from '../netz/fortschritt.ts';
import type { Anzeige } from './anzeige.ts';
import type { Klang } from './klang.ts';
import type { Levelwahl } from './levelwahl.ts';

/** Neuigkeiten aus dem laufenden Level, die auch außerhalb des Bildes zu sehen oder zu hören sind. */
export interface Levelmelder {
  stift(anzahl: number): void;
  fund(kennung: Figurkennung): void;
  figur(durchgang: Durchgang): void;
  /** Alle Sterne dieses Durchgangs. */
  stern(sterne: ReadonlySet<string>): void;
  /** Rest des Zaubers zwischen 0 und 1, einmal je Bild. */
  zauber(rest: number): void;
  rat(text: string): void;
  zuEng(): void;
}

interface Empfaenger {
  readonly wahl: Levelwahl;
  readonly fortschritt: Fortschritt;
  readonly anzeige: Anzeige;
  readonly klang: Klang;
}

/** In der Karte heißen die Sterne „1“ bis „3“, im Spielstand hat jeder ein eigenes Bit. */
const alsBits = (sterne: ReadonlySet<string>): number =>
  [...sterne].reduce((bits, id) => bits | (1 << (Number(id) - 1)), 0);

/** Zeigt Neuigkeiten an und hält sie im Spielstand fest. */
export class Levelmeldung implements Levelmelder {
  readonly #an: Empfaenger;
  #zaubert = false;

  constructor(an: Empfaenger) {
    this.#an = an;
  }

  beginne(durchgang: Durchgang): void {
    this.#an.anzeige.beginneLevel(durchgang.level);
    this.figur(durchgang);
  }

  stift(anzahl: number): void {
    this.#an.anzeige.zeigeStifte(anzahl);
    this.#an.fortschritt.merke(this.#nummer, { stifte: anzahl });
  }

  fund(kennung: Figurkennung): void {
    this.#an.fortschritt.finde(kennung);
    this.#an.anzeige.feiereFund(kennung);
  }

  figur(durchgang: Durchgang): void {
    const { auswahl, gebraucht, naechste, spieler } = durchgang;
    const aktuelle = spieler.auftritt.kennung;
    this.#an.anzeige.zeigeFigur({ aktuelle, auswahl, gebraucht, naechste });
  }

  stern(sterne: ReadonlySet<string>): void {
    const bits = alsBits(sterne);
    this.#an.anzeige.zeigeSterne(bits);
    this.#an.fortschritt.merke(this.#nummer, { sterne: bits });
  }

  zauber(rest: number): void {
    this.#an.anzeige.zeigeZauber(rest);
    if (rest > 0 !== this.#zaubert) {
      this.#zaubert = rest > 0;
      this.#an.klang.setzeZauber(this.#zaubert);
    }
  }

  rat(text: string): void {
    this.#an.anzeige.zeigeHinweis(text);
  }

  zuEng(): void {
    this.#an.anzeige.zeigeHinweis('Hier ist es zu eng!');
  }

  get #nummer(): number {
    return this.#an.wahl.eintrag.nummer;
  }
}
