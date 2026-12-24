# Proposal

## Why

Bisher führt die Geschichte direkt in Level 1, und danach beginnt es nur von vorne. Für weitere Level fehlt ein Ort, an dem man sieht, was es gibt, was geschafft ist und wohin es weitergeht.

## What Changes

- Eine Weltkarte im Bastelstil: eine Insel mit einem Weg vom Kärtchen über die Levelstationen.
- Die Startfigur läuft mit Tasten oder durch Antippen von Station zu Station und betritt sie.
- Ein geschafftes Level öffnet den Weg zur nächsten Station.
- Ein Schild zeigt zu jedem Level gefundene Figuren und die Bestmarke der Buntstifte.
- Das Kärtchen ist das Zuhause: Gefundene Figuren kleben darauf, und es öffnet das Album.
- Nach der Geschichte, beim Öffnen des Spiels, nach dem Ziel und aus der Pause geht es zur Karte.

Die Level 2 bis 6 kamen mit [`sechs-welten`](../sechs-welten/proposal.md) dazu; bis dahin waren ihre Stationen Baustellen.

## Capabilities

### New Capabilities

- `levelkarte`: Aufbau der Weltkarte, Bewegung darauf, Freischalten und Betreten von Leveln.

### Modified Capabilities

Keine. In `huepfspiel-erstes-level` führen Geschichte und Levelabschluss jetzt zur Karte; die Szenarien dort sind angepasst.

## Impact

- **Code:** Regeln in `src/spiel/kern` (`weltkarte`, `kartenweg`, `kartengang`), neue Szene und Bilder in `src/spiel/ansicht`.
- **Spielstand:** Format in dieser Änderung gleich geblieben; den Stand je Level brachte `sechs-welten`.
- **Leistung:** Texturen mit 2040 × 1536 Bildpunkten, erst zwei (rund 25 MB), mit sechs Leveln drei (rund 38 MB). Auf dem iPad noch nicht gemessen.
