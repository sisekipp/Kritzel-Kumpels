import type { Level } from './level.ts';
import { istFrei, standhoehe, umriss } from './welt.ts';

const KUEKENMASS = { breite: 60, hoehe: 60 } as const;

/** Wer nach einem Sturz nichts drückt, liefe auf der Sausestrecke immer wieder in den Abgrund. */
function pruefeStrecken({ boden, teile }: Level): string[] {
  return teile.strecken
    .filter(({ art }) => art === 'sausen')
    .filter(
      ({ flaeche }) =>
        !boden.some(({ links, rechts }) => links <= flaeche.links && rechts >= flaeche.rechts),
    )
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
