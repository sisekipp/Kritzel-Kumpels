import type { Haltung } from '../../kern/haltung.ts';
import type { Gliedrolle } from '../../kern/puppe/glieder.ts';
import type { Gliederstellung, Gliedstellung } from '../../kern/puppe/gliederspiel.ts';
import { verforme } from '../../kern/verformung.ts';
import type { Punkt } from '../../kern/welt.ts';
import { bogenmass } from './gliederbogen.ts';
import type { Glied, Gliederplan } from './gliederbogen.ts';

const WERTE_JE_PUNKT = 4;
/** Nur der Rumpf biegt sich, alle anderen Glieder sind steifes Papier. */
const RUMPFREIHEN = 5;
const RUMPFSPALTEN = 4;
/** Wer keine Beine hat, hüpft stattdessen; wer auf Rädern rollt, holpert nur. */
const HUEPFHOEHE = 12;
const HOLPERHOEHE = 1.5;
/** Glieder, die unten bleiben, wenn sich der Rumpf hebt. */
const AM_BODEN: ReadonlySet<Gliedrolle> = new Set(['beinVorn', 'beinHinten', 'begleiter', 'rad']);
/** Anteil der Bewegung, der einem Arm mit schwerer Last bleibt. */
const LAST = 0.22;
const NACKENPROBE = 0.05;

type Stueck = Pick<Glied, 'links' | 'oben' | 'breite' | 'hoehe' | 'u' | 'v'>;

interface Netzstueck {
  readonly stueck: Stueck;
  readonly glied: Glied | undefined;
  readonly reihen: number;
  readonly spalten: number;
}

type Bewegung = (ort: Punkt) => Punkt;

interface Lage {
  readonly haltung: Haltung;
  readonly stellung: Gliederstellung;
  readonly rumpfhub: number;
}

/** Hampelmann aus Papier: ein Netz, in dem jedes Glied seine eigenen Vierecke hat. */
export class Puppe {
  readonly plan: Gliederplan;
  /** Fortlaufende Werte für Phaser: x, y und die Stelle auf dem Bogen. */
  readonly punkte: number[] = [];
  readonly ecken: number[] = [];
  readonly #stuecke: readonly Netzstueck[];
  readonly #hatBeine: boolean;
  readonly #rollt: boolean;
  readonly #kopf: Glied | undefined;

  constructor(plan: Gliederplan) {
    this.plan = plan;
    this.#kopf = plan.glieder.find(({ rolle }) => rolle === 'kopf');
    this.#hatBeine = plan.glieder.some(({ rolle }) => rolle === 'beinVorn');
    this.#rollt = plan.glieder.some(({ rolle }) => rolle === 'rad') && !this.#hatBeine;
    const glieder = plan.glieder.map((glied) => ({
      stueck: glied,
      glied,
      reihen: glied.rolle === 'rumpf' ? RUMPFREIHEN : 1,
      spalten: glied.rolle === 'rumpf' ? RUMPFSPALTEN : 1,
    }));
    const lid = { glied: undefined, reihen: 1, spalten: 1 };
    this.#stuecke = [...glieder, ...(plan.lid === undefined ? [] : [{ ...lid, stueck: plan.lid }])];
    this.#stuecke.forEach((stueck) => this.#legeAn(stueck));
  }

