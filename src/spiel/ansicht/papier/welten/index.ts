import type { Weltname } from '../../../kern/levelverzeichnis.ts';
import { BURG } from './burg.ts';
import { DINOTAL } from './dinotal.ts';
import { DSCHUNGEL } from './dschungel.ts';
import { JAHRMARKT } from './jahrmarkt.ts';
import { NASCHLAND } from './naschland.ts';
import { STADT } from './stadt.ts';
import { STRAND } from './strand.ts';
import type { Weltbild } from './weltbild.ts';
import { WELTRAUM } from './weltraum.ts';
import { WIESE } from './wiese.ts';
import { WINTER } from './winter.ts';

export const WELTBILDER: Readonly<Record<Weltname, Weltbild>> = {
  wiese: WIESE,
  strand: STRAND,
  stadt: STADT,
  winter: WINTER,
  burg: BURG,
  weltraum: WELTRAUM,
  dschungel: DSCHUNGEL,
  naschland: NASCHLAND,
  jahrmarkt: JAHRMARKT,
  dinotal: DINOTAL,
};
