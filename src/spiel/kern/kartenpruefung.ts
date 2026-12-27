import { STIFTE_JE_LEVEL } from '../../protokoll/spielstand.ts';
import { fussort, istReise, istSchleuse, ortDesGriffs } from './bauteile/griffe.ts';
import { kannBeseitigen } from './faehigkeiten/hindernisse.ts';
import { pruefeSpielart } from './spielartpruefung.ts';
import { ALLE_FIGUREN, figurdaten, STARTFIGUR } from './figurendaten.ts';
import { beginneLevel, begehbareWelt, zaehleStifte } from './level.ts';
import type { Level } from './level.ts';
import { istFrei, standhoehe, STUFE, ueberschneiden, umriss } from './welt.ts';
import type { Punkt } from './welt.ts';

/** Ein Level mit eigenem Team darf ohne Versteck auskommen. */
const WENIGSTE_FIGUREN = { allein: 1, team: 0 } as const;
const MEISTE_FIGUREN = 8;
const MIN_RUECKSETZPUNKTE = 3;
const STERNE = '123';
/** Mit ihnen lernt man das Wechseln, und spätere Level rechnen mit ihnen. */
const ERSTE_HELFER: ReadonlySet<string> = new Set(['pupsmann', 'superhund', 'muellmann']);
/** So groß ist das breiteste Spielzeug. */
const SPIELZEUGMASS = { breite: 52, hoehe: 40 } as const;

const SPIELBARE = ALLE_FIGUREN.filter(
  ({ kennung, faehigkeit }) => kennung === STARTFIGUR || faehigkeit !== undefined,
);

function traegt(level: Level, ort: Punkt): boolean {
  return standhoehe(level.welt, umriss(ort, figurdaten(STARTFIGUR))) > -Infinity;
}

type Regel = readonly [erfuellt: boolean, fehler: string];

const maengel = (regeln: readonly Regel[]) =>
  regeln.filter(([erfuellt]) => !erfuellt).map(([, fehler]) => fehler);

function pruefeAnzahlen(level: Level): string[] {
  const kennungen = level.verstecke.map(({ kennung }) => kennung);
  const wenigste = WENIGSTE_FIGUREN[level.team.length > 0 ? 'team' : 'allein'];
  const [stifte, punkte] = [zaehleStifte(level), level.ruecksetzpunkte.length];
  return maengel([
    [stifte === STIFTE_JE_LEVEL, `Es sind ${stifte} statt ${STIFTE_JE_LEVEL} Buntstifte`],
    [
      kennungen.length >= wenigste && kennungen.length <= MEISTE_FIGUREN,
      `Es sind ${kennungen.length} Figuren statt ${wenigste} bis ${MEISTE_FIGUREN}`,
    ],
    [new Set(kennungen).size === kennungen.length, 'Eine Figur ist doppelt versteckt'],
    [!kennungen.includes(STARTFIGUR), 'Die Startfigur darf nicht versteckt sein'],
    [punkte >= MIN_RUECKSETZPUNKTE, `Es sind nur ${punkte} Rücksetzpunkte`],
  ]);
}

function pruefeBauteile({ teile }: Level): string[] {
  const { sterne, wunderkisten, tore, fahrbretter, zaubersterne } = teile;
  const oeffner = [...teile.schalter, ...teile.kueken];
  const kennungen = [...sterne.map(({ id }) => id), ...wunderkisten.map(({ stern }) => stern)];
  const gefunden = kennungen.filter((id) => id !== undefined).sort();
  return maengel([
    [gefunden.join('') === STERNE, `Goldsterne: „${gefunden.join('')}“ statt „${STERNE}“`],
    [zaubersterne.length > 0, 'Es fehlt ein Zauberstern'],
    ...tore.map(({ gruppe }): Regel => [
      oeffner.some((eintrag) => eintrag.gruppe === gruppe),
      `Zum Tor „${gruppe}“ fehlt der Schalter`,
    ]),
    ...fahrbretter.map(({ id, weg, dauer }): Regel => [
      // Größtes Tempo in der Mitte des Wegs; schneller verlöre das Brett seinen Fahrgast
      (Math.abs(weg.y) * Math.PI) / dauer < STUFE,
      `Das Brett ${id} fährt zu schnell`,
    ]),
  ]);
}

function pruefeOrte(level: Level): string[] {
  const { welt, start, ziel, ruecksetzpunkte, stifte } = level;
  const stehend = [start, ziel, ...ruecksetzpunkte];
  return [
    ...stehend
      .filter((ort) => !traegt(level, ort))
      .map(({ x }) => `Unter dem Ort bei x = ${x} fehlt der Boden`),
    // Nach einem Sturz muss jede spielbare Figur an ihrem Rücksetzpunkt Platz haben
    ...[start, ...ruecksetzpunkte]
      .filter((ort) => !SPIELBARE.every((figur) => istFrei(welt, umriss(ort, figur))))
      .map(({ x }) => `Bei x = ${x} ist zu wenig Platz für alle spielbaren Figuren`),
    ...stifte
      .filter((stift) => !istFrei(welt, umriss(stift, { breite: 1, hoehe: 1 })))
      .map(({ id }) => `Der Buntstift ${id} steckt in einem Hindernis`),
  ];
}

