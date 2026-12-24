import type Phaser from 'phaser';
import { bodenhoehe, KEHRT_UM, laeuftMit } from '../../kern/bauteile/reittiere.ts';
import type { Ritte } from '../../kern/bauteile/reittiere.ts';
import type { Reittier } from '../../kern/bauteile/teile.ts';
import { BODENLINIE } from '../../kern/karte.ts';
import type { Hoehenlinie } from '../../kern/welt.ts';
import { RAND } from '../papier/pappteile.ts';
import { GLEISKACHEL } from '../papier/reiseteile.ts';
import { FEINHEIT } from '../papier/zeichenblatt.ts';
import { findeBoecke, gleisbock, NEUBILD } from './neubilder.ts';

type Bild = Phaser.GameObjects.Image;

const MASS = 1 / FEINHEIT;
const RADSTAND = 62;
const RADHALB = 24;
/** Höhe der Wagenmitte über den Schienen. */
const WAGENHOEHE = 72;

interface Lorenbild {
  readonly lore: Reittier;
  readonly wagen: Bild;
  readonly raeder: readonly Bild[];
}

interface Lorenlage {
  readonly sekunden: number;
  readonly ritte: Ritte;
  readonly figurX: number;
}

/** Loren auf ihren Schienen. Der Wagen liegt vor der Figur, damit sie darin steht. */
export class Lorenschau {
  readonly #szene: Phaser.Scene;
  readonly #loren: readonly Reittier[];
  #bilder: readonly Lorenbild[] = [];

  constructor(szene: Phaser.Scene, reittiere: readonly Reittier[]) {
    this.#szene = szene;
    this.#loren = reittiere.filter(({ gleis }) => gleis !== undefined);
    this.#loren.forEach(({ gleis = [] }) => this.#legeGleis(gleis));
  }

  stelleVorneAuf(): void {
    const bild = (name: string) => this.#szene.add.image(0, 0, name).setScale(MASS);
    this.#bilder = this.#loren.map((lore) => ({
      lore,
      raeder: [bild(NEUBILD.rad), bild(NEUBILD.rad)],
      wagen: bild(NEUBILD.lore),
    }));
  }

  zeige({ sekunden, ritte, figurX }: Lorenlage): void {
    for (const { lore, wagen, raeder } of this.#bilder) {
      const ritt = ritte.get(lore.id) ?? { weg: 0, leer: 0 };
      const getragen = ritte.has(lore.id) && laeuftMit(ritt);
      const weg = getragen ? Math.min(lore.laenge, Math.max(0, figurX - lore.ort.x)) : ritt.weg;
      const sichtbar = Math.min(1, (KEHRT_UM - ritt.leer) / 30);
      const hoehe = (quer: number) =>
        bodenhoehe(lore, new Map([[lore.id, { weg: weg + quer, leer: 0 }]]));
      const [hinten, vorne] = [hoehe(-RADSTAND), hoehe(RADSTAND)];
      const winkel = -Math.atan2(vorne - hinten, 2 * RADSTAND);
      const x = lore.ort.x + weg;
      const rattert = ritt.leer === 0 && weg > 0 && weg < lore.laenge ? Math.sin(sekunden * 47) : 0;
      const y = BODENLINIE - (hinten + vorne) / 2 + rattert * 1.6;
      wagen
        .setPosition(x + Math.sin(winkel) * WAGENHOEHE, y - Math.cos(winkel) * WAGENHOEHE)
        .setRotation(winkel)
        .setAlpha(sichtbar);
      raeder.forEach((rad, i) => {
        const unten = i === 0 ? hinten : vorne;
        rad
          .setPosition(x + (i * 2 - 1) * RADSTAND, BODENLINIE - unten - RADHALB)
          .setRotation(weg / RADHALB)
          .setAlpha(sichtbar);
      });
    }
  }

  #legeGleis(gleis: Hoehenlinie): void {
    for (const { x, y } of findeBoecke(gleis)) {
      this.#szene.add
        .image(x, BODENLINIE - y - RAND + 14, gleisbock(y))
        .setOrigin(0.5, 0)
        .setScale(MASS);
    }
    gleis.slice(1).forEach((bis, i) => {
      const von = gleis[i] ?? bis;
      const [quer, hoch] = [bis.x - von.x, bis.y - von.y];
      // Ein wenig länger, sonst klafft außen in jedem Knick eine Lücke
      this.#szene.add
        .tileSprite(
          von.x,
          BODENLINIE - von.y,
          Math.hypot(quer, hoch) + 4,
          GLEISKACHEL.hoehe,
          NEUBILD.gleis,
        )
        .setOrigin(0, 0)
        .setTileScale(MASS)
        .setRotation(-Math.atan2(hoch, quer));
    });
  }
}
