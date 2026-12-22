import { starteMessung } from './ansicht/messanzeige/messung.ts';
import { Prototypszene } from './ansicht/prototypszene.ts';
import { starteSpiel } from './ansicht/spiel.ts';
import { oeffneSpielfenster } from './ansicht/spielfenster.ts';
import { Ablage, Merkzettel } from './kern/ablage.ts';
import { leseEinstellungen } from './kern/einstellungen.ts';
import type { Einstellungen } from './kern/einstellungen.ts';
import { leseSpielbeginn } from './kern/spielbeginn.ts';
import { Fortschritt } from './netz/fortschritt.ts';
import { Verbindung } from './netz/verbindung.ts';

/** Belastungsszene und Verbindungsprobe, solange die Messläufe auf dem iPad ausstehen. */
function startePrototyp(einstellungen: Einstellungen): void {
  const { raum, stufe, messung } = einstellungen;
  const verbindung = raum === undefined ? undefined : new Verbindung(raum);
  const spiel = oeffneSpielfenster(stufe).starte([new Prototypszene(einstellungen, verbindung)]);
  if (messung) {
    starteMessung(spiel, einstellungen, verbindung);
  }
}

function starteLevel(einstellungen: Einstellungen): void {
  // Messläufe sammeln von selbst und dürfen den echten Spielstand nicht verändern
  const ablage = new Ablage(einstellungen.messung ? new Merkzettel() : localStorage);
  const fortschritt = new Fortschritt(ablage);
  const beginn = leseSpielbeginn(location.search);
  const spiel = starteSpiel({ einstellungen, beginn, ablage, fortschritt });
  if (einstellungen.messung) {
    starteMessung(spiel, einstellungen, undefined);
  }
}

const einstellungen = leseEinstellungen(location.search);
const { imLevel } = leseSpielbeginn(location.search);
if (einstellungen.raum !== undefined || (einstellungen.messung && !imLevel)) {
  startePrototyp(einstellungen);
} else {
  starteLevel(einstellungen);
}