/** So oft wird der Weg einer Blase abgetastet; aussteigen kann man an jeder Stelle. */
const PROBEN = 40;

/** Unterwegs und am Ende einer Reise muss jede spielbare Figur Platz haben. */
function pruefeReisen(level: Level): string[] {
  const welt = begehbareWelt(level, beginneLevel());
  return level.teile.griffe
    .filter(istReise)
    .filter((reise) => {
      // Im Rohr steigt niemand aus, dort zählt nur das Ende
      const erste = istSchleuse(reise) ? PROBEN : 0;
      const orte = Array.from({ length: PROBEN + 1 - erste }, (_, i) =>
        ortDesGriffs(reise, 0, ((erste + i) / PROBEN) * reise.dauer),
      );
      return !SPIELBARE.every((figur) =>
        orte.every((ort) => istFrei(welt, umriss(fussort(reise, ort, figur.hoehe), figur))),
      );
    })
    .map(({ id }) => `Die Reise ${id} führt durch ein Hindernis`);
}

/** Steiler verlöre eine rennende Figur die Lore unter den Füßen. */
const STEILSTES_GLEIS = 0.55;

function pruefeGleise({ teile }: Level): string[] {
  return teile.reittiere
    .filter(({ gleis = [] }) =>
      gleis.some((ecke, i) => {
        const naechste = gleis[i + 1] ?? ecke;
        return Math.abs(naechste.y - ecke.y) > STEILSTES_GLEIS * (naechste.x - ecke.x);
      }),
    )
    .map(({ id }) => `Das Gleis ${id} ist zu steil`);
}

/** Was in einem Tor oder einer Kiste steckt, würde beim ersten Schritt davongeschleudert. */
function pruefeSpielzeug(level: Level): string[] {
  const welt = begehbareWelt(level, beginneLevel());
  const trampoline = level.teile.trampoline.map(({ flaeche }) => flaeche);
  const besetzt = { ...welt, kaesten: [...welt.kaesten, ...trampoline] };
  return level.spielzeug
    .filter((ding) => !istFrei(besetzt, umriss(ding, SPIELZEUGMASS)))
    .map(({ bild, x }) => `Spielzeug „${bild}“ bei x = ${x} steckt in einem Hindernis`);
}

/** Wer gebraucht wird, muss dabei sein, und wer dabei ist, wird auch gebraucht. */
function pruefeTeam({ team, kumpelstellen, hindernisse }: Level): string[] {
  const gebraucht = new Set(kumpelstellen.map(({ kennung }) => kennung));
  return maengel([
    ...[...gebraucht].map((kennung): Regel => [
      team.includes(kennung),
      `${figurdaten(kennung).name} fehlt im Team`,
    ]),
    ...team.map((kennung): Regel => [
      gebraucht.has(kennung),
      `${figurdaten(kennung).name} hat im Team nichts zu tun`,
    ]),
    ...team.map((kennung): Regel => [
      figurdaten(kennung).faehigkeit !== undefined,
      `${figurdaten(kennung).name} kann nichts Besonderes`,
    ]),
    ...(team.length > 0 ? hindernisse : []).map(({ id, art, flaeche }): Regel => [
      kumpelstellen.some(
        (stelle) => kannBeseitigen(stelle.kennung, art) && ueberschneiden(stelle.flaeche, flaeche),
      ),
      `Beim Hindernis ${id} fehlt die Kumpelstelle`,
    ]),
  ]);
}

/** Alle Mängel einer Karte als Sätze. Eine leere Liste heißt: Das Level darf ins Spiel. */
export function pruefeKarte(level: Level): string[] {
  return [
    ...pruefeAnzahlen(level),
    ...pruefeBauteile(level),
    ...pruefeOrte(level),
    ...pruefeReisen(level),
    ...pruefeGleise(level),
    ...pruefeSpielzeug(level),
    ...pruefeTeam(level),
    ...pruefeSpielart(level),
  ];
}

/** Prüft alle Level zusammen: Jede Figur hat genau ein Versteck, die ersten drei Helfer in Level 1. */
export function pruefeReihe(level: readonly Level[]): string[] {
  const verstecke = level.map((eines) => eines.verstecke.map(({ kennung }) => kennung));
  return maengel(
    ALLE_FIGUREN.filter(({ kennung }) => kennung !== STARTFIGUR).flatMap(
      ({ kennung, name }): Regel[] => [
        [
          verstecke.flat().filter((versteckt) => versteckt === kennung).length === 1,
          `${name} braucht genau ein Versteck`,
        ],
        [
          !ERSTE_HELFER.has(kennung) || verstecke[0]?.includes(kennung) === true,
          `${name} gehört in Level 1`,
        ],
      ],
    ),
  );
}
