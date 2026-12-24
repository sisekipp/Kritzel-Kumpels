import sharp from 'sharp';
import { stapele } from './bogen.ts';
import type { Platz, Teil } from './bogen.ts';
import type { Figurgelenke } from './gelenke.ts';
import { zerlege } from './zerlegung.ts';
import type { Zeichnung } from './zerlegung.ts';

interface Stueck extends Teil {
  readonly links: number;
  readonly oben: number;
  readonly figur: string;
  readonly nummer: number;
}

const LID = 'lid';
const LIDMASS = 40;
/** Etwas kleiner als die ganzen Zeichnungen, sonst passen die Stücke nicht auf den Bogen. */
const MASS = 0.93;

/** Geschlossenes Auge aus Papier; eine Figur blinzelt, indem es kurz davorliegt. */
async function maleLid(): Promise<Teil> {
  const mitte = LIDMASS / 2;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${LIDMASS}" height="${LIDMASS}"><circle cx="${mitte}" cy="${mitte}" r="${mitte - 1}" fill="#f7f3e9"/><path d="M4 ${mitte} Q${mitte} ${LIDMASS - 7} ${LIDMASS - 4} ${mitte}" fill="none" stroke="#2f2d2c" stroke-width="4.5" stroke-linecap="round"/></svg>`;
  const bild = await sharp(Buffer.from(svg)).png().toBuffer();
  return { name: LID, bild, breite: LIDMASS, hoehe: LIDMASS };
}

async function ladeZeichnung({ bild }: Teil): Promise<Zeichnung> {
  const { width } = await sharp(bild).metadata();
  const { data, info } = await sharp(bild)
    .resize({ width: Math.round(width * MASS) })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return { breite: info.width, hoehe: info.height, punkte: new Uint8Array(data) };
}

async function schneideZu(stueck: Zeichnung, figur: string, nummer: number): Promise<Stueck> {
  const { breite, hoehe, punkte } = stueck;
  const roh = { raw: { width: breite, height: hoehe, channels: 4 as const } };
  const { data, info } = await sharp(punkte, roh)
    .trim({ background: '#ffffff00', threshold: 8 })
    .png()
    .toBuffer({ resolveWithObject: true });
  return {
    name: `${figur}-${nummer}`,
    bild: data,
    breite: info.width,
    hoehe: info.height,
    links: -(info.trimOffsetLeft ?? 0),
    oben: -(info.trimOffsetTop ?? 0),
    figur,
    nummer,
  };
}

export interface Gliederbogen {
  readonly plaetze: readonly Platz[];
  /** Beschreibung für das Spiel, siehe `src/spiel/ansicht/figur/gliederbogen.ts`. */
  readonly beschreibung: string;
}

function beschreibeFigur(
  { breite, hoehe }: Zeichnung,
  { teile, auge }: Figurgelenke,
  stuecke: readonly (Platz & { teil: Stueck })[],
) {
  const inPunkten = ([x, y]: readonly [number, number]) =>
    [Math.round((x / 100) * breite), Math.round((y / 100) * hoehe)] as const;
  return {
    breite,
    hoehe,
    ...(auge === undefined
      ? {}
      : { auge: [...inPunkten([auge.x, auge.y]), Math.round((auge.radius / 100) * breite)] }),
    glieder: stuecke.map(({ teil, x, y }) => {
      const gelenk = teile[teil.nummer];
      return {
        rolle: gelenk?.rolle ?? 'rumpf',
        schwer: gelenk?.schwer ?? false,
        bogen: [x, y],
        masse: [teil.breite, teil.hoehe],
        lage: [teil.links, teil.oben],
        drehpunkt: inPunkten(gelenk?.drehpunkt ?? [50, 100]),
      };
    }),
  };
}

/** Zerschneidet alle Figuren und verteilt die Stücke samt Augenlid auf einem Bogen. */
export async function baueGliederbogen(
  figuren: readonly Teil[],
  gelenke: ReadonlyMap<string, Figurgelenke>,
): Promise<Gliederbogen> {
  const stuecke = await Promise.all(
    figuren.map(async (figur) => {
      const plan = gelenke.get(figur.name);
      if (plan === undefined) {
        throw new Error(`Für ${figur.name} fehlen die Gelenke`);
      }
      const zeichnung = await ladeZeichnung(figur);
      const teile = await zerlege(zeichnung, plan);
      const zugeschnitten = await Promise.all(
        teile.map((teil, i) => schneideZu(teil, figur.name, i)),
      );
      return { name: figur.name, zeichnung, plan, zugeschnitten };
    }),
  );
  const plaetze = stapele([
    await maleLid(),
    ...stuecke.flatMap(({ zugeschnitten }) => zugeschnitten),
  ]);
  const wo = new Map(plaetze.map((platz) => [platz.teil, platz]));
  const lid = plaetze.find(({ teil }) => teil.name === LID);
  const eintraege = stuecke.map(({ name, zeichnung, plan, zugeschnitten }) => {
    const liegend = zugeschnitten.map((teil) => ({ x: 0, y: 0, ...wo.get(teil), teil }));
    return [name, beschreibeFigur(zeichnung, plan, liegend)] as const;
  });
  const beschreibung = {
    mass: MASS,
    lid: [lid?.x ?? 0, lid?.y ?? 0, LIDMASS],
    figuren: Object.fromEntries(eintraege),
  };
  return { plaetze, beschreibung: `${JSON.stringify(beschreibung)}\n` };
}
