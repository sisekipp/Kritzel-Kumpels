# Tasks

## 1. Grundlage

- [x] 1.1 Projekt mit pnpm, TypeScript, Vite+, `cf` CLI und Worker anlegen; geprüft, wenn `pnpm install --frozen-lockfile && pnpm build` fehlerfrei läuft und `pnpm dev` eine Seite ausliefert
- [x] 1.2 Typprüfung, Linting und Formatierung mit den Schicht- und Größenregeln aus design.md einrichten; geprüft, indem je ein absichtlicher Verstoß gegen Schichten, Dateigröße und Zyklen gemeldet wird
- [x] 1.3 Unit-, Property-, Worker-, End-to-End- und Mutationstests samt Mindestwerten einrichten und in GitHub Actions ausführen; geprüft durch einen grünen Lauf mit mindestens einem Test jeder Art
- [x] 1.4 `vorlagen/` in `.gitignore` aufnehmen und Platzhalterfiguren anlegen; geprüft mit `git check-ignore vorlagen/test.pdf`
- [x] 1.5 README mit Start, Test und Build schreiben; geprüft, indem jeder Befehl daraus ausgeführt wird

## 2. Technik-Prototyp auf dem iPad

- [x] 2.1 Testszene mit fünf Tiefenebenen, 40 Papierfiguren und 150 Partikeln in Phaser 4 bauen; geprüft durch Playwright ohne Konsolenfehler
- [x] 2.2 Messanzeige `?messung=1` mit Zusammenfassung einbauen; geprüft durch Unit-Tests der Statistik mit bekannten Bildabständen
- [x] 2.3 Zweite Figur über WebSocket und eine einfache Weiterleitung in einem Durable Object bewegen; geprüft durch einen Playwright-Test mit zwei Browsern, in dem jede Seite die Figur der anderen sieht
- [x] 2.4 Vorschauversion auf Cloudflare bereitstellen; geprüft durch Aufruf der Adresse
- [ ] 2.5 Messlauf auf dem echten iPad Pro 1 allein durchführen; geprüft, wenn die Grenzwerte aus `darstellung` eingehalten und Bildschirmfrequenz, iPadOS-Version und Ergebnis in `docs/messungen.md` notiert sind. Andernfalls Wechsel auf Phaser 3 und Wiederholung
- [ ] 2.6 Messlauf mit einem zweiten Gerät im heimischen WLAN durchführen; geprüft, wenn dieselben Grenzwerte gelten und die gemessene Verzögerung in `docs/messungen.md` steht. Danach die einfache Weiterleitung entfernen

## 3. Figuren

- [x] 3.1 Eingebettete Figuren aus den drei PDF-Bögen entnehmen und freistellen; geprüft anhand eines Kontaktbogens mit 36 Figuren ohne Schneidelinien und Beschriftung
- [x] 3.2 Vier Originalfotos freistellen und Weißpunkt angleichen; geprüft durch Sichtvergleich mit den Fotos
- [x] 3.3 Papierkante, Schatten und Atlanten erzeugen; geprüft durch einen Test auf höchstens 2048 × 2048 je Atlas
- [x] 3.4 Figurendaten für 40 Figuren anlegen; geprüft durch einen Test auf Anzahl, eindeutige Kennungen und vorhandene Bilder
- [x] 3.5 Zustimmung zur Veröffentlichung der Zeichnungen einholen und erst danach die aufbereiteten Figuren einchecken; geprüft durch dokumentierte Entscheidung in `docs/herkunft.md`

## 4. Spielfigur und Steuerung

- [x] 4.1 Laufen und Springen mit festem Zeitschritt und verzeihenden Sprüngen umsetzen; geprüft durch Unit-Tests für die 100-ms-Fenster und gleiche Sprunghöhe bei 60 und 120 Hz
- [x] 4.2 Papierpuppen-Bewegungen für Stehen, Laufen, Springen, Landen und Fähigkeit umsetzen; geprüft anhand von Screenshots je Zustand
- [x] 4.3 Touch-Tasten und Tastatur umsetzen; geprüft durch Playwright-Tests mit zwei gleichzeitigen Berührungen und jeder Taste
- [x] 4.4 Figur und Antrieb trennen, sodass eine Figur auch durch aufgezeichnete Zustände bewegt werden kann; geprüft durch einen Test mit zwei Figuren gleichzeitig im Level
- [x] 4.5 Pause, Hintergrundwechsel und Hochformat-Hinweis umsetzen; geprüft durch Playwright-Tests für alle drei Fälle

## 5. Fähigkeiten und Wechsel

