import type { Haltung } from '../haltung.ts';
import type { Regungsstand } from './regungen.ts';

/** Drehungen im Bogenmaß. Positiv heißt: Fuß nach vorne, Arm nach oben, Kopf nach vorne. */
export interface Zielstellung {
  readonly beinVorn: number;
  readonly beinHinten: number;
  readonly arm: number;
  readonly kopf: number;
}

export interface Gliederlage {
  readonly haltung: Haltung;
  /** Sekunden, seit es die Figur gibt. */
  readonly zeit: number;
  /** Tempo nach oben in Welteinheiten je Sekunde. */
  readonly steigen: number;
  readonly schwimmt: boolean;
  /** Unterwegs aus der Kanone. */
  readonly fliegt: boolean;
  readonly haengt: boolean;
  readonly jubelt: boolean;
  /** Steht mit einem Fuß über der Kante. */
  readonly balanciert: boolean;
  readonly regung: Regungsstand;
}

const STEHEND: Zielstellung = { beinVorn: 0, beinHinten: 0, arm: 0, kopf: 0 };

/** Ein Bein schwingt vor, das andere zurück, der Arm schwingt gegen das vordere Bein. */
function laufe({ haltung: { schritt, laufen } }: Gliederlage): Zielstellung {
  const schwung = Math.sin(schritt) * laufen;
  return {
    beinVorn: schwung * 0.8,
    beinHinten: -schwung * 0.8,
    arm: 0.12 * laufen - schwung * 0.4,
    kopf: (0.05 + Math.sin(schritt * 2) * 0.05) * laufen,
  };
}

/** Beim Steigen große Schere, beim Fallen strampeln und den Arm hochreißen. */
function springe({ steigen, zeit }: Gliederlage): Zielstellung {
  if (steigen > 0) {
    return { beinVorn: 0.95, beinHinten: -0.75, arm: -0.35, kopf: -0.14 };
  }
  const strampeln = Math.sin(zeit * 17) * 0.4;
  const rudern = Math.sin(zeit * 21) * 0.18;
  return {
    beinVorn: 0.25 + strampeln,
    beinHinten: -0.25 - strampeln,
    arm: 0.85 + rudern,
    kopf: 0.12,
  };
}

function schwimme({ zeit }: Gliederlage): Zielstellung {
  const paddeln = Math.sin(zeit * 11) * 0.5;
  return { beinVorn: paddeln, beinHinten: -paddeln, arm: Math.sin(zeit * 5) * 0.75, kopf: -0.22 };
}

function haenge({ zeit }: Gliederlage): Zielstellung {
  const baumeln = Math.sin(zeit * 3.4) * 0.35;
  return { beinVorn: baumeln + 0.12, beinHinten: baumeln - 0.12, arm: 1.15, kopf: -0.16 };
}

function juble({ zeit }: Gliederlage): Zielstellung {
  const winken = Math.sin(zeit * 19) * 0.4;
  const tanzen = Math.sin(zeit * 12) * 0.35;
  return { beinVorn: tanzen, beinHinten: tanzen, arm: 0.75 + winken, kopf: tanzen * 0.4 };
}

/** Mit dem Arm rudern und ein Bein in die Luft strecken, um nicht hinunterzufallen. */
function balanciere({ zeit }: Gliederlage): Zielstellung {
  const rudern = Math.sin(zeit * 13);
  return { beinVorn: 0.3 + rudern * 0.22, beinHinten: 0, arm: 0.8 + rudern * 0.5, kopf: -0.2 };
}

/** Wie ein Hampelmann, an dessen Schnur jemand zieht: Alles klappt zugleich auf und zu. */
function hample(huelle: number, verlauf: number): Zielstellung {
  const zug = huelle * Math.max(0, Math.sin(verlauf * 8 * Math.PI));
  return { beinVorn: zug * 0.7, beinHinten: -zug * 0.7, arm: zug * 1.2, kopf: -zug * 0.08 };
}

function regeSich(lage: Gliederlage): Zielstellung {
  const { verlauf } = lage.regung;
  const huelle = Math.sin(verlauf * Math.PI);
  switch (lage.regung.regung) {
    case 'hampeln':
      return hample(huelle, verlauf);
    case 'verbeugen':
      return { ...STEHEND, beinHinten: -huelle * 0.3, arm: huelle * 0.5, kopf: huelle * 0.4 };
    case 'salutieren':
      // Die Hand bleibt eine Weile an der Mütze
      return { ...STEHEND, arm: Math.min(1, huelle * 2.2) * 1.25, kopf: -huelle * 0.1 };
    default:
      return wartet(lage, huelle);
  }
}

function wartet({ zeit, regung: { regung, verlauf } }: Gliederlage, huelle: number): Zielstellung {
  switch (regung) {
    case 'winken':
      return {
        ...STEHEND,
        arm: huelle * (0.7 + Math.sin(verlauf * 32) * 0.3),
        kopf: -huelle * 0.06,
      };
    case 'umschauen':
      return { ...STEHEND, kopf: Math.sin(verlauf * 2 * Math.PI) * 0.2 };
    case 'tippeln':
      return { ...STEHEND, beinVorn: huelle * Math.max(0, Math.sin(verlauf * 28)) * 0.45 };
    case 'strecken':
      return {
        beinVorn: huelle * 0.2,
        beinHinten: -huelle * 0.2,
        arm: huelle,
        kopf: -huelle * 0.2,
      };
    case 'tanzen': {
      const takt = Math.sin(verlauf * 6 * Math.PI);
      return {
        beinVorn: huelle * takt * 0.42,
        beinHinten: huelle * takt * -0.42,
        arm: huelle * (0.6 + takt * 0.4),
        kopf: huelle * takt * 0.16,
      };
    }
    case 'nicken':
      return { ...STEHEND, kopf: huelle * Math.max(0, Math.sin(verlauf * 20)) * 0.24 };
    case 'schlafen':
      return { ...STEHEND, kopf: verlauf * (0.3 + Math.sin(zeit * 1.6) * 0.05) };
    default:
      return STEHEND;
  }
}

/** Wohin die Glieder gerade wollen. Wie sie dorthin schwingen, bestimmen ihre Federn. */
export function findeZiel(lage: Gliederlage): Zielstellung {
  if (lage.haengt) {
    return haenge(lage);
  }
  if (lage.fliegt) {
    return { beinVorn: -0.3, beinHinten: -0.45, arm: 0.9, kopf: -0.3 };
  }
  if (lage.schwimmt) {
    return schwimme(lage);
  }
  if (lage.haltung.flug > 0.5) {
    return springe(lage);
  }
  if (lage.jubelt) {
    return juble(lage);
  }
  const unten = findeStand(lage);
  return lage.haltung.einsatz > 0.5 ? { ...unten, ...packeAn(lage) } : unten;
}

/** Mit Schlauch, Gitarre, Hammer oder Schild: Der Arm arbeitet, die Beine tun, was sie wollen. */
const packeAn = ({ zeit }: Gliederlage): Pick<Zielstellung, 'arm' | 'kopf'> => ({
  arm: 0.95 + Math.sin(zeit * 18) * 0.3,
  kopf: Math.sin(zeit * 9) * 0.14,
});

function findeStand(lage: Gliederlage): Zielstellung {
  if (lage.haltung.laufen > 0.2) {
    return laufe(lage);
  }
  return lage.balanciert ? balanciere(lage) : regeSich(lage);
}
