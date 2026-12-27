import type { Level } from './level.ts';
import { istFrei, standhoehe, umriss } from './welt.ts';
import type { Kasten } from './welt.ts';

const KUEKENMASS = { breite: 60, hoehe: 60 } as const;

/** Auch über Terrassen hinweg, solange die Bodenstücke aneinanderstoßen. */
function hatDurchgehendBoden(boden: Level['boden'], { links, rechts }: Kasten): boolean {
  let bis = links;
  for (const stueck of [...boden].sort((a, b) => a.links - b.links)) {
    bis = stueck.links <= bis ? Math.max(bis, stueck.rechts) : bis;
  }
  return bis >= rechts;
}

/** Wer nach einem Sturz nichts drückt, liefe auf der Sausestrecke immer wieder in den Abgrund. */
function pruefeStrecken({ boden, teile }: Level): string[] {
  return teile.strecken
    .filter(({ art, flaeche }) => art === 'sausen' && !hatDurchgehendBoden(boden, flaeche))
    .map(({ id }) => `Die Sausestrecke ${id} führt über einen Abgrund`);
}

function pruefeKueken({ welt, teile }: Level): string[] {
  const gatter = new Set(teile.tore.map(({ gruppe }) => gruppe));
  return teile.kueken.flatMap(({ id, gruppe, ...ort }) => {
    const flaeche = umriss(ort, KUEKENMASS);
    return [
      ...(gatter.has(gruppe) ? [] : [`Zum Küken ${id} fehlt das Gatter „${gruppe}“`]),
      ...(istFrei(welt, flaeche) && standhoehe(welt, flaeche) === ort.y
        ? []
        : [`Das Küken ${id} steht nicht auf festem Boden`]),
    ];
  });
}

/** Mängel an allem, was den Weg zum Ziel verändert. */
export function pruefeSpielart(level: Level): string[] {
  const { wettlauf, tore } = level.teile;
  return [
    ...pruefeStrecken(level),
    ...pruefeKueken(level),
    // Der Freund läuft für sich allein und liefe durch ein Tor, das im Bild noch zu ist
    ...(wettlauf !== undefined && tore.length > 0 ? ['Beim Wettlauf steht ein Tor im Weg'] : []),
  ];
}
