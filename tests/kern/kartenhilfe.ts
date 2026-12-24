import { leseKarte } from '../../src/spiel/kern/karte.ts';

const werte = (alle: object) =>
  Object.entries(alle).map(([name, value]: [string, unknown]) => ({ name, value }));
export const objekt = (
  id: number,
  name: string,
  [x, y, width = 0, height = 0]: number[],
  mehr = {},
) => ({
  id,
  name,
  x,
  y,
  width,
  height,
  properties: werte(mehr),
});
export const ebene = (name: string, ...objects: unknown[]) => ({
  type: 'objectgroup',
  name,
  objects,
});
const orte = ebene('orte', objekt(1, 'start', [100, 872]), objekt(2, 'ziel', [900, 872]));
export const lies = (layers: unknown[], eigene: object = {}) =>
  leseKarte({
    width: 32,
    height: 32,
    tilewidth: 32,
    tileheight: 32,
    layers: [orte, ...layers],
    properties: werte(eigene),
  });
