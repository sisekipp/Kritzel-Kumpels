import type Phaser from 'phaser';
import type { Figurkennung } from '../../protokoll/figuren.ts';
import type { Auftritt } from '../kern/antrieb.ts';
import { figurdaten } from '../kern/figurendaten.ts';
import { Parade } from '../kern/parade.ts';
import { standhoehe, umriss } from '../kern/welt.ts';
import type { Welt } from '../kern/welt.ts';
import { Mitwirkender } from './mitwirkender.ts';

/** Kleiner als die Spielfigur, damit immer klar ist, wen man steuert. */
const MASS = 0.62;

/** Die zuletzt gefundenen Kumpel laufen im Gänsemarsch hinterher. */
export class Kumpelreihe {
  readonly #szene: Phaser.Scene;
  readonly #lage: Phaser.GameObjects.Layer;
  readonly #parade = new Parade();
  readonly #kumpel: Mitwirkender[] = [];
  readonly #anfang: Auftritt;

  constructor(szene: Phaser.Scene, anfang: Auftritt) {
    this.#szene = szene;
    this.#lage = szene.add.layer();
    this.#anfang = anfang;
    this.#parade.schreite(anfang, () => anfang.y);
  }

  schliesseAn(kennung: Figurkennung): void {
    this.#parade.schliesseAn(kennung);
    const nummer = this.#kumpel.length;
    if (this.#parade.reihe.length > nummer) {
      const platz = () => this.#parade.reihe[nummer] ?? this.#anfang;
      const antrieb = {
        get auftritt() {
          return platz();
        },
      };
      const stellung = { mass: MASS, takt: nummer + 1, lage: this.#lage };
      this.#kumpel.push(new Mitwirkender(this.#szene, antrieb, stellung));
    }
  }

  schreite(vorne: Auftritt, welt: Welt): void {
    this.#kumpel.forEach((kumpel) => kumpel.merke());
    this.#parade.schreite(vorne, (ort) => standhoehe(welt, umriss(ort, figurdaten(ort.kennung))));
  }

  verbirg(): void {
    this.#kumpel.forEach((kumpel) => kumpel.verbirg());
  }

  zeige(welt: Welt, anteil: number, vergangenS: number): void {
    this.#kumpel.forEach((kumpel) => kumpel.zeige(welt, anteil, vergangenS));
  }
}
