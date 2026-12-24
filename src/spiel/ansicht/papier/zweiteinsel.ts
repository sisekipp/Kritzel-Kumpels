import { wieIn } from './inselbau.ts';
import type { Teil } from './inselbau.ts';
import { BERGWERK } from './welten/bergwerk.ts';
import { FABRIK } from './welten/fabrik.ts';
import { MUSIKLAND } from './welten/musikland.ts';
import { PIRATEN } from './welten/piraten.ts';
import { RIESENGARTEN } from './welten/riesengarten.ts';
import { RIFF } from './welten/riff.ts';
import { TRAUMLAND } from './welten/traumland.ts';
import { VULKAN } from './welten/vulkan.ts';
import { WOLKENREICH } from './welten/wolkenreich.ts';
import { ZAUBERWALD } from './welten/zauberwald.ts';

/** Was im Meer und auf der zweiten Insel steht, von hinten nach vorne. */
export const ZWEITE_INSEL: readonly Teil[] = [
  { x: 5600, y: 450, stelle: wieIn(BERGWERK, 'kristalle', 0.55) },
  { x: 6670, y: 450, stelle: wieIn(PIRATEN, 'schiff', 0.46) },
  { x: 7530, y: 450, stelle: wieIn(RIESENGARTEN, 'giesskanne', 0.48) },
  { x: 9220, y: 460, stelle: wieIn(TRAUMLAND, 'spieluhr', 0.5) },
  { x: 5830, y: 470, stelle: wieIn(BERGWERK, 'fuhre', 0.6) },
  { x: 8380, y: 470, stelle: wieIn(ZAUBERWALD, 'pilzhaus', 0.46) },
  { x: 6450, y: 480, stelle: wieIn(PIRATEN, 'truhe', 0.5) },
  { x: 7295, y: 480, stelle: wieIn(RIESENGARTEN, 'riesenblume', 0.46) },
  { x: 8160, y: 480, stelle: wieIn(ZAUBERWALD, 'zauberbaum', 0.46) },
  { x: 9015, y: 480, stelle: wieIn(TRAUMLAND, 'torte', 0.56) },
  { x: 6055, y: 490, stelle: wieIn(WOLKENREICH, 'schloss', 0.46) },
  { x: 6900, y: 500, stelle: wieIn(FABRIK, 'maschine', 0.6) },
  { x: 6240, y: 510, stelle: wieIn(WOLKENREICH, 'regenbogen', 0.5) },
  { x: 7095, y: 520, stelle: wieIn(FABRIK, 'wuerfel', 0.6) },
  { x: 7725, y: 520, stelle: wieIn(VULKAN, 'basalt', 0.55) },
  { x: 7930, y: 530, stelle: wieIn(VULKAN, 'rauchfang', 0.8) },
  { x: 8795, y: 530, stelle: wieIn(MUSIKLAND, 'boxen', 0.55) },
  { x: 8570, y: 540, stelle: wieIn(MUSIKLAND, 'gitarre', 0.46) },
  { x: 5075, y: 580, stelle: wieIn(RIFF, 'koralle', 0.5) },
  { x: 5260, y: 590, stelle: wieIn(RIFF, 'seetang', 0.42) },
  { x: 5590, y: 690, stelle: wieIn(BERGWERK, 'laterne', 0.6) },
  { x: 8145, y: 730, stelle: wieIn(ZAUBERWALD, 'kessel', 0.5) },
  { x: 9000, y: 730, stelle: wieIn(TRAUMLAND, 'geschenk', 0.55) },
  { x: 6440, y: 740, stelle: wieIn(PIRATEN, 'anker', 0.45) },
  { x: 7295, y: 740, stelle: wieIn(RIESENGARTEN, 'erdbeere', 0.55) },
  { x: 5840, y: 750, stelle: wieIn(BERGWERK, 'kristalle', 0.45) },
  { x: 5090, y: 780, stelle: wieIn(RIFF, 'muschel', 0.6) },
  { x: 6690, y: 790, stelle: wieIn(PIRATEN, 'schiff', 0.36) },
  { x: 7545, y: 790, stelle: wieIn(RIESENGARTEN, 'riesenblume', 0.36) },
  { x: 6275, y: 810, stelle: wieIn(WOLKENREICH, 'windrad', 0.42) },
  { x: 9240, y: 810, stelle: wieIn(TRAUMLAND, 'torte', 0.38) },
  { x: 5255, y: 820, stelle: wieIn(RIFF, 'koralle', 0.44) },
  { x: 7980, y: 820, stelle: wieIn(VULKAN, 'feuerstein', 0.55) },
  { x: 8395, y: 820, stelle: wieIn(ZAUBERWALD, 'zauberbaum', 0.36) },
  { x: 7125, y: 830, stelle: wieIn(FABRIK, 'teddy', 0.5) },
  { x: 8830, y: 830, stelle: wieIn(MUSIKLAND, 'trommel', 0.5) },
  { x: 6020, y: 840, stelle: wieIn(WOLKENREICH, 'sichel', 0.5) },
  { x: 6865, y: 860, stelle: wieIn(FABRIK, 'wuerfel', 0.42) },
  { x: 7715, y: 860, stelle: wieIn(VULKAN, 'basalt', 0.36) },
  { x: 8565, y: 880, stelle: wieIn(MUSIKLAND, 'gitarre', 0.34) },
];
