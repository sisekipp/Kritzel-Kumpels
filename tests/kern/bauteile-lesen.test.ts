import { describe, expect, it } from 'vite-plus/test';
import type { Bauteile } from '../../src/spiel/kern/bauteile/teile.ts';
import { ebene, lies, objekt } from './kartenhilfe.ts';

const RAD = { radius: 200, gondeln: 2, breite: 160, dauer: 900 };
const GONDEL = { ort: { x: 920, y: 400 }, breite: 160, weg: { x: 0, y: 0 }, dauer: 900 };

describe('Bauteile einer Karte', () => {
  it('kommen aus ihren Ebenen und zählen Höhen über dem Boden', () => {
    const level = lies(
      [
        ebene(
          'trampoline',
          objekt(3, '', [100, 860, 120, 12]),
          objekt(25, 'pudding', [0, 772, 50, 100]),
          objekt(26, 'wolke', [0, 772, 50, 100]),
          objekt(27, 'pilz', [0, 772, 50, 100]),
          objekt(28, 'trommel', [0, 772, 50, 100]),
        ),
        ebene('fahrbretter', objekt(4, '', [200, 672, 160, 24], { wegX: 9, wegY: -8, dauer: 240 })),
        ebene('riesenraeder', objekt(20, '', [1000, 472], RAD)),
        ebene(
          'griffe',
          objekt(21, 'liane', [30, 172], { laenge: 300, ausschlag: 200, dauer: 150 }),
          objekt(22, 'ballon', [40, 772], { wegX: 5, wegY: 90, dauer: 400 }),
          objekt(29, 'blase', [41, 772], { wegX: 5, wegY: 90, dauer: 100 }),
          objekt(30, 'pusteblume', [42, 772], { wegX: 5, wegY: 90, dauer: 100 }),
          objekt(31, 'rohr', [43, 772], { wegX: 5, wegY: 90, dauer: 100 }),
          objekt(38, 'portal', [44, 772], { wegX: 5, wegY: 90, dauer: 100 }),
          objekt(39, 'seilbahn', [45, 772], { wegX: 5, wegY: 90, dauer: 100 }),
        ),
        ebene('reittiere', objekt(23, 'dino', [60, 872], { laenge: 900 }), {
          ...objekt(32, 'lore', [80, 772]),
          polyline: [
            { x: 20, y: 0 },
            { x: 300, y: -50 },
            { x: 700, y: 20 },
          ],
        }),
        ebene('stroemungen', objekt(33, '', [10, 772, 200, 100], { tempo: -120 })),
        ebene('wippen', objekt(34, '', [20, 672, 300, 24])),
        ebene('sinkbretter', objekt(35, '', [30, 672, 150, 24], { tiefe: 90 })),
        ebene('klangtasten', objekt(36, '', [40, 832, 80, 24], { ton: 5 })),
        ebene('taktbretter', objekt(37, '', [50, 672, 150, 24], { dauer: 180, versatz: 90 })),
        ebene('geysire', objekt(24, '', [70, 372, 100, 500], { dauer: 200 })),
        ebene('broeselbretter', objekt(5, '', [300, 772, 100, 24])),
        ebene('tiere', objekt(6, 'krabbe', [400, 872], { wegX: 50, wegY: 0, dauer: 120 })),
        ebene('kanonen', objekt(7, '', [500, 872], { tempo: 800, hoehe: 400 })),
        ebene('belaege', objekt(8, 'eis', [600, 852, 100, 20])),
        ebene('gewaesser', objekt(9, '', [700, 472, 100, 400])),
        ebene('aufwinde', objekt(10, '', [800, 372, 100, 500])),
        ebene('wunderkisten', objekt(11, '', [900, 472, 100, 100], { stifte: 2, stern: '3' })),
        ebene('wunderkisten2', objekt(12, '', [0, 0])),
        ebene('schalter', objekt(13, 'rot', [150, 872])),
        ebene('tore', objekt(14, 'rot', [250, 572, 40, 300])),
        ebene('sterne', objekt(15, '1', [350, 372])),
        ebene('zaubersterne', objekt(16, '', [450, 372])),
        ebene('zauberbretter', objekt(17, '', [550, 372, 200, 24])),
        ebene('hinweise', objekt(18, 'Hüpf!', [650, 872])),
        ebene('strecken', objekt(40, 'fliegen', [100, 0, 900, 872])),
        ebene('kueken', objekt(41, 'nest', [750, 772])),
      ],
      { zauber: 'flitz', schwerkraft: 0.6, wettlauf: 'pirat' },
    );
    const kiste = { links: 900, rechts: 1000, unten: 300, oben: 400 };
    expect(level.teile).toEqual<Bauteile>({
      trampoline: [
        { id: '3', art: 'tuch', flaeche: { links: 100, rechts: 220, unten: 0, oben: 12 } },
        { id: '25', art: 'pudding', flaeche: { links: 0, rechts: 50, unten: 0, oben: 100 } },
        { id: '26', art: 'wolke', flaeche: { links: 0, rechts: 50, unten: 0, oben: 100 } },
        { id: '27', art: 'pilz', flaeche: { links: 0, rechts: 50, unten: 0, oben: 100 } },
        { id: '28', art: 'trommel', flaeche: { links: 0, rechts: 50, unten: 0, oben: 100 } },
      ],
      fahrbretter: [
        { id: '4', ort: { x: 200, y: 200 }, breite: 160, weg: { x: 9, y: -8 }, dauer: 240 },
        { ...GONDEL, id: '20-1', kreis: { radius: 200, versatz: 0 } },
        { ...GONDEL, id: '20-2', kreis: { radius: 200, versatz: 0.5 } },
      ],
      riesenraeder: [{ id: '20', mitte: { x: 1000, y: 400 }, ...RAD }],
      griffe: [
        { id: '21', art: 'liane', ort: { x: 30, y: 700 }, laenge: 300, ausschlag: 200, dauer: 150 },
        { id: '22', art: 'ballon', ort: { x: 40, y: 100 }, weg: { x: 5, y: 90 }, dauer: 400 },
        { id: '29', art: 'blase', ort: { x: 41, y: 100 }, weg: { x: 5, y: 90 }, dauer: 100 },
        { id: '30', art: 'pusteblume', ort: { x: 42, y: 100 }, weg: { x: 5, y: 90 }, dauer: 100 },
        { id: '31', art: 'rohr', ort: { x: 43, y: 100 }, weg: { x: 5, y: 90 }, dauer: 100 },
        { id: '38', art: 'portal', ort: { x: 44, y: 100 }, weg: { x: 5, y: 90 }, dauer: 100 },
        { id: '39', art: 'seilbahn', ort: { x: 45, y: 100 }, weg: { x: 5, y: 90 }, dauer: 100 },
      ],
      reittiere: [
        { id: '23', art: 'dino', ort: { x: 60, y: 0 }, laenge: 900 },
        {
          id: '32',
          art: 'lore',
          ort: { x: 100, y: 100 },
          laenge: 680,
          gleis: [
            { x: 100, y: 100 },
            { x: 380, y: 150 },
            { x: 780, y: 80 },
          ],
        },
      ],
      stroemungen: [{ flaeche: { links: 10, rechts: 210, unten: 0, oben: 100 }, tempo: -120 }],
      wippen: [{ id: '34', drehpunkt: { x: 170, y: 200 }, breite: 300 }],
      sinkbretter: [{ id: '35', links: 30, rechts: 180, oben: 200, tiefe: 90 }],
      klangtasten: [{ id: '36', links: 40, rechts: 120, oben: 40, ton: 5 }],
      taktbretter: [{ id: '37', links: 50, rechts: 200, oben: 200, dauer: 180, versatz: 90 }],
      geysire: [{ id: '24', flaeche: { links: 70, rechts: 170, unten: 0, oben: 500 }, dauer: 200 }],
      broeselbretter: [{ id: '5', links: 300, rechts: 400, oben: 100 }],
      tiere: [{ id: '6', art: 'krabbe', ort: { x: 400, y: 0 }, weg: { x: 50, y: 0 }, dauer: 120 }],
      kanonen: [{ id: '7', x: 500, y: 0, tempo: 800, hoehe: 400 }],
      belaege: [{ art: 'eis', flaeche: { links: 600, rechts: 700, unten: 0, oben: 20 } }],
      gewaesser: [{ links: 700, rechts: 800, unten: 0, oben: 400 }],
      aufwinde: [{ links: 800, rechts: 900, unten: 0, oben: 500 }],
      wunderkisten: [{ id: '11', flaeche: kiste, stifte: ['11-1', '11-2'], stern: '3' }],
      schalter: [{ gruppe: 'rot', x: 150, y: 0 }],
      tore: [{ gruppe: 'rot', flaeche: { links: 250, rechts: 290, unten: 0, oben: 300 } }],
      sterne: [{ id: '1', x: 350, y: 500 }],
      zaubersterne: [{ x: 450, y: 500 }],
      zauberbretter: [
        [
          { x: 550, y: 500 },
          { x: 750, y: 500 },
        ],
      ],
      hinweise: [{ id: '18', x: 650, y: 0, text: 'Hüpf!' }],
      strecken: [
        { id: '40', art: 'fliegen', flaeche: { links: 100, rechts: 1000, unten: 0, oben: 872 } },
      ],
      kueken: [{ id: '41', x: 750, y: 100, gruppe: 'nest' }],
      wettlauf: 'pirat',
      zauber: 'flitz',
      schwerkraft: 0.6,
    });
    expect(level.welt.kaesten).toEqual([kiste]);
  });

  it('eine Wunderkiste darf leer sein', () => {
    const { teile } = lies([ebene('wunderkisten', objekt(3, '', [0, 0, 10, 10]))]);
    expect(teile.wunderkisten[0]?.stifte).toEqual([]);
    expect(teile.wunderkisten[0]).not.toHaveProperty('stern');
  });
});
