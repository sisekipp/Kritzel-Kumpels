import type Phaser from 'phaser';
import { ortDesFahrbretts } from '../../kern/bauteile/bahnen.ts';
import { ortDesTiers } from '../../kern/bauteile/bewegtes.ts';
import type { Broesel } from '../../kern/bauteile/bewegtes.ts';
import type { Lagen } from '../../kern/bauteile/lagen.ts';
import type { Ritte } from '../../kern/bauteile/reittiere.ts';
import type { Bauteile, Broeselbrett, Fahrbrett, Tier } from '../../kern/bauteile/teile.ts';
import { BODENLINIE } from '../../kern/karte.ts';
import { stelle } from '../levelbau.ts';
import { RAND } from '../papier/pappteile.ts';
import { FEINHEIT } from '../papier/zeichenblatt.ts';
import { broeselbild, fahrbild, zauberbild } from './bauteilbilder.ts';
import { gondelbild } from './fahrbilder.ts';
import type { Gast } from './reiseschau.ts';
import { tierbild } from './tierbilder.ts';

type Bild = Phaser.GameObjects.Image;

/** Alles, wovon das Aussehen der Bauteile in diesem Bild abhängt. */
export interface Augenblick {
  /** Zeitschritte seit Levelbeginn, auch mit Bruchteilen. */
  readonly uhr: number;
  readonly sekunden: number;
  readonly broesel: Broesel;
  readonly zaubert: boolean;
  readonly ritte: Ritte;
  readonly lagen: Lagen;
  /** Woran die Spielfigur hängt oder womit sie gerade verreist. */
  readonly gast: Gast;
  /** Wo die Spielfigur gerade gezeichnet wird. */
  readonly figurX: number;
  readonly vergangenS: number;
}

/** Diese Tiere schlagen mit den Flügeln, die anderen watscheln. */
const FLIEGER = new Set([
  'schmetterling',
  'moewe',
  'taube',
  'fledermaus',
  'eule',
  'papagei',
  'biene',
]);
const SCHWEBER = new Set([
  'geist',
  'fisch',
  'qualle',
  'ufo',
  'gluehwurm',
  'seepferdchen',
  'oktopus',
]);
const HUEPFER = new Set(['frosch', 'gummibaer', 'kueken', 'grille', 'wolkenschaf', 'kistenkasper']);
/** Ab hier trägt ein bröselndes Brett nicht mehr, siehe Spielkern. */
const FAELLT_AB = 45;
const KOMMT_WIEDER = 185;
const DRUCKDAUER_S = 0.35;

interface Laufendes<Teil> {
  readonly teil: Teil;
  readonly bild: Bild;
}

/** Fahrende, bröselnde und verzauberte Bretter und die Tiere. */
export class Laufteile {
  readonly #fahrbretter: readonly Laufendes<Fahrbrett>[];
  readonly #broeselbretter: readonly Laufendes<Broeselbrett>[];
  readonly #zauberbretter: readonly Bild[];
  readonly #tiere: readonly Laufendes<Tier>[];
  readonly #gedrueckt = new Map<string, number>();

  constructor(szene: Phaser.Scene, teile: Bauteile) {
    this.#fahrbretter = teile.fahrbretter.map((teil) => {
      const ort = { links: teil.ort.x, oben: teil.ort.y };
      const name = teil.kreis === undefined ? fahrbild(teil.breite) : gondelbild(teil.breite);
      return { teil, bild: stelle(szene, name, ort) };
    });
    this.#broeselbretter = teile.broeselbretter.map((teil) => ({
      teil,
      bild: stelle(szene, broeselbild(teil.rechts - teil.links), teil),
    }));
    this.#zauberbretter = teile.zauberbretter.map((linie) => {
      const { x: links, y: oben } = linie[0] ?? { x: 0, y: 0 };
      return stelle(szene, zauberbild((linie.at(-1)?.x ?? 0) - links), { links, oben });
    });
    this.#tiere = teile.tiere.map((teil) => ({
      teil,
      bild: szene.add.image(0, 0, tierbild(teil.art)).setOrigin(0.5, 1),
    }));
  }

  /** Jemand ist auf das Tier gehüpft. */
  druecke(id: string, sekunden: number): void {
    this.#gedrueckt.set(id, sekunden);
  }

  zeige(augenblick: Augenblick): void {
    const { uhr, sekunden, broesel, zaubert } = augenblick;
    for (const { teil, bild } of this.#fahrbretter) {
      const { x, y } = ortDesFahrbretts(teil, uhr);
      bild.setPosition(x - RAND, BODENLINIE - y - RAND);
    }
    for (const { teil, bild } of this.#broeselbretter) {
      this.#zeigeBroeseln(bild, teil, broesel.get(teil.id) ?? 0);
    }
    this.#zauberbretter.forEach((bild, i) => {
      bild.setAlpha(zaubert ? 0.9 + Math.sin(sekunden * 6 + i) * 0.1 : 0.32);
    });
    this.#tiere.forEach(({ teil, bild }) => this.#zeigeTier(teil, bild, augenblick));
  }

  #zeigeBroeseln(bild: Bild, { links, oben }: Broeselbrett, seit: number): void {
    const wackeln = seit > 0 && seit < FAELLT_AB ? Math.sin(seit * 1.9) * 4 : 0;
    const gefallen = Math.max(0, seit - FAELLT_AB);
    const kommt = seit > KOMMT_WIEDER;
    bild
      .setPosition(links - RAND + wackeln, BODENLINIE - oben - RAND)
      .setAlpha(kommt ? (seit - KOMMT_WIEDER) / 25 : Math.max(0, 1 - gefallen / 22));
    if (!kommt) {
      bild.y += gefallen ** 2 * 0.4;
    }
  }

  #zeigeTier(tier: Tier, bild: Bild, { uhr, sekunden }: Augenblick): void {
    const { x, y, blick } = ortDesTiers(tier, uhr);
    const takt = sekunden * 9 + tier.ort.x;
    const seit = sekunden - (this.#gedrueckt.get(tier.id) ?? -1);
    const platt = seit < DRUCKDAUER_S ? 1 - Math.sin((seit / DRUCKDAUER_S) * Math.PI) * 0.45 : 1;
    const schwebt = SCHWEBER.has(tier.art);
    const flattert = FLIEGER.has(tier.art) ? 0.86 + Math.sin(takt * 1.8) * 0.16 : 1;
    const huepft = HUEPFER.has(tier.art) ? Math.abs(Math.sin(takt * 0.7)) * 26 : 0;
    bild
      .setPosition(x, BODENLINIE - y - huepft + (schwebt ? Math.sin(takt / 4) * 7 : 5))
      .setRotation(Math.sin(schwebt ? takt / 5 : takt) * 0.07)
      .setScale((blick * (2 - platt)) / FEINHEIT, (platt * flattert) / FEINHEIT);
  }
}
