import type Phaser from 'phaser';
import type { Vorfall } from '../../kern/bauteile/wirkung.ts';
import type { Level, Levelzustand } from '../../kern/level.ts';
import type { Punkt } from '../../kern/welt.ts';
import type { Weltbild } from '../papier/welten/weltbild.ts';
import { Fahrschau } from './fahrschau.ts';
import { Festteile } from './festteile.ts';
import { Griffschau } from './griffschau.ts';
import { Hindernisschau } from './hindernisschau.ts';
import { Laufteile } from './laufteile.ts';
import type { Augenblick } from './laufteile.ts';
import { Lorenschau } from './lorenschau.ts';
import { Nachgebeschau } from './nachgebeschau.ts';
import { Reittierschau } from './reittierschau.ts';
import { Reiseschau } from './reiseschau.ts';
import { Umwelt } from './umwelt.ts';
import { Wegschau } from './wegschau.ts';

/** Zeichnet alle Bauteile eines Levels und lässt sie auf die Figur antworten. */
export class Bauteilschau {
  readonly #fest: Festteile;
  readonly #lauf: Laufteile;
  readonly #umwelt: Umwelt;
  readonly #fahr: Fahrschau;
  readonly #griffe: Griffschau;
  readonly #nachgebe: Nachgebeschau;
  readonly #loren: Lorenschau;
  readonly #reittiere: Reittierschau;
  readonly #reisen: Reiseschau;
  readonly #wege: Wegschau;
  readonly #hindernisse: Hindernisschau;
  #sekunden = 0;

  constructor(szene: Phaser.Scene, level: Level, zustand: Levelzustand, weltbild: Weltbild) {
    this.#umwelt = new Umwelt(szene, level.teile, weltbild.aufwind);
    this.#fahr = new Fahrschau(szene, level.teile, weltbild);
    this.#reittiere = new Reittierschau(szene, level.teile.reittiere, weltbild);
    this.#wege = new Wegschau(szene, level.teile);
    this.#fest = new Festteile(szene, level, zustand);
    this.#loren = new Lorenschau(szene, level.teile.reittiere);
    this.#nachgebe = new Nachgebeschau(szene, level.teile);
    this.#hindernisse = new Hindernisschau(szene, level.hindernisse);
    this.#lauf = new Laufteile(szene, level.teile);
    this.#reisen = new Reiseschau(szene, level.teile);
    this.#griffe = new Griffschau(szene, level.teile, weltbild.ballon === 'saurier');
  }

  stelleVorneAuf(): void {
    this.#loren.stelleVorneAuf();
    this.#reisen.stelleVorneAuf();
    this.#umwelt.stelleVorneAuf();
  }

  zeige(augenblick: Augenblick): void {
    this.#sekunden = augenblick.sekunden;
    this.#umwelt.zeige(this.#sekunden, augenblick.vergangenS);
    this.#fahr.zeige(augenblick);
    this.#griffe.zeige(augenblick.uhr, this.#sekunden, augenblick.vergangenS);
    this.#fest.zeige(this.#sekunden, augenblick.zaubert);
    this.#lauf.zeige(augenblick);
    this.#nachgebe.zeige(augenblick.lagen, this.#sekunden);
    this.#loren.zeige(augenblick);
    this.#reittiere.zeige(augenblick);
    this.#reisen.zeige(augenblick.gast, this.#sekunden);
    this.#wege.zeige(augenblick.gast, augenblick.uhr, this.#sekunden);
    this.#hindernisse.zeige(this.#sekunden);
  }

  zeigeVorfall({ art, id }: Vorfall): void {
    switch (art) {
      case 'gefedert':
        this.#fest.federe(id);
        break;
      case 'geschossen':
        this.#fest.schiesse(id);
        break;
      case 'gehuepft':
        this.#lauf.druecke(id, this.#sekunden);
        break;
      case 'angestossen':
        this.#fest.stupse(id);
        break;
      case 'geklungen':
        this.#nachgebe.schlageAn(id, this.#sekunden);
        break;
      default:
    }
  }

  /** Jemand springt ins Wasser oder heraus; `tempo` nach oben ist positiv. */
  platsche(ort: Punkt, tempo: number): void {
    this.#umwelt.platsche(ort, tempo);
  }

  leereKiste(id: string): Punkt | undefined {
    return this.#fest.leere(id);
  }

  /** Müll, Feuer oder Schlafriese verschwinden, am Bauplatz entsteht eine Brücke. */
  beseitige(id: string): Punkt | undefined {
    return this.#hindernisse.beseitige(id);
  }

  schalte(gruppe: string): void {
    this.#fest.schalte(gruppe);
  }

  nimmStern(id: string): Punkt | undefined {
    return this.#fest.nimmStern(id);
  }
}
