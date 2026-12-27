import lauf1 from '../../../karten/durchlauf/level1-alles-gefunden.json';
import lauf2 from '../../../karten/durchlauf/level2-alles-gefunden.json';
import lauf3 from '../../../karten/durchlauf/level3-alles-gefunden.json';
import lauf4 from '../../../karten/durchlauf/level4-alles-gefunden.json';
import lauf5 from '../../../karten/durchlauf/level5-alles-gefunden.json';
import lauf6 from '../../../karten/durchlauf/level6-alles-gefunden.json';
import lauf7 from '../../../karten/durchlauf/level7-alles-gefunden.json';
import lauf8 from '../../../karten/durchlauf/level8-alles-gefunden.json';
import lauf9 from '../../../karten/durchlauf/level9-alles-gefunden.json';
import lauf10 from '../../../karten/durchlauf/level10-alles-gefunden.json';
import lauf11 from '../../../karten/durchlauf/level11-alles-gefunden.json';
import lauf12 from '../../../karten/durchlauf/level12-alles-gefunden.json';
import lauf13 from '../../../karten/durchlauf/level13-alles-gefunden.json';
import lauf14 from '../../../karten/durchlauf/level14-alles-gefunden.json';
import lauf15 from '../../../karten/durchlauf/level15-alles-gefunden.json';
import lauf16 from '../../../karten/durchlauf/level16-alles-gefunden.json';
import lauf17 from '../../../karten/durchlauf/level17-alles-gefunden.json';
import lauf18 from '../../../karten/durchlauf/level18-alles-gefunden.json';
import lauf19 from '../../../karten/durchlauf/level19-alles-gefunden.json';
import lauf20 from '../../../karten/durchlauf/level20-alles-gefunden.json';
import lauf21 from '../../../karten/durchlauf/level21-alles-gefunden.json';
import lauf22 from '../../../karten/durchlauf/level22-alles-gefunden.json';
import lauf23 from '../../../karten/durchlauf/level23-alles-gefunden.json';
import lauf24 from '../../../karten/durchlauf/level24-alles-gefunden.json';
import lauf25 from '../../../karten/durchlauf/level25-alles-gefunden.json';
import lauf26 from '../../../karten/durchlauf/level26-alles-gefunden.json';
import lauf27 from '../../../karten/durchlauf/level27-alles-gefunden.json';
import lauf28 from '../../../karten/durchlauf/level28-alles-gefunden.json';
import lauf29 from '../../../karten/durchlauf/level29-alles-gefunden.json';
import lauf30 from '../../../karten/durchlauf/level30-alles-gefunden.json';
import lauf31 from '../../../karten/durchlauf/level31-alles-gefunden.json';
import lauf32 from '../../../karten/durchlauf/level32-alles-gefunden.json';
import lauf33 from '../../../karten/durchlauf/level33-alles-gefunden.json';
import lauf34 from '../../../karten/durchlauf/level34-alles-gefunden.json';
import lauf35 from '../../../karten/durchlauf/level35-alles-gefunden.json';
import lauf36 from '../../../karten/durchlauf/level36-alles-gefunden.json';
import lauf37 from '../../../karten/durchlauf/level37-alles-gefunden.json';
import lauf38 from '../../../karten/durchlauf/level38-alles-gefunden.json';
import lauf39 from '../../../karten/durchlauf/level39-alles-gefunden.json';
import lauf40 from '../../../karten/durchlauf/level40-alles-gefunden.json';
import type { Figurkennung } from '../../protokoll/figuren.ts';
import { leseAufzeichnung } from '../kern/aufzeichnung.ts';
import { Durchgang } from '../kern/durchgang.ts';
import type { Eingabe } from '../kern/eingabe.ts';
import { figurdaten, STARTFIGUR } from '../kern/figurendaten.ts';
import type { Level } from '../kern/level.ts';
import { Selbstlauf } from '../kern/selbstlauf.ts';
import type { Spielbeginn } from '../kern/spielbeginn.ts';
import { standhoehe, umriss } from '../kern/welt.ts';
import type { Punkt } from '../kern/welt.ts';
import type { Fortschritt } from '../netz/fortschritt.ts';
import type { Levelwahl } from './levelwahl.ts';

const LAEUFE: readonly unknown[] = [
  lauf1,
  lauf2,
  lauf3,
  lauf4,
  lauf5,
  lauf6,
  lauf7,
  lauf8,
  lauf9,
  lauf10,
  lauf11,
  lauf12,
  lauf13,
  lauf14,
  lauf15,
  lauf16,
  lauf17,
  lauf18,
  lauf19,
  lauf20,
  lauf21,
  lauf22,
  lauf23,
  lauf24,
  lauf25,
  lauf26,
  lauf27,
  lauf28,
  lauf29,
  lauf30,
  lauf31,
  lauf32,
  lauf33,
  lauf34,
  lauf35,
  lauf36,
  lauf37,
  lauf38,
  lauf39,
  lauf40,
];
/** Ab Level 2 rechnen die Aufzeichnungen mit den Figuren, die etwas Besonderes können. */
const KOENNER: readonly Figurkennung[] = ['pupsmann', 'superhund', 'muellmann'];

interface Zutaten {
  readonly wahl: Levelwahl;
  readonly tasten: { naechste(): Eingabe };
  readonly fortschritt: Fortschritt;
  readonly beginn: Spielbeginn;
  readonly selbstlaufend: boolean;
}

function findeStart({ boden, start, welt }: Level, ort: number | undefined): Punkt {
  if (ort === undefined) {
    return start;
  }
  const darunter = boden.filter(({ links, rechts }) => links <= ort && ort < rechts);
  const y = Math.max(0, ...darunter.map(({ oben }) => oben));
  const obenDrauf = umriss({ x: ort, y }, figurdaten(STARTFIGUR));
  return { x: ort, y: Math.max(0, standhoehe(welt, obenDrauf)) };
}

/** Für Messläufe: der aufgezeichnete Durchgang mit allen Funden, bei jedem Mal genau gleich. */
function beginneSelbstlauf({ eintrag, level }: Levelwahl): Durchgang {
  const aufzeichnung = leseAufzeichnung(LAEUFE[eintrag.nummer - 1]);
  const eingaben = new Selbstlauf(aufzeichnung, (zu) => void durchgang.wechsle(zu));
  const funde = eintrag.nummer === 1 ? [] : KOENNER;
  const durchgang = new Durchgang(level, { eingaben, funde });
  return durchgang;
}

/** Beginnt das gewählte Level: von Hand gespielt oder im Messlauf von selbst. */
export const baueDurchgang =
  ({ wahl, tasten, fortschritt, beginn, selbstlaufend }: Zutaten): (() => Durchgang) =>
  () => {
    if (selbstlaufend) {
      return beginneSelbstlauf(wahl);
    }
    // Der Ort aus der Adresse gilt nur für das Level, mit dem sie begann
    const ort = wahl.eintrag === beginn.eintrag ? beginn.ort : undefined;
    const start = findeStart(wahl.level, ort);
    const funde = fortschritt.stand.figuren;
    return new Durchgang(wahl.level, { eingaben: tasten, funde, start });
  };
