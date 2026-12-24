import Phaser from 'phaser';
import type { Anhalter } from './anhalter.ts';
import type { Bildervorrat } from './bildervorrat.ts';
import { raeumeKarte } from './kartenblaetter.ts';
import type { Klang } from './klang.ts';
import type { Levelwahl } from './levelwahl.ts';
import { Malschlange } from './malschlange.ts';
import { baue } from './seitenteile.ts';
import { meldeBereit } from './testspuren.ts';

/** So lange ist die Titelkarte mindestens zu lesen. */
const TITELDAUER_MS = 1500;

interface Ladeumgebung {
  readonly wahl: Levelwahl;
  readonly vorrat: Bildervorrat;
  readonly anhalter: Anhalter;
  readonly klang: Klang;
}

/** Zeigt die Titelkarte des Levels und malt währenddessen seine Welt. */
export class Levelladeszene extends Phaser.Scene {
  readonly #umgebung: Ladeumgebung;
  readonly #nummer = baue('p', '');
  readonly #name = baue('h2', '');
  readonly #lied = baue('p', 'liedtitel');
  readonly #tafel = baue('div', 'titelkarte', this.#nummer, this.#name, this.#lied);
  #schlange = new Malschlange([]);
  #vergangenMs = 0;

  constructor(umgebung: Ladeumgebung) {
    super('levelladen');
    this.#umgebung = umgebung;
    this.#tafel.role = 'status';
    this.#tafel.hidden = true;
    document.body.append(this.#tafel);
  }

  create(): void {
    const { wahl, vorrat, anhalter, klang } = this.#umgebung;
    const { nummer, name, welt } = wahl.eintrag;
    this.#nummer.textContent = `Level ${nummer}`;
    this.#name.textContent = name;
    klang.geheNach(welt);
    this.#lied.textContent = `♪ ${klang.liedtitel}`;
    this.#tafel.dataset['welt'] = welt;
    this.#tafel.hidden = false;
    this.#vergangenMs = 0;
    raeumeKarte(this.textures);
    this.#schlange = new Malschlange(vorrat.auftraege(this.textures, wahl));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.#tafel.hidden = true;
    });
    meldeBereit('levelladen');
    anhalter.begleite(this);
  }

  override update(_zeitMs: number, deltaMs: number): void {
    this.#vergangenMs += deltaMs;
    if (this.#schlange.maleWeiter() === 1 && this.#vergangenMs >= TITELDAUER_MS) {
      this.scene.start('level');
    }
  }
}
