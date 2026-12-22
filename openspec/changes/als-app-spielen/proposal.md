# Proposal

## Why

Im Browser nehmen Adressleiste und Tabs dem Spiel Platz weg. Außerdem merkt eine geöffnete Seite bisher nicht, dass es eine neue Fassung gibt: Sie spielt mit der alten weiter, bis jemand neu lädt.

## What Changes

- Das Spiel lässt sich als App auf den Home-Bildschirm legen (PWA) und läuft dort ohne Browserleisten.
- Vollbild im Browser: auf Android von selbst nach der ersten Berührung, sonst über einen Knopf in der Pause.
- Neue Fassungen werden im Hintergrund geladen und nach dem Level von selbst übernommen, nie mitten im Spiel.
- Nach dem ersten Besuch startet das Spiel auch ohne Netz.
- Anleitung zum Einrichten als App im Elternbereich.

Nicht Teil dieser Änderung: Benachrichtigungen, App-Stores und eine Übertragung des Spielstands ohne Spielcode.

## Capabilities

### New Capabilities

- `app`: Einrichten als App, Vollbild, neue Fassungen und Start ohne Netz.

### Modified Capabilities

Keine. `huepfspiel-erstes-level` schließt den Start ohne Netz nur für sich selbst aus.

## Impact

- **Code:** neuer Service Worker in `src/spiel/dienst`, Manifest und Symbole in `public`, ein Bauschritt, neue Knöpfe in Pause und Elternbereich.
- **Datenschutz:** Auf dem Gerät liegen zusätzlich die Spieldateien. Spielstände laufen nie durch diesen Zwischenspeicher.
- **Abnahme:** Verhalten auf iPad und iPhone lässt sich nur auf echten Geräten abnehmen.
