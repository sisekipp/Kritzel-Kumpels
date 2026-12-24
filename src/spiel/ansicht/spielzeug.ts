import type Phaser from 'phaser';
import type { Auftritt } from '../kern/antrieb.ts';
import { LOCKER, pruefeGedraenge, RAMMBOCK } from '../kern/gedraenge.ts';
import type { Gedraenge } from '../kern/gedraenge.ts';
import { BODENLINIE } from '../kern/karte.ts';
import { WELTHOEHE } from '../kern/leinwand.ts';
import type { Level } from '../kern/level.ts';
import type { Kasten, Punkt, Welt } from '../kern/welt.ts';
import { SCHRITT_MS } from '../kern/zeitschritt.ts';
import { FEINHEIT } from './papier/zeichenblatt.ts';
import { findeSpielzeug, spielzeugbild } from './spielzeugbilder.ts';

/** Getaktet wird von Hand, damit Spielzeug bei jeder Bildrate gleich schnell kullert. */
export const SPIELZEUGPHYSIK = {
  default: 'matter',
  matter: { gravity: { x: 0, y: 1.3 }, autoUpdate: false },
} as const satisfies Phaser.Types.Core.PhysicsConfig;

type Koerper = MatterJS.BodyType;

interface Teil {
  readonly bild: Phaser.GameObjects.Image;
  readonly koerper: Koerper;
  gedraenge: Gedraenge;
}

/** Matters eigene Umrisse taugen nicht: Sie sind um die Geschwindigkeit gedehnt. */
const umrissDerFigur = ({ x, y }: Punkt): Kasten => ({
  links: x - RAMMBOCK.breite / 2,
  rechts: x + RAMMBOCK.breite / 2,
  unten: BODENLINIE - y - RAMMBOCK.hoehe / 2,
  oben: BODENLINIE - y + RAMMBOCK.hoehe / 2,
});

/** Aus den Ecken gelesen; Matter zählt nach unten, das Level nach oben. */
function umrissVon({ vertices = [] }: Koerper): Kasten {
  const [quer, tief] = [vertices.map(({ x }) => x), vertices.map(({ y }) => y)];
  return {
    links: Math.min(...quer),
    rechts: Math.max(...quer),
    unten: BODENLINIE - Math.max(...tief),
    oben: BODENLINIE - Math.min(...tief),
  };
}

/** Dünne Bretter brauchen etwas Dicke, sonst fällt Schnelles hindurch. */
const BRETTDICKE = 26;
/** Unter dem Boden geht es noch weiter; so rutscht nichts durch die Kante. */
const BODENTIEFE = 150;
/** Weiter kommt keine Figur in einem Zeitschritt, auch nicht aus der Kanone. */
const WEITESTER_SCHRITT = 60;
/** Gruppe der Figur; wer sie aus seiner Maske nimmt, geht durch sie hindurch. */
const FIGURGRUPPE = 2;
const ALLE_GRUPPEN = 0xffffffff;
const VERSTECK = { x: -500, y: -500 } as const;

/** Näher als das kann die Figur im nächsten Augenblick etwas anstoßen. */
const NAEHE = 700;
const RUHE = 0.05;

/** Liegt alles still und weit weg, spart das Rechnen auf dem Tablet merklich Zeit. */
const istWach = ({ position, speed, isStatic }: Koerper, figurX: number): boolean =>
  !isStatic && (Math.abs(position.x - figurX) < NAEHE || speed > RUHE);

/** Was nicht mehr ausweichen kann, lässt die Figur durch sich hindurch. */
function lockere(teil: Teil, figur: Kasten, steht: boolean): void {
  teil.gedraenge = pruefeGedraenge(teil.gedraenge, figur, umrissVon(teil.koerper), steht);
  const { collisionFilter } = teil.koerper;
  collisionFilter.mask = teil.gedraenge.hindurch ? ALLE_GRUPPEN - FIGURGRUPPE : ALLE_GRUPPEN;
}

/**
 * Bälle, Dosen und Bauklötze zum Umrennen. Sie werden mit Matter.js berechnet und sind reine
 * Zierde: Keine Regel des Spiels hängt davon ab, und niemand kann daran hängen bleiben.
 */
export class Spielzeug {
  readonly #szene: Phaser.Scene;
  readonly #figur: Koerper | undefined;
  readonly #teile: readonly Teil[];

  /** Müllhaufen und Tore, solange sie im Weg sind. */
  readonly #sperren = new Map<Kasten, Koerper>();

