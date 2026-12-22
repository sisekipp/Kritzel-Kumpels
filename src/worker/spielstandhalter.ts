import { DurableObject } from 'cloudflare:workers';
import { pruefeSpielstand, vereinige } from '../protokoll/spielstand.ts';
import type { Spielstand } from '../protokoll/spielstand.ts';

const STAND = 'stand';
const LOESCHMARKE = 'geloescht';
const AUFBEWAHRUNG_MONATE = 12;

export type Auskunft =
  | { readonly art: 'stand'; readonly stand: Spielstand }
  | { readonly art: 'unbekannt' }
  | { readonly art: 'geloescht' };

function ablaufdatum(): Date {
  const ablauf = new Date();
  ablauf.setUTCMonth(ablauf.getUTCMonth() + AUFBEWAHRUNG_MONATE);
  return ablauf;
}

/**
 * Bewahrt den Spielstand eines einzigen Spielcodes auf. Zugriffe laufen nacheinander,
 * deshalb geht beim Zusammenführen zweier Geräte nichts verloren.
 */
export class Spielstandhalter extends DurableObject {
  async lade(): Promise<Auskunft> {
    const auskunft = await this.#sieheNach();
    if (auskunft.art === 'stand') {
      await this.#verlaengere();
    }
    return auskunft;
  }

  async fuehreZusammen(neu: Spielstand): Promise<Auskunft> {
    const bisher = await this.#sieheNach();
    if (bisher.art === 'geloescht') {
      return bisher;
    }
    const stand = bisher.art === 'stand' ? vereinige(bisher.stand, neu) : neu;
    await this.ctx.storage.put(STAND, stand);
    await this.#verlaengere();
    return { art: 'stand', stand };
  }

  /** Die Löschmarke verhindert, dass ein zweites Gerät den gelöschten Stand wieder anlegt. */
  async loesche(): Promise<void> {
    const bisher = await this.#sieheNach();
    if (bisher.art === 'stand') {
      await this.ctx.storage.delete(STAND);
      await this.ctx.storage.put(LOESCHMARKE, true);
      await this.#verlaengere();
    }
  }

  override async alarm(): Promise<void> {
    await this.ctx.storage.deleteAll();
  }

  async #sieheNach(): Promise<Auskunft> {
    if ((await this.ctx.storage.get(LOESCHMARKE)) !== undefined) {
      return { art: 'geloescht' };
    }
    const stand = pruefeSpielstand(await this.ctx.storage.get(STAND));
    return stand === undefined ? { art: 'unbekannt' } : { art: 'stand', stand };
  }

  async #verlaengere(): Promise<void> {
    await this.ctx.storage.setAlarm(ablaufdatum());
  }
}
