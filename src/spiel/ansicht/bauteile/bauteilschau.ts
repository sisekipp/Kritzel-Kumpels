import type Phaser from 'phaser';
import type { Vorfall } from '../../kern/bauteile/wirkung.ts';
import type { Level, Levelzustand } from '../../kern/level.ts';
import type { Punkt } from '../../kern/welt.ts';
import type { Weltbild } from '../papier/welten/weltbild.ts';
import { Fahrschau } from './fahrschau.ts';
import { Festteile } from './festteile.ts';
import { Griffschau } from './griffschau.ts';
import { Laufteile } from './laufteile.ts';
import type { Augenblick } from './laufteile.ts';
import { Umwelt } from './umwelt.ts';

/** Zeichnet alle Bauteile eines Levels und lässt sie auf die Figur antworten. */
export class Bauteilschau {
  readonly #fest: Festteile;
  readonly #lauf: Laufteile;
  readonly #umwelt: Umwelt;
  readonly #fahr: Fahrschau;
  readonly #griffe: Griffschau;
  #sekunden = 0;

  constructor(szene: Phaser.Scene, level: Level, zustand: Levelzustand, weltbild: Weltbild) {
    this.#umwelt = new Umwelt(szene, level.teile, weltbild.aufwind);
    this.#fahr = new Fahrschau(szene, level.teile, weltbild.aufwind);
    this.#fest = new Festteile(szene, level, zustand);
    this.#lauf = new Laufteile(szene, level.teile);
    this.#griffe = new Griffschau(szene, level.teile, weltbild.ballon === 'saurier');
  }

  stelleVorneAuf(): void {
    this.#umwelt.stelleVorneAuf();
  }

  zeige(augenblick: Augenblick): void {
    this.#sekunden = augenblick.sekunden;
    this.#umwelt.zeige(this.#sekunden, augenblick.vergangenS);
    this.#fahr.zeige(augenblick);
    this.#griffe.zeige(augenblick.uhr, this.#sekunden, augenblick.vergangenS);
    this.#fest.zeige(this.#sekunden, augenblick.zaubert);
    this.#lauf.zeige(augenblick);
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

  schalte(gruppe: string): void {
    this.#fest.schalte(gruppe);
  }

  nimmStern(id: string): Punkt | undefined {
    return this.#fest.nimmStern(id);
  }
}
