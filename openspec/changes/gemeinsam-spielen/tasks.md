# Tasks

## 1. Spielraum auf dem Server

- [ ] 1.1 Prüfen, dass `huepfspiel-erstes-level` umgesetzt ist und die Messung zu zweit bestanden hat; geprüft durch den Eintrag in `docs/messungen.md`
- [ ] 1.2 Nachrichtenformat mit Version und Prüfung für Spiel und Worker gemeinsam festlegen; geprüft durch Unit-Tests mit gültigen, unbekannten und zu großen Nachrichten
- [ ] 1.3 Durable Object für Räume mit Öffnen, Bildcode, Belegung und Ablauf umsetzen; geprüft durch Tests in der Workers-Laufzeit für doppelte Codes, 15 Minuten, 2 Stunden und Löschung per Alarm
- [ ] 1.4 Anklopfen, Hereinlassen, Ablehnen und Rückkehrgeheimnis umsetzen; geprüft durch Tests, dass ein nicht hereingelassenes Gerät keinen Spielzustand erhält und ein drittes abgewiesen wird
- [ ] 1.5 Zustände weiterreichen und Ereignisse speichern, mit Hibernation; geprüft durch Tests, dass der Levelzustand einen Neustart des Objekts übersteht
- [ ] 1.6 Begrenzung von Beitrittsversuchen und Nachrichten umsetzen; geprüft durch Tests für den elften Versuch und wiederholte ungültige Nachrichten

## 2. Verbindung im Spiel

- [ ] 2.1 Verbindungsteil mit Lebenszeichen, Wiederverbindung und Ereignispuffer umsetzen; geprüft durch Unit-Tests mit simulierten Abbrüchen
- [ ] 2.2 Zweite Figur mit Interpolation anzeigen; geprüft durch Unit-Tests mit 100 ms Laufzeit, Schwankung und Datenverlust
- [ ] 2.3 Levelzustand beim Beitritt und Wiederkommen zusammenführen; geprüft durch einen Playwright-Test, in dem beide getrennt verschiedene Figuren finden
- [ ] 2.4 Abweichende Spielversionen erkennen; geprüft durch einen Test mit alter Protokollversion

## 3. Einladen und Beitreten

- [ ] 3.1 „Zusammen spielen“ mit Raum öffnen und Bildcode umsetzen; geprüft durch einen Playwright-Test einschließlich fehlender Verbindung
- [ ] 3.2 Bildcode-Eingabe mit 40 Figuren umsetzen; geprüft durch Tests für richtigen, falschen und abgelaufenen Code sowie Tasten von mindestens 60 × 60 CSS-Pixeln
- [ ] 3.3 Einladungslink im Elternbereich teilen und kopieren; geprüft durch einen Test, dass Code und Geheimnis in keiner Serveranfrage-Adresse erscheinen
- [ ] 3.4 Anklopfen, Hereinlassen und Verlassen darstellen; geprüft durch einen Playwright-Test mit zwei Browsern
- [ ] 3.5 Beitritt mit einem Kind ohne Lesehilfe ausprobieren; geprüft durch notierte Beobachtung in `docs/abnahme.md`

## 4. Gemeinsam im Level

- [ ] 4.1 Gemeinsame Funde, Buntstifte und Hindernisse umsetzen; geprüft durch Tests mit fast gleichzeitigen Berührungen
- [ ] 4.2 Funde in den eigenen Spielstand beider Geräte übernehmen; geprüft durch einen Test, dass sie nach Verlassen und Neuladen im Album stehen
- [ ] 4.3 Papierränder mit Farbe und Muster sowie Richtungspfeil umsetzen; geprüft durch Screenshots auch in Graustufen
- [ ] 4.4 Drei Gesten mit Bild und Klang umsetzen; geprüft durch einen Test der Begrenzung auf eine Geste pro Sekunde
- [ ] 4.5 Schlafende Figur bei Pause und App-Wechsel umsetzen; geprüft durch einen Playwright-Test, dass die andere Person weiterspielt
- [ ] 4.6 Einstieg am Rücksetzpunkt und gemeinsamen oder einzelnen Abschluss umsetzen; geprüft durch Tests für beide Fälle

## 5. Abnahme und Veröffentlichung

- [ ] 5.1 Datenschutzbeschreibung um Spielräume ergänzen; geprüft durch Abgleich mit den gespeicherten Feldern
- [ ] 5.2 Messlauf zu zweit auf dem iPad Pro 1 durchführen; geprüft durch eingehaltene Grenzwerte in `docs/messungen.md`
- [ ] 5.3 Eine Stunde gemeinsam spielen und den Verbrauch bei Cloudflare mit der Abschätzung vergleichen; geprüft durch Werte in `docs/messungen.md`
- [ ] 5.4 Aus zwei verschiedenen Netzen spielen, darunter Mobilfunk, und alle Szenarien durchgehen; geprüft durch eine ausgefüllte Liste in `docs/abnahme.md`
- [ ] 5.5 „Zusammen spielen“ veröffentlichen; geprüft durch einen gemeinsamen Durchlauf auf der endgültigen Adresse

## Workflow follow-up

- `huepfspiel-erstes-level` vor dieser Änderung archivieren.
- Nach bestandener Abnahme diese Änderung archivieren.
