# Proposal

## Why

Das Kind, das die Figuren gezeichnet hat, soll seine Welt nicht nur allein, sondern auch zusammen mit Familie und Freunden erkunden können: zu Hause auf dem Sofa ebenso wie aus der Ferne. Gemeinsames Spielen auf zwei Geräten ist ein Kernwunsch.

## What Changes

- Zwei Personen spielen auf zwei Geräten gleichzeitig im selben Level und helfen sich gegenseitig.
- Beitritt vor Ort durch Antippen von vier Figurenbildern, ganz ohne Lesen.
- Beitritt aus der Ferne über einen Einladungslink, den ein Erwachsener verschickt.
- Wer den Raum geöffnet hat, lässt den Gast per Fingertipp herein. Fremde Mitspieler werden nie vermittelt.
- Gefundene Figuren und Buntstifte zählen für beide.
- Verständigung über feste Gesten: Winken, Herz, „Komm her!“. Kein Chat, keine Namen, keine Sprachübertragung.
- Verbindungsabbruch, Pause oder Verlassen halten die andere Person nicht auf.

Alles im Level bleibt auch allein erreichbar. Nicht Teil dieser Änderung: mehr als zwei Personen, Wettrennen, Stellen, die nur zu zweit lösbar sind, zwei Personen an einem Gerät, eine Liste offener Räume.

Diese Änderung baut auf `huepfspiel-erstes-level` auf und wird danach umgesetzt.

## Capabilities

### New Capabilities

- `spielraum`: Öffnen, Beitreten, Hereinlassen, Wiederkommen, Ablauf und Schutz eines gemeinsamen Raums für zwei.
- `zusammenspiel`: Was beide im Level teilen, wie sie einander sehen, sich verständigen und unabhängig bleiben.

### Modified Capabilities

Keine. Die Fähigkeiten aus `huepfspiel-erstes-level` gelten unverändert weiter.

## Impact

- **Code:** neuer Verbindungsteil im Spiel, neue Schnittstelle im Worker, zusätzliches Durable Object für Spielräume, neue Bildschirme für Einladen und Beitreten.
- **Betrieb:** dauerhafte WebSocket-Verbindungen während des gemeinsamen Spiels; nach der Abschätzung in design.md im kostenlosen Cloudflare-Tarif möglich.
- **Datenschutz:** Räume enthalten nur Spielzustand und laufen ab. Es kommen keine persönlichen Daten hinzu.
- **Abnahme:** benötigt das iPad Pro der 1. Generation und ein zweites Gerät, einmal im selben WLAN und einmal aus einem anderen Netz.
