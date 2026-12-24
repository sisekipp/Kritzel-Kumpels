# Proposal

## Why

Nach Level 1 endet das Spiel an einer Baustelle. Außerdem reagiert im Level wenig auf die Figur, und überall läuft dieselbe Melodie.

## What Changes

- Sechs spielbare Level in eigenen Welten: Bastelwiese, Strand, Stadt, Winter, Geisterburg, Weltraum.
- Bauteile, die auf die Figur antworten: Trampoline, Kanonen, Wunderkisten, Schalter mit Toren, Tiere, fahrende und bröselnde Bretter, Aufwind, Wasser, Eis und Laufbänder.
- Drei Goldsterne je Level und ein Zauberstern, der kurz die Spielregeln ändert.
- Figuren schlagen Salto und jubeln; gefundene Kumpel laufen hinterher.
- Eine Playlist je Welt und eine für die Karte, 20 eigene Lieder.
- Ein Spielstand je Level statt nur für Level 1.

Die Ideen und ihre Quellen stehen in [`docs/recherche.md`](../../../docs/recherche.md).

## Capabilities

### New Capabilities

- `welten`: Aussehen, Laden und Fortschritt der sechs Level.
- `bauteile`: Verhalten von allem, was sich bewegt oder auf Berührung antwortet.
- `musik`: Playlisten und ihre Bedienung.

### Modified Capabilities

Keine archivierten. In `levelkarte` entfallen die Baustellen.

## Impact

- **Code:** `kern/bauteile`, `kern/musik`, `ansicht/bauteile` und `ansicht/papier/welten` sind neu.
- **Spielstand:** Format 2 mit einem Eintrag je Level. Format 1 wird weiter gelesen, und ältere offene Seiten bekommen es zurück.
- **Leistung:** Nur die Bilder eines Levels liegen im Grafikspeicher. Auf dem iPad noch nicht gemessen.
