import { env, exports } from 'cloudflare:workers';
import { codeAusBerechtigung } from '../protokoll/spielcode.ts';
import { FORMATKOPF, inAltesFormat, leseSpielstand } from '../protokoll/spielstand.ts';
import { leseBegrenzt } from './koerper.ts';
import type { Auskunft } from './spielstandhalter.ts';

const fehler = (status: number, text: string) => new Response(text, { status });

function antworte({ headers }: Request, auskunft: Auskunft): Response {
  if (auskunft.art === 'stand') {
    const { stand } = auskunft;
    const verstehtNeues = headers.get(FORMATKOPF.name) === FORMATKOPF.wert;
    return Response.json(verstehtNeues ? stand : inAltesFormat(stand), {
      headers: { 'Cache-Control': 'no-store' },
    });
  }
  return auskunft.art === 'geloescht'
    ? fehler(410, 'Dieser Spielstand wurde gelöscht')
    : fehler(404, 'Diesen Spielcode gibt es nicht');
}

async function sichere(anfrage: Request, code: string): Promise<Response> {
  const text = await leseBegrenzt(anfrage);
  if (text === undefined) {
    return fehler(413, 'Der Spielstand ist zu groß');
  }
  const stand = leseSpielstand(text);
  return stand === undefined
    ? fehler(400, 'Der Spielstand ist ungültig')
    : antworte(anfrage, await exports.Spielstandhalter.getByName(code).fuehreZusammen(stand));
}

async function bearbeite(anfrage: Request, code: string): Promise<Response> {
  const halter = exports.Spielstandhalter.getByName(code);
  switch (anfrage.method) {
    case 'GET':
      return antworte(anfrage, await halter.lade());
    case 'PUT':
      return sichere(anfrage, code);
    case 'DELETE':
      await halter.loesche();
      return new Response(null, { status: 204 });
    default:
      return new Response('Nicht erlaubt', {
        status: 405,
        headers: { Allow: 'GET, PUT, DELETE' },
      });
  }
}

/** Gedrosselt wird je Internetadresse und vor jeder Prüfung, damit niemand Codes durchprobieren kann. */
export async function bedieneSpielstand(anfrage: Request): Promise<Response> {
  const herkunft = anfrage.headers.get('CF-Connecting-IP') ?? 'unbekannt';
  const { success } = await env.SPIELSTAND_DROSSEL.limit({ key: herkunft });
  if (!success) {
    return new Response('Zu viele Anfragen', { status: 429, headers: { 'Retry-After': '60' } });
  }
  const code = codeAusBerechtigung(anfrage.headers.get('Authorization'));
  return code === undefined ? fehler(400, 'Der Spielcode fehlt') : bearbeite(anfrage, code);
}
