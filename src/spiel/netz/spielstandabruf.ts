import { berechtigung } from '../../protokoll/spielcode.ts';
import { FORMATKOPF, pruefeSpielstand, SPIELSTANDPFAD } from '../../protokoll/spielstand.ts';
import type { Spielstand } from '../../protokoll/spielstand.ts';

const GEDULD_MS = 8000;

export type Antwort =
  | { readonly art: 'stand'; readonly stand: Spielstand }
  | { readonly art: 'unbekannt' }
  | { readonly art: 'geloescht' }
  | { readonly art: 'fehler' };

function rufe(code: string, method: string, body?: string): Promise<Response> {
  return fetch(SPIELSTANDPFAD, {
    method,
    headers: { Authorization: berechtigung(code), [FORMATKOPF.name]: FORMATKOPF.wert },
    signal: AbortSignal.timeout(GEDULD_MS),
    // Schickt die letzte Sicherung auch dann noch ab, wenn die Seite gerade geschlossen wird
    keepalive: true,
    ...(body === undefined ? {} : { body }),
  });
}

async function deute(antwort: Response): Promise<Antwort> {
  if (antwort.status === 404) {
    return { art: 'unbekannt' };
  }
  if (antwort.status === 410) {
    return { art: 'geloescht' };
  }
  const stand = antwort.ok ? pruefeSpielstand(await antwort.json()) : undefined;
  return stand === undefined ? { art: 'fehler' } : { art: 'stand', stand };
}

export async function ladeStand(code: string): Promise<Antwort> {
  try {
    return await deute(await rufe(code, 'GET'));
  } catch {
    return { art: 'fehler' };
  }
}

export async function sichereStand(code: string, stand: Spielstand): Promise<Antwort> {
  try {
    return await deute(await rufe(code, 'PUT', JSON.stringify(stand)));
  } catch {
    return { art: 'fehler' };
  }
}

export async function loescheStand(code: string): Promise<boolean> {
  try {
    return (await rufe(code, 'DELETE')).ok;
  } catch {
    return false;
  }
}
