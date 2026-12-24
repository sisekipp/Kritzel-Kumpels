import type Phaser from 'phaser';
import gliederbild from '../../../../zeichnungen/bogen/glieder.webp';
import gliederlage from '../../../../zeichnungen/bogen/glieder.json';
import type { Figurkennung } from '../../../protokoll/figuren.ts';
import type { Gliedrolle } from '../../kern/puppe/glieder.ts';
import type { Punkt } from '../../kern/welt.ts';
import { FEINHEIT } from '../papier/zeichenblatt.ts';

export const GLIEDERBOGEN = 'glieder';
const BOGENGROESSE = 2048;

/** Rechteckiges Stück des Bogens und wo es auf der Figur sitzt, von links oben gezählt. */
interface Stueck {
  readonly links: number;
  readonly oben: number;
  readonly breite: number;
  readonly hoehe: number;
  /** Stelle auf dem Bogen, als Anteil der Kantenlänge; `v` zählt wie in WebGL von unten. */
  readonly u: number;
  readonly v: number;
}

export interface Glied extends Stueck {
  readonly rolle: Gliedrolle;
  readonly drehpunkt: Punkt;
  readonly schwer: boolean;
}

/** Alle Maße in Welteinheiten. */
export interface Gliederplan {
  readonly breite: number;
  readonly hoehe: number;
  readonly glieder: readonly Glied[];
  readonly lid?: Stueck;
}

/** Von hinten nach vorne: Beine und Arm verschwinden mit ihrem Ansatz hinter dem Rumpf. */
const REIHENFOLGE: readonly Gliedrolle[] = [
  'umhang',
  'schweif',
  'beinHinten',
  'beinVorn',
  'schwebt',
  'begleiter',
  'arm',
  'rumpf',
  'rad',
  'kopf',
];

const JE_EINHEIT = FEINHEIT * gliederlage.mass;
const [LIDX = 0, LIDY = 0, LIDMASS = 1] = gliederlage.lid;

type Eintrag = (typeof gliederlage.figuren)[Figurkennung]['glieder'][number];

const inEinheiten = ([x = 0, y = 0]: readonly number[]): Punkt => ({
  x: x / JE_EINHEIT,
  y: y / JE_EINHEIT,
});

function leseGlied({ rolle, bogen, masse, lage, drehpunkt, schwer }: Eintrag): Glied[] {
  const [u = 0, v = 0] = bogen;
  const { x: breite, y: hoehe } = inEinheiten(masse);
  const { x: links, y: oben } = inEinheiten(lage);
  return REIHENFOLGE.filter((eine) => eine === rolle).map((eine) => ({
    rolle: eine,
    links,
    oben,
    breite,
    hoehe,
    u: u / BOGENGROESSE,
    v: 1 - v / BOGENGROESSE,
    drehpunkt: inEinheiten(drehpunkt),
    schwer,
  }));
}

function leseLid(auge: readonly number[]): Stueck {
  const [x = 0, y = 0, radius = 0] = auge.map((wert) => wert / JE_EINHEIT);
  return {
    links: x - radius,
    oben: y - radius,
    breite: 2 * radius,
    hoehe: 2 * radius,
    u: LIDX / BOGENGROESSE,
    v: 1 - LIDY / BOGENGROESSE,
  };
}

/** Weg zur rechten unteren Ecke eines Stücks auf dem Bogen. Das Lid ist für alle Augen dasselbe Bild. */
export function bogenmass({ breite, hoehe }: Stueck, istLid: boolean): Punkt {
  return istLid
    ? { x: LIDMASS / BOGENGROESSE, y: -LIDMASS / BOGENGROESSE }
    : { x: (breite * JE_EINHEIT) / BOGENGROESSE, y: (-hoehe * JE_EINHEIT) / BOGENGROESSE };
}

export function findeGliederplan(kennung: Figurkennung): Gliederplan {
  const figur = gliederlage.figuren[kennung];
  return {
    breite: figur.breite / JE_EINHEIT,
    hoehe: figur.hoehe / JE_EINHEIT,
    glieder: figur.glieder
      .flatMap(leseGlied)
      .sort((a, b) => REIHENFOLGE.indexOf(a.rolle) - REIHENFOLGE.indexOf(b.rolle)),
    ...('auge' in figur ? { lid: leseLid(figur.auge) } : {}),
  };
}

/** Die Glieder aller Figuren liegen auf einem Bogen, damit sie in einem Aufruf gezeichnet werden. */
export function ladeGliederbogen(lader: Phaser.Loader.LoaderPlugin): void {
  lader.image(GLIEDERBOGEN, gliederbild);
}
