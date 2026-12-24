import type { Tastenfolge } from '../../src/spiel/kern/aufzeichnung.ts';
import type { Level } from '../../src/spiel/kern/level.ts';
import type { Punkt } from '../../src/spiel/kern/welt.ts';
import { spiele } from './partie.ts';
import type { Partie } from './partie.ts';

const TAKT = 6;
const TEMPO = 7;
const HOECHSTENS = 60_000;

export interface Ziel extends Punkt {
  readonly erreicht: (partie: Partie) => boolean;
}

interface Knoten {
  readonly partie: Partie;
  readonly weg: readonly Tastenfolge[];
  readonly kosten: number;
  readonly schaetzung: number;
}

const ZUEGE: readonly Tastenfolge[] = ([1, 0, -1] as const).flatMap((laufen) => [
  [TAKT, laufen, false, false] as const,
  [TAKT, laufen, true, false] as const,
  [TAKT, laufen, false, true] as const,
]);

const WEITSICHT = 700;
/** Feiner braucht die Suche nicht zu wissen, wo ein fahrendes Teil gerade ist. */
const PHASEN = 10;

/** Nur in der Nähe fahrender Bretter kommt es auf den Zeitpunkt an. */
function phase({ teile }: Level, { figur, uhr }: Partie): number {
  const { x } = figur.koerper;
  const brett = teile.fahrbretter.find(
    ({ ort, weg, breite }) =>
      x > Math.min(ort.x, ort.x + weg.x) - WEITSICHT &&
      x < Math.max(ort.x, ort.x + weg.x) + breite + WEITSICHT,
  );
  return brett === undefined ? 0 : Math.floor(((uhr % brett.dauer) / brett.dauer) * PHASEN);
}

function schluessel(level: Level, partie: Partie): string {
  const { koerper, zauber, broesel } = partie.figur;
  const { zustand } = partie;
  const { x, y, steigen, luftschritte, luftsprungFrei, flugkraft, schwung, wurf } = koerper;
  return [
    Math.round(x / 14),
    Math.round(y / 14),
    Math.round(steigen / 160),
    luftschritte > 6,
    luftsprungFrei,
    Math.round(flugkraft * 8),
    zustand.geraeumt.size,
    zustand.geschaltet.size,
    level.teile.belaege.length > 0 && Math.round(schwung / 140),
    wurf !== 0,
    zauber > 0,
    [...broesel].map(([id, seit]) => `${id}:${Math.floor(seit / 15)}`).join(';'),
    phase(level, partie),
  ].join();
}

function entfernung({ figur: { koerper } }: Partie, { x, y }: Punkt): number {
  return (Math.abs(koerper.x - x) + Math.abs(koerper.y - y) * 0.6) / TEMPO;
}

/** Fächer nach Schätzung: billiger als eine sortierte Liste und für die Suche genau genug. */
class Vorrat {
  readonly #faecher = new Map<number, Knoten[]>();
  #kleinstes = 0;

  lege(knoten: Knoten): void {
    const fach = Math.floor(knoten.kosten + knoten.schaetzung * 1.5);
    this.#faecher.set(fach, [...(this.#faecher.get(fach) ?? []), knoten]);
    this.#kleinstes = Math.min(this.#kleinstes, fach);
  }

  nimm(): Knoten | undefined {
    for (const spaetestens = this.#kleinstes + 5000; this.#kleinstes < spaetestens;) {
      const knoten = this.#faecher.get(this.#kleinstes)?.pop();
      if (knoten !== undefined) {
        return knoten;
      }
      this.#kleinstes += 1;
    }
    return undefined;
  }
}

function fuehreAus(level: Level, partie: Partie, zug: Tastenfolge): Partie {
  const [schritte, laufen, springt, einsatz] = zug;
  let stand = partie;
  for (let i = 0; i < schritte; i += 1) {
    const erster = i === 0;
    stand = spiele(level, stand, {
      laufen,
      springt: springt && erster,
      einsatz,
      einsatzNeu: false,
    });
  }
  return stand;
}

/**
 * Erst mit festem Boden unter den Füßen, sonst endet die Suche mitten im Sturz. Nur mit dem
 * Hüpfzauber steht die Figur nie still.
 */
function istAmZiel({ teile }: Level, partie: Partie, ziel: Ziel): boolean {
  const { koerper, zauber } = partie.figur;
  return ziel.erreicht(partie) && (koerper.amBoden || (zauber > 0 && teile.zauber === 'huepf'));
}

/**
 * Sucht Tastendrücke, die ans Ziel führen, ohne zu stürzen. `undefined` heißt: Alles abgesucht,
 * es gibt keinen Weg. Reichen die Versuche dafür nicht, wirft die Suche einen Fehler.
 */
export function sucheWeg(
  level: Level,
  von: Partie,
  ziel: Ziel,
  hoechstens = HOECHSTENS,
): { partie: Partie; weg: readonly Tastenfolge[] } | undefined {
  const [vorrat, besucht] = [new Vorrat(), new Set<string>()];
  vorrat.lege({ partie: von, weg: [], kosten: 0, schaetzung: entfernung(von, ziel) });
  for (let i = 0; i < hoechstens; i += 1) {
    const knoten = vorrat.nimm();
    if (knoten === undefined || istAmZiel(level, knoten.partie, ziel)) {
      return knoten;
    }
    for (const zug of ZUEGE) {
      const partie = fuehreAus(level, knoten.partie, zug);
      const kennung = schluessel(level, partie);
      if (partie.figur.wartet === 0 && !besucht.has(kennung)) {
        besucht.add(kennung);
        const kosten = knoten.kosten + zug[0];
        const schaetzung = entfernung(partie, ziel);
        vorrat.lege({ partie, weg: [...knoten.weg, zug], kosten, schaetzung });
      }
    }
  }
  throw new Error(`x = ${ziel.x}, y = ${ziel.y}: nach ${hoechstens} Versuchen offen`);
}