- [x] 5.1 Superhund-Flug umsetzen; geprüft durch Tests für Verbrauch, Gleiten und Auffüllen
- [x] 5.2 Doppelsprung des Pups-Manns mit Wolke und Geräusch umsetzen; geprüft durch einen Test, dass kein dritter Sprung möglich ist
- [x] 5.3 Aufräumen des Müllmanns umsetzen; geprüft durch einen Test, dass andere Figuren nichts bewirken
- [x] 5.4 Figurenwechsel mit Platzprüfung umsetzen; geprüft durch Tests für freien und zu engen Platz

## 6. Welt und Level 1

- [x] 6.1 Bastelwelt-Grafiken (Pappe, Watte, Buntstiftbäume, Hintergründe) erstellen und Herkunft dokumentieren; geprüft durch Eintrag jeder Datei in `docs/herkunft.md`
- [x] 6.2 Laden von Tiled-Karten samt Kartenprüfung umsetzen; geprüft durch Tests mit gültiger und fehlerhafter Karte
- [x] 6.3 Level 1 mit 100 Buntstiften, acht Figuren und mindestens drei Rücksetzpunkten bauen; geprüft durch die Kartenprüfung
- [x] 6.4 Buntstifte, Figurenfund, Gefahren und Rücksetzen umsetzen, Levelzustand als wiederholbare Ereignisse; geprüft durch Unit-Tests, dass doppelte Ereignisse nichts ändern, und durch Playwright-Tests, dass Funde nach einem Sturz erhalten bleiben
- [x] 6.5 Erreichbarkeit prüfen: ein aufgezeichneter Durchlauf nur mit der Startfigur und einer mit allen Funden; geprüft, wenn beide in der CI das Ziel erreichen
- [x] 6.6 Windstoß-Szene und Levelabschluss mit Kärtchen umsetzen; geprüft durch Playwright-Tests für Ablauf und Überspringen
- [x] 6.7 Sammelalbum mit 40 Plätzen umsetzen; geprüft durch einen Test mit drei gefundenen Figuren
- [x] 6.8 Musik, Geräusche und getrennte Schalter ergänzen; geprüft durch einen Test, dass die Auswahl nach Neuladen bleibt

## 7. Leistung

- [x] 7.1 Automatische Qualitätsstufen umsetzen; geprüft durch Unit-Tests mit simulierten Bildabständen
- [x] 7.2 Budgets für Downloadgröße und Zeichenaufrufe in der CI prüfen; geprüft, indem eine absichtliche Überschreitung den Lauf fehlschlagen lässt
- [ ] 7.3 Zweiter Messlauf auf dem iPad mit fertigem Level 1; geprüft durch eingehaltene Grenzwerte in `docs/messungen.md`

## 8. Spielstand

- [x] 8.1 Lokales Speichern mit Formatversion umsetzen; geprüft durch Tests für Neuladen und beschädigte Daten
- [x] 8.2 Durable Object mit Laden, Zusammenführen, Löschmarke und Ablauf nach 12 Monaten umsetzen; geprüft durch Tests in der Workers-Laufzeit einschließlich Alarm und getrennter Codes
- [x] 8.3 Worker-Schnittstelle mit Prüfung, 8-KB-Grenze und Drosselung umsetzen; geprüft durch HTTP-Tests für 200, 400, 404, 410, 413 und 429
- [x] 8.4 Abgleich im Spiel mit Wiederholung bei fehlender Verbindung umsetzen; geprüft durch Playwright-Test mit zwei Browsern, die offline verschiedene Figuren finden
- [x] 8.5 Elternbereich mit Spielcode, Eingabe und Löschen umsetzen; geprüft durch Tests für kurzes Tippen, unbekannten Code und Löschen ohne Verbindung
- [x] 8.6 Kurze Datenschutzbeschreibung im Elternbereich ergänzen; geprüft durch Abgleich mit den tatsächlich gespeicherten Feldern

## 9. Abnahme und Veröffentlichung

- [ ] 9.1 Alle Szenarien der fünf Spezifikationen auf der Vorschauversion durchgehen; geprüft durch eine ausgefüllte Liste in `docs/abnahme.md`
- [ ] 9.2 Abnahme auf dem iPad Pro 1 mit Messlauf, 20 Minuten Dauerspiel und Ladezeit; geprüft durch Werte in `docs/messungen.md`
- [ ] 9.3 Produktiv veröffentlichen; geprüft durch einen vollständigen Durchlauf auf der endgültigen Adresse

## Workflow follow-up

- Nach bestandener Abnahme die Änderung archivieren.
