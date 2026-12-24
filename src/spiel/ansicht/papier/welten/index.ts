import type { Weltname } from '../../../kern/levelverzeichnis.ts';
import { BURG } from './burg.ts';
import { DINOTAL } from './dinotal.ts';
import { DSCHUNGEL } from './dschungel.ts';
import { JAHRMARKT } from './jahrmarkt.ts';
import { NASCHLAND } from './naschland.ts';
import { STADT } from './stadt.ts';
import { STRAND } from './strand.ts';
import { RIFF } from './riff.ts';
import { BERGWERK } from './bergwerk.ts';
import { WOLKENREICH } from './wolkenreich.ts';
import { PIRATEN } from './piraten.ts';
import { FABRIK } from './fabrik.ts';
import { RIESENGARTEN } from './riesengarten.ts';
import { VULKAN } from './vulkan.ts';
import { ZAUBERWALD } from './zauberwald.ts';
import { MUSIKLAND } from './musikland.ts';
import { TRAUMLAND } from './traumland.ts';
import { BAUERNHOF } from './bauernhof.ts';
import { FEUERWACHE } from './feuerwache.ts';
import { WESTERN } from './western.ts';
import { RITTERLAND } from './ritterland.ts';
import { KANAL } from './kanal.ts';
import { BAUSTELLE } from './baustelle.ts';
import { UHRWERK } from './uhrwerk.ts';
import { LEUCHTHOEHLE } from './leuchthoehle.ts';
import { DRACHENBERG } from './drachenberg.ts';
import { WEIHNACHTSDORF } from './weihnachtsdorf.ts';
import { MALBUCH } from './malbuch.ts';
import { WUESTE } from './wueste.ts';
import { KINDERZIMMER } from './kinderzimmer.ts';
import { ROBOTERSTADT } from './roboterstadt.ts';
import { ZIRKUS } from './zirkus.ts';
import { TIEFSEE } from './tiefsee.ts';
import { BIENENSTOCK } from './bienenstock.ts';
import { MONSTERSCHULE } from './monsterschule.ts';
import { RIESENKUECHE } from './riesenkueche.ts';
import { KUMPELFEST } from './kumpelfest.ts';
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
  riff: RIFF,
  bergwerk: BERGWERK,
  wolken: WOLKENREICH,
  piraten: PIRATEN,
  fabrik: FABRIK,
  garten: RIESENGARTEN,
  vulkan: VULKAN,
  zauberwald: ZAUBERWALD,
  musikland: MUSIKLAND,
  traumland: TRAUMLAND,
  hof: BAUERNHOF,
  feuerwache: FEUERWACHE,
  western: WESTERN,
  ritterland: RITTERLAND,
  kanal: KANAL,
  baustelle: BAUSTELLE,
  uhrwerk: UHRWERK,
  leuchthoehle: LEUCHTHOEHLE,
  drachenberg: DRACHENBERG,
  weihnachten: WEIHNACHTSDORF,
  malbuch: MALBUCH,
  wueste: WUESTE,
  kinderzimmer: KINDERZIMMER,
  roboterstadt: ROBOTERSTADT,
  zirkus: ZIRKUS,
  tiefsee: TIEFSEE,
  bienenstock: BIENENSTOCK,
  monsterschule: MONSTERSCHULE,
  riesenkueche: RIESENKUECHE,
  kumpelfest: KUMPELFEST,
};
