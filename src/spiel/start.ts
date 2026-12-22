import { starteMessung } from './ansicht/messanzeige/messung.ts';
import { oeffneSpielfenster } from './ansicht/spielfenster.ts';
import { leseEinstellungen } from './kern/einstellungen.ts';
import { Verbindung } from './netz/verbindung.ts';

const einstellungen = leseEinstellungen(location.search);
const verbindung =
  einstellungen.raum === undefined ? undefined : new Verbindung(einstellungen.raum);
const spiel = oeffneSpielfenster(einstellungen, verbindung);

if (einstellungen.messung) {
  starteMessung(spiel, einstellungen, verbindung);
}
