const NACHSEHEN_MS = 15 * 60 * 1000;

/** Ob die laufende Seite aus Dateien besteht, die nicht mehr zur bereitliegenden Fassung gehören. */
async function istVeraltet(): Promise<boolean> {
  const eigene = document.querySelectorAll('script[src], link[rel="stylesheet"]');
  const adressen = [...eigene].flatMap((teil) =>
    teil instanceof HTMLScriptElement
      ? [teil.src]
      : teil instanceof HTMLLinkElement
        ? [teil.href]
        : [],
  );
  const treffer = await Promise.all(adressen.map((adresse) => caches.match(adresse)));
  return treffer.includes(undefined);
}

/** Bemerkt neue Fassungen des Spiels. Übernommen werden sie erst, wenn das Spiel es für passend hält. */
export class Fassungswaechter {
  #neueBereit = false;
  readonly #beiNeuer: () => void;

  constructor(beiNeuer: () => void) {
    this.#beiNeuer = beiNeuer;
  }

  get neueBereit(): boolean {
    return this.#neueBereit;
  }

  /** Erst rufen, wenn alles geladen ist: Dann darf die nächste Fassung alte Dateien wegräumen. */
  async beginne(): Promise<void> {
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) {
      return;
    }
    try {
      const anmeldung = await navigator.serviceWorker.register('/dienst.js');
      this.#begleite(anmeldung.waiting ?? anmeldung.installing);
      anmeldung.addEventListener('updatefound', () => this.#begleite(anmeldung.installing));
      const sieNach = () => void anmeldung.update().catch(() => undefined);
      setInterval(sieNach, NACHSEHEN_MS);
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) {
          sieNach();
        }
      });
    } catch {
      // Ohne Service Worker läuft das Spiel wie jede andere Seite
    }
  }

  #begleite(dienst: ServiceWorker | null): void {
    const gehWeiter = () => {
      if (dienst?.state === 'installed') {
        // oxlint-disable-next-line unicorn/require-post-message-target-origin -- gilt nur für Fenster
        dienst.postMessage('uebernimm');
      } else if (dienst?.state === 'activated') {
        void this.#pruefe();
      }
    };
    dienst?.addEventListener('statechange', gehWeiter);
    gehWeiter();
  }

  async #pruefe(): Promise<void> {
    if (!this.#neueBereit && (await istVeraltet())) {
      this.#neueBereit = true;
      this.#beiNeuer();
    }
  }
}