  #legeAn({ stueck, glied, reihen, spalten }: Netzstueck): void {
    const { u, v } = stueck;
    const mass = bogenmass(stueck, glied === undefined);
    const erste = this.punkte.length / WERTE_JE_PUNKT;
    for (let reihe = 0; reihe <= reihen; reihe += 1) {
      for (let spalte = 0; spalte <= spalten; spalte += 1) {
        this.punkte.push(0, 0, u + (mass.x * spalte) / spalten, v + (mass.y * reihe) / reihen);
      }
    }
    for (let feld = 0; feld < reihen * spalten; feld += 1) {
      const a = erste + feld + Math.floor(feld / spalten);
      const c = a + spalten + 1;
      // Zwei Dreiecke mit gemeinsamer Kante zeichnet Phaser als ein Viereck
      this.ecken.push(a, c, a + 1, 0, c, a + 1, c + 1, 0);
    }
  }

  /** Stellt alle Punkte passend zur Haltung. Der Ursprung liegt zwischen den Füßen. */
  stelle(haltung: Haltung, stellung: Gliederstellung): void {
    const { laufen, schritt } = haltung;
    const sprung = this.#rollt ? HOLPERHOEHE : HUEPFHOEHE;
    const huepfer = Math.abs(Math.sin(schritt)) * sprung * laufen;
    const rumpfhub = this.#hatBeine ? stellung.rumpf.hub : huepfer;
    const lage = { haltung, stellung, rumpfhub };
    let stelle = 0;
    for (const { stueck, glied, reihen, spalten } of this.#stuecke) {
      const breite = glied === undefined && !stellung.blinzelt ? 0 : stueck.breite;
      stelle = this.#setze(
        { stueck: { ...stueck, breite }, reihen, spalten },
        stelle,
        this.#waehle(lage, glied),
      );
    }
  }

  /** Schreibt die Punkte eines Stücks ab `stelle` und gibt zurück, wo das nächste beginnt. */
  #setze(
    { stueck: { links, oben, breite, hoehe }, reihen, spalten }: Omit<Netzstueck, 'glied'>,
    stelle: number,
    bewege: Bewegung,
  ): number {
    let naechste = stelle;
    for (let reihe = 0; reihe <= reihen; reihe += 1) {
      const y = oben + (hoehe * reihe) / reihen;
      for (let spalte = 0; spalte <= spalten; spalte += 1) {
        const neu = bewege({ x: links + (breite * spalte) / spalten, y });
        this.punkte[naechste] = neu.x;
        this.punkte[naechste + 1] = neu.y;
        naechste += WERTE_JE_PUNKT;
      }
    }
    return naechste;
  }

  /** Verbiegt einen Punkt der Zeichnung wie den Rumpf. */
  #biege({ x, y }: Punkt, haltung: Haltung, hub: number): Punkt {
    const { breite, hoehe } = this.plan;
    const neu = verforme({ quer: x / breite, hoch: 1 - y / hoehe }, haltung);
    return { x: (neu.quer - 0.5) * breite, y: -neu.hoch * hoehe - hub };
  }

  /** Ohne Glied ist das Augenlid gemeint; es klebt am Kopf. */
  #waehle(lage: Lage, glied: Glied | undefined): Bewegung {
    const traeger = glied ?? this.#kopf;
    return traeger === undefined || traeger.rolle === 'rumpf'
      ? (ort) => this.#biege(ort, lage.haltung, lage.rumpfhub)
      : this.#dreheUmGelenk(lage, traeger);
  }

  #dreheUmGelenk(lage: Lage, { rolle, drehpunkt, schwer }: Glied): Bewegung {
    const { dreh, hub }: Gliedstellung = lage.stellung[rolle];
    const istBein = rolle === 'beinVorn' || rolle === 'beinHinten';
    const getragen = AM_BODEN.has(rolle) ? 0 : lage.rumpfhub;
    // Steife Beine geben beim Landen nicht nach, sonst stünden die Füße im Boden
    const haltung = istBein ? { ...lage.haltung, landung: 0 } : lage.haltung;
    const gelenk = this.#biege(drehpunkt, haltung, hub + getragen);
    const darueber = { x: drehpunkt.x, y: drehpunkt.y - this.plan.hoehe * NACKENPROBE };
    const nacken = this.#biege(darueber, haltung, hub + getragen);
    const neigung = istBein ? 0 : Math.atan2(nacken.x - gelenk.x, gelenk.y - nacken.y);
    const winkel = dreh * (schwer ? LAST : 1) + neigung;
    const [cos, sin] = [Math.cos(winkel), Math.sin(winkel)];
    return ({ x, y }) => {
      const [quer, runter] = [x - drehpunkt.x, y - drehpunkt.y];
      return { x: gelenk.x + quer * cos - runter * sin, y: gelenk.y + quer * sin + runter * cos };
    };
  }
}