  constructor(szene: Phaser.Scene, level: Level, welt: Welt) {
    this.#szene = szene;
    const { matter } = szene;
    this.#teile = level.spielzeug.map(({ bild: art, x, y }) => {
      const { breite, hoehe, rund, dichte } = findeSpielzeug(art);
      const collisionFilter = { mask: ALLE_GRUPPEN };
      const wesen = {
        density: dichte,
        friction: 0.35,
        restitution: rund ? 0.62 : 0.2,
        collisionFilter,
      };
      const mitte = BODENLINIE - y - hoehe / 2;
      return {
        gedraenge: LOCKER,
        bild: szene.add.image(x, mitte, spielzeugbild(art)).setScale(1 / FEINHEIT),
        koerper: rund
          ? matter.add.circle(x, mitte, breite / 2, wesen)
          : matter.add.rectangle(x, mitte, breite, hoehe, wesen),
      };
    });
    if (this.#teile.length > 0) {
      this.#baueUmgebung(level);
      const immerDa = new Set(level.welt.kaesten);
      for (const sperre of welt.kaesten.filter((kasten) => !immerDa.has(kasten))) {
        this.#sperren.set(sperre, this.#stelleAuf(sperre));
      }
      const collisionFilter = { category: FIGURGRUPPE };
      const fest = { isStatic: true, friction: 0.1, restitution: 0.4, collisionFilter };
      this.#figur = matter.add.rectangle(
        VERSTECK.x,
        VERSTECK.y,
        RAMMBOCK.breite,
        RAMMBOCK.hoehe,
        fest,
      );
    }
  }

  /** Einmal je Zeitschritt: Die Figur schiebt alles beiseite, wird selbst aber nie gebremst. */
  schreite({ x, y, sichtbar }: Auftritt, { kaesten }: Welt): void {
    if (this.#figur === undefined) {
      return;
    }
    this.#raeumeSperren(kaesten);
    const { body, vector } = this.#szene.matter;
    const ort = sichtbar ? { x, y: BODENLINIE - y - RAMMBOCK.hoehe / 2 } : VERSTECK;
    const { position } = this.#figur;
    const steht = Math.abs(ort.x - position.x) < 1;
    const springt = Math.hypot(ort.x - position.x, ort.y - position.y) > WEITESTER_SCHRITT;
    body.setPosition(this.#figur, vector.create(ort.x, ort.y), !springt);
    if (springt) {
      // Aus dem Versteck zurück wäre sie sonst ein Geschoss und schleuderte alles davon
      body.setVelocity(this.#figur, vector.create(0, 0));
    }
    if (!this.#teile.some(({ koerper }) => istWach(koerper, ort.x))) {
      return;
    }
    const figur = umrissDerFigur(ort);
    this.#teile.forEach((teil) => lockere(teil, figur, steht));
    this.#szene.matter.world.step(SCHRITT_MS);
  }

  zeige(): void {
    for (const { bild, koerper } of this.#teile) {
      const { x, y } = koerper.position;
      bild.setPosition(x, y).setRotation(koerper.angle);
      if (y > WELTHOEHE + 200 && !koerper.isStatic) {
        this.#szene.matter.body.setStatic(koerper, true);
      }
    }
  }

  /** Ein offenes Tor und ein weggeräumter Haufen halten auch kein Spielzeug mehr auf. */
  #raeumeSperren(kaesten: readonly Kasten[]): void {
    for (const [sperre, koerper] of this.#sperren) {
      if (!kaesten.includes(sperre)) {
        this.#szene.matter.world.remove(koerper);
        this.#sperren.delete(sperre);
      }
    }
  }

  #baueUmgebung({ boden, kisten, welt, teile }: Level): void {
    boden.forEach((stueck) => this.#stelleAuf({ ...stueck, unten: stueck.oben - BODENTIEFE }));
    [...kisten, ...teile.wunderkisten.map(({ flaeche }) => flaeche)].forEach((kiste) =>
      this.#stelleAuf(kiste),
    );
    for (const linie of welt.linien) {
      const [von, bis, weitere] = linie;
      if (von !== undefined && bis !== undefined && weitere === undefined) {
        const [links, rechts, oben] = [von.x, bis.x, von.y];
        this.#stelleAuf({ links, rechts, oben, unten: oben - BRETTDICKE });
      }
    }
  }

  #stelleAuf({ links, rechts, unten, oben }: Kasten): Koerper {
    const [breite, hoehe] = [rechts - links, oben - unten];
    const fest = { isStatic: true, friction: 0.5 };
    return this.#szene.matter.add.rectangle(
      links + breite / 2,
      BODENLINIE - oben + hoehe / 2,
      breite,
      hoehe,
      fest,
    );
  }
}
