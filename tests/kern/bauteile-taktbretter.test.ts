import { describe, expect, it } from 'vite-plus/test';
import { findeTaktlage, taktlinien } from '../../src/spiel/kern/bauteile/taktbretter.ts';
import { setzeEin } from '../../src/spiel/kern/spielfigur.ts';
import { fuehreVor, mal, mitTeilen, steht } from './hilfe.ts';

const TICK = { id: 't', links: 400, rechts: 600, oben: 200, dauer: 200, versatz: 0 };
const TACK = { ...TICK, id: 'k', versatz: 100 };

describe('Taktbrett', () => {
  it('ist die halbe Zeit da, flackert kurz und ist dann ebenso lange fort', () => {
    const lagen = [0, 60, 61, 99, 100, 199, 200].map((uhr) => findeTaktlage(TICK, uhr));
    expect(lagen).toEqual(['da', 'da', 'flackert', 'flackert', 'fort', 'fort', 'da']);
    expect(findeTaktlage(TACK, 0)).toBe('fort');
    expect(findeTaktlage(TACK, 100)).toBe('da');
  });

  it('trägt im Wechsel mit seinem Partner', () => {
    const linie = [
      { x: 400, y: 200 },
      { x: 600, y: 200 },
    ];
    expect(taktlinien([TICK, { ...TACK, oben: 300 }], 99)).toEqual([linie]);
    expect(taktlinien([{ ...TICK, oben: 300 }, TACK], 100)).toEqual([linie]);
  });

  it('lässt die Figur fallen, sobald es verschwindet', () => {
    const oben = setzeEin(steht('original1', 500, 200));
    const verlauf = fuehreVor(mitTeilen({ taktbretter: [TICK] }), mal(180), oben);
    expect(verlauf[90]?.y).toBe(200);
    expect(verlauf.at(-1)?.y).toBe(0);
  });
});
