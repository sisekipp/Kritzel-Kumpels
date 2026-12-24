import type { Haltung } from '../../kern/haltung.ts';
import type { Gliederstellung, Gliedstellung } from '../../kern/puppe/gliederspiel.ts';
import { verforme } from '../../kern/verformung.ts';
import type { Punkt } from '../../kern/welt.ts';
import { bogenmass } from './gliederbogen.ts';
import type { Glied, Gliederplan } from './gliederbogen.ts';

const WERTE_JE_PUNKT = 4;
/** Nur der Rumpf biegt sich, alle anderen Glieder sind steifes Papier. */
const RUMPFREIHEN = 5;
/** Wer keine Beine hat, hüpft stattdessen. */
const HUEPFHOEHE = 12;
/** Anteil der Bewegung, der einem Arm mit schwerer Last bleibt. */
const LAST = 0.22;
const NACKENPROBE = 0.05;

type Stueck = Pick<Glied, 'links' | 'oben' | 'breite' | 'hoehe' | 'u' | 'v'>;

interface Netzstueck {
  readonly stueck: Stueck;
  readonly glied: Glied | undefined;
  readonly reihen: number;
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
  readonly #kopf: Glied | undefined;

  constructor(plan: Gliederplan) {
    this.plan = plan;
    this.#kopf = plan.glieder.find(({ rolle }) => rolle === 'kopf');
    this.#hatBeine = plan.glieder.some(({ rolle }) => rolle === 'beinVorn' || rolle === 'rad');
    const glieder = plan.glieder.map((glied) => ({
      stueck: glied,
      glied,
      reihen: glied.rolle === 'rumpf' ? RUMPFREIHEN : 1,
    }));
    const lid = plan.lid === undefined ? [] : [{ stueck: plan.lid, glied: undefined, reihen: 1 }];
    this.#stuecke = [...glieder, ...lid];
    this.#stuecke.forEach((stueck) => this.#legeAn(stueck));
  }

  #legeAn({ stueck, glied, reihen }: Netzstueck): void {
    const { u, v } = stueck;
    const mass = bogenmass(stueck, glied === undefined);
    const erste = this.punkte.length / WERTE_JE_PUNKT;
    for (let reihe = 0; reihe <= reihen; reihe += 1) {
      const tiefe = v + (mass.y * reihe) / reihen;
      this.punkte.push(0, 0, u, tiefe, 0, 0, u + mass.x, tiefe);
    }
    for (let reihe = 0; reihe < reihen; reihe += 1) {
      const a = erste + reihe * 2;
      // Zwei Dreiecke mit gemeinsamer Kante zeichnet Phaser als ein Viereck
      this.ecken.push(a, a + 2, a + 1, 0, a + 2, a + 1, a + 3, 0);
    }
  }

  /** Stellt alle Punkte passend zur Haltung. Der Ursprung liegt zwischen den Füßen. */
  stelle(haltung: Haltung, stellung: Gliederstellung): void {
    const { laufen, schritt } = haltung;
    const huepfer = this.#hatBeine ? 0 : Math.abs(Math.sin(schritt)) * HUEPFHOEHE * laufen;
    const rumpfhub = this.#hatBeine ? stellung.rumpf.hub : huepfer;
    const lage = { haltung, stellung, rumpfhub };
    let stelle = 0;
    for (const { stueck, glied, reihen } of this.#stuecke) {
      const breite = glied === undefined && !stellung.blinzelt ? 0 : stueck.breite;
      stelle = this.#setze(
        { stueck: { ...stueck, breite }, reihen },
        stelle,
        this.#waehle(lage, glied),
      );
    }
  }

  /** Schreibt die Punkte eines Stücks ab `stelle` und gibt zurück, wo das nächste beginnt. */
  #setze(
    { stueck: { links, oben, breite, hoehe }, reihen }: Pick<Netzstueck, 'stueck' | 'reihen'>,
    stelle: number,
    bewege: Bewegung,
  ): number {
    let naechste = stelle;
    for (let reihe = 0; reihe <= reihen; reihe += 1) {
      const y = oben + (hoehe * reihe) / reihen;
      for (const x of [links, links + breite]) {
        const neu = bewege({ x, y });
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
    const getragen = istBein || rolle === 'begleiter' ? 0 : lage.rumpfhub;
    const gelenk = this.#biege(drehpunkt, lage.haltung, hub + getragen);
    const darueber = { x: drehpunkt.x, y: drehpunkt.y - this.plan.hoehe * NACKENPROBE };
    const nacken = this.#biege(darueber, lage.haltung, hub + getragen);
    const neigung = istBein ? 0 : Math.atan2(nacken.x - gelenk.x, gelenk.y - nacken.y);
    const winkel = dreh * (schwer ? LAST : 1) + neigung;
    const [cos, sin] = [Math.cos(winkel), Math.sin(winkel)];
    return ({ x, y }) => {
      const [quer, runter] = [x - drehpunkt.x, y - drehpunkt.y];
      return { x: gelenk.x + quer * cos - runter * sin, y: gelenk.y + quer * sin + runter * cos };
    };
  }
}
