import type Phaser from 'phaser';
import type { Stroemung } from '../../kern/bauteile/neuteile.ts';
import { BODENLINIE } from '../../kern/karte.ts';
import { WINDSTRICH } from '../levelbilder.ts';
import { FEINHEIT } from '../papier/zeichenblatt.ts';

/** Eine Strähne je so viel Fläche, aber nie mehr als nötig. */
const FLAECHE_JE_STRICH = 90_000;
const HOECHSTENS = 9;
/** Schneller als die Figur getrieben wird, sonst wirkte der Wind müde. */
const VORSPRUNG = 1.7;

interface Straehne {
  readonly bild: Phaser.GameObjects.Image;
  readonly stroemung: Stroemung;
  readonly versatz: number;
}

/** Striche, die mit Seitenwind oder Strömung vorbeiziehen. */
export class Stroemungsschau {
  readonly #straehnen: readonly Straehne[];

  constructor(szene: Phaser.Scene, stroemungen: readonly Stroemung[], farbe: number) {
    this.#straehnen = stroemungen.flatMap((stroemung) => {
      const { links, rechts, unten, oben } = stroemung.flaeche;
      const flaeche = (rechts - links) * (oben - unten);
      const anzahl = Math.min(HOECHSTENS, Math.max(2, Math.round(flaeche / FLAECHE_JE_STRICH)));
      return Array.from({ length: anzahl }, (_, i) => ({
        stroemung,
        versatz: (i * 0.618) % 1,
        bild: szene.add
          .image(0, BODENLINIE - unten - ((i + 0.5) / anzahl) * (oben - unten), WINDSTRICH)
          .setScale((Math.sign(stroemung.tempo) * 0.7) / FEINHEIT, 0.6 / FEINHEIT)
          .setTint(farbe),
      }));
    });
  }

  zeige(sekunden: number): void {
    for (const { bild, stroemung, versatz } of this.#straehnen) {
      const { flaeche, tempo } = stroemung;
      const weite = flaeche.rechts - flaeche.links;
      const runde = ((sekunden * Math.abs(tempo) * VORSPRUNG) / weite + versatz) % 1;
      bild.x = tempo > 0 ? flaeche.links + runde * weite : flaeche.rechts - runde * weite;
      bild.alpha = Math.sin(runde * Math.PI) * 0.75;
    }
  }
}
