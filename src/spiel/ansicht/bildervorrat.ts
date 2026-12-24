import { grundbilder } from './abgruende.ts';
import type Phaser from 'phaser';
import { bauteilbilder } from './bauteile/bauteilbilder.ts';
import { landschaftsbilder, maleBild } from './bilder.ts';
import { levelbilder } from './levelbilder.ts';
import type { Levelwahl } from './levelwahl.ts';
import { spielzeugbilder } from './spielzeugbilder.ts';
import { WELTBILDER } from './papier/welten/index.ts';

/** Hält immer nur die Bilder eines Levels im Grafikspeicher; alle zusammen passten nicht hinein. */
export class Bildervorrat {
  #namen: readonly string[] = [];
  #nummer: number | undefined;

  /** Schritte bis zum gewählten Level; keine, wenn schon alles gemalt ist. */
  auftraege(texturen: Phaser.Textures.TextureManager, wahl: Levelwahl): (() => void)[] {
    const { nummer, welt } = wahl.eintrag;
    if (nummer === this.#nummer) {
      return [];
    }
    const [alte, weltbild] = [this.#namen, WELTBILDER[welt]];
    const bilder = new Map(
      [
        ...landschaftsbilder(weltbild),
        ...levelbilder(wahl.level, weltbild),
        ...grundbilder(weltbild),
        ...bauteilbilder(wahl.level, weltbild),
        ...spielzeugbilder(wahl.level),
      ].map((bild) => [bild.name, bild]),
    );
    this.#namen = [...bilder.keys()];
    this.#nummer = nummer;
    return [
      () => alte.forEach((name) => texturen.remove(name)),
      ...[...bilder.values()].map((bild) => () => maleBild(texturen, bild)),
    ];
  }
}
