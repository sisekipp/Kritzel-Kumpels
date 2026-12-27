import { describe, expect, it } from 'vite-plus/test';
import { ebene, lies, objekt } from './kartenhilfe.ts';

describe('Fehler in den Bauteilen einer Karte', () => {
  it.each<[string, unknown[], object, string]>([
    [
      'Tier ohne Dauer',
      [ebene('tiere', objekt(6, 'krabbe', [0, 0], { wegX: 1, wegY: 1 }))],
      {},
      'Objekt 6: Der Wert „dauer“ ist keine Zahl',
    ],
    [
      'unendlich schnelle Kanone',
      [ebene('kanonen', objekt(7, '', [0, 0], { tempo: Infinity, hoehe: 1 }))],
      {},
      'Objekt 7: Der Wert „tempo“ ist keine Zahl',
    ],
    [
      'Gleis von rechts nach links',
      [
        ebene('reittiere', {
          ...objekt(6, 'lore', [0, 0]),
          polyline: [
            { x: 50, y: 0 },
            { x: 0, y: 0 },
          ],
        }),
      ],
      {},
      'Gleis 6: Die Schienen müssen von links nach rechts führen',
    ],
    [
      'fremder Belag',
      [ebene('belaege', objekt(8, 'lava', [0, 0]))],
      {},
      'Belag 8: „lava“ gibt es nicht, nur eis, honig, links, rechts',
    ],
    [
      'unbekannter Griff',
      [ebene('griffe', objekt(8, 'seil', [0, 0]))],
      {},
      'Griff 8: „seil“ gibt es nicht, nur liane, ballon, blase, pusteblume, rohr',
    ],
    [
      'unbekanntes Trampolin',
      [ebene('trampoline', objekt(8, 'matratze', [0, 0]))],
      {},
      'Trampolin 8: „matratze“ gibt es nicht, nur tuch, pudding, wolke, pilz, trommel',
    ],
    [
      'unbekannte Strecke',
      [ebene('strecken', objekt(8, 'tauchen', [0, 0]))],
      {},
      'Strecke 8: „tauchen“ gibt es nicht, nur sausen, fliegen, huepfen, dunkel',
    ],
    ['fremder Wettläufer', [], { wettlauf: 'niemand' }, 'Die Figur für den Wettlauf gibt es nicht'],
    ['fremder Zauber', [], { zauber: 'schlaf' }, 'Zauber der Karte: „schlaf“ gibt es nicht'],
    [
      'kaputter Zusatzwert',
      [ebene('stifte', { ...objekt(9, '', [0, 0]), properties: [5] })],
      {},
      'Ein Wert von Objekt 9 in „stifte“ fehlt oder ist kein Objekt',
    ],
  ])('erklärt den Fehler: %s', (_, ebenen, eigene, meldung) => {
    expect(() => lies(ebenen, eigene)).toThrow(meldung);
  });
});
