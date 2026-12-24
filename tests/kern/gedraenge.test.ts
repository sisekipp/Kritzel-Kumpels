import { expect, it } from 'vite-plus/test';
import { gehtHindurch } from '../../src/spiel/kern/gedraenge.ts';

const FIGUR = { x: 500, y: 60 };

it.each<[string, boolean, [number, number], boolean]>([
  ['wird sonst geschoben', false, [45, 0], false],
  ['gibt frei, was tief in ihr steckt', false, [36, -30], true],
  ['gilt nach beiden Seiten', false, [-36, 0], true],
  ['stößt weg, worauf sie landet', false, [0, -61], false],
  ['bleibt durchlässig, solange sich beide berühren', true, [66, 0], true],
  ['auch nach unten', true, [0, -96], true],
  ['schiebt wieder, sobald sie vorbei ist', true, [67, 0], false],
  ['oder darüber hinweg', true, [0, 97], false],
])('%s', (_, bisher, [dx, dy], erwartet) => {
  expect(gehtHindurch(bisher, FIGUR, { x: 500 + dx, y: 60 + dy })).toBe(erwartet);
});
