import type { Tastenfolge } from '../../src/spiel/kern/aufzeichnung.ts';
import { findeStrecke } from '../../src/spiel/kern/bauteile/strecken.ts';
import type { Bauteile } from '../../src/spiel/kern/bauteile/teile.ts';
import { figurdaten } from '../../src/spiel/kern/figurendaten.ts';
import type { Level } from '../../src/spiel/kern/level.ts';
import { standhoehe, umriss } from '../../src/spiel/kern/welt.ts';
import type { Punkt } from '../../src/spiel/kern/welt.ts';
import { spiele } from './partie.ts';
import type { Partie } from './partie.ts';

const TAKT = 6;
const TEMPO = 7;
const HOECHSTENS = 60_000;

export interface Ziel extends Punkt {
  /** Wo es nach einem Fund in der Luft wieder Boden gibt. */
  readonly landung?: readonly Punkt[];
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

/** Von wo bis wo etwas im Takt fährt, schwingt oder pustet. */
interface Taktgeber {
  readonly von: number;
  readonly bis: number;
  readonly dauer: number;
}

function findeTaktgeber({ fahrbretter, griffe, geysire, taktbretter }: Bauteile): Taktgeber[] {
  return [
    ...fahrbretter.map(({ ort, weg, breite, kreis, dauer }) => {
      const radius = kreis?.radius ?? 0;
      const [links, rechts] = [Math.min(0, weg.x) - radius, Math.max(0, weg.x) + radius];
      return { von: ort.x + links, bis: ort.x + rechts + breite, dauer };
    }),
    // Blasen, Pusteblumen und Rohre warten an ihrem Platz, bis jemand kommt
    ...griffe.flatMap((griff) => {
      if (griff.art !== 'liane' && griff.art !== 'ballon') {
        return [];
      }
      const weite = griff.art === 'liane' ? griff.laenge : Math.abs(griff.weg.x);
      return [{ von: griff.ort.x - weite, bis: griff.ort.x + weite, dauer: griff.dauer }];
    }),
    ...taktbretter.map(({ links, rechts, dauer }) => ({ von: links, bis: rechts, dauer })),
    ...geysire.map(({ flaeche, dauer }) => ({ von: flaeche.links, bis: flaeche.rechts, dauer })),
  ];
}

/** Nur in der Nähe von Taktgebern kommt es auf den Zeitpunkt an. */
function phase({ teile }: Level, { figur, uhr }: Partie): number {
  const { x } = figur.koerper;
  const takt = findeTaktgeber(teile).find(
    ({ von, bis }) => x > von - WEITSICHT && x < bis + WEITSICHT,
  );
  return takt === undefined ? 0 : Math.floor(((uhr % takt.dauer) / takt.dauer) * PHASEN);
}

function schluessel(level: Level, partie: Partie): string {
  const { koerper, zauber, broesel, ritte, lagen } = partie.figur;
  const { zustand } = partie;
  const { teile } = level;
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
    teile.belaege.length > 0 && Math.round(schwung / 140),
    wurf !== 0,
    zauber > 0,
    [...broesel].map(([id, seit]) => `${id}:${Math.floor(seit / 15)}`).join(';'),
    phase(level, partie),
    koerper.griff,
    Math.floor(koerper.griffzeit / 6),
    teile.wippen.map(({ id }) => Math.round((lagen.get(id) ?? 0) * 4)).join(';'),
    teile.sinkbretter.map(({ id }) => Math.round((lagen.get(id) ?? 0) / 25)).join(';'),
    [...ritte].map(([id, { weg }]) => `${id}:${Math.round(weg / 60)}`).join(';'),
  ].join();
}

function entfernung({ figur: { koerper } }: Partie, { x, y }: Punkt): number {
  return (Math.abs(koerper.x - x) + Math.abs(koerper.y - y) * 0.6) / TEMPO;
}

/** Wer den Fund schon hat und noch fliegt, soll zuerst landen dürfen. */
const VORTRITT = 400;

function schaetze(partie: Partie, ziel: Ziel): number {
  return ziel.erreicht(partie)
    ? Math.min(...(ziel.landung ?? [ziel]).map((ort) => entfernung(partie, ort))) - VORTRITT
    : entfernung(partie, ziel);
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
 * Erst mit festem Boden unter den Füßen, sonst endet die Suche mitten im Sturz. Mit dem
 * Hüpfzauber und auf der Hüpfstrecke steht die Figur nie still.
 */
function istAmZiel({ teile, welt }: Level, partie: Partie, ziel: Ziel): boolean {
  const { koerper, zauber } = partie.figur;
  const ueberBoden = standhoehe(welt, umriss(koerper, figurdaten(koerper.kennung))) > -Infinity;
  const huepft =
    findeStrecke(teile.strecken, koerper.x)?.art === 'huepfen' ||
    (zauber > 0 && teile.zauber === 'huepf');
  return ziel.erreicht(partie) && (koerper.amBoden || (huepft && ueberBoden));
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
  vorrat.lege({ partie: von, weg: [], kosten: 0, schaetzung: schaetze(von, ziel) });
  for (let i = 0; i < hoechstens; i += 1) {
    const knoten = vorrat.nimm();
    if (knoten === undefined || istAmZiel(level, knoten.partie, ziel)) {
      return knoten;
    }
    for (const zug of ZUEGE) {
      const partie = fuehreAus(level, knoten.partie, zug);
      const kennung = `${schluessel(level, partie)},${ziel.erreicht(partie)}`;
      if (partie.figur.wartet === 0 && !besucht.has(kennung)) {
        besucht.add(kennung);
        const kosten = knoten.kosten + zug[0];
        const schaetzung = schaetze(partie, ziel);
        vorrat.lege({ partie, weg: [...knoten.weg, zug], kosten, schaetzung });
      }
    }
  }
  throw new Error(`x = ${ziel.x}, y = ${ziel.y}: nach ${hoechstens} Versuchen offen`);
}
