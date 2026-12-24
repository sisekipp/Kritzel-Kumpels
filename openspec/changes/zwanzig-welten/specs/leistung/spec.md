# Spec Delta

## Purpose

Beschreibt, wie das Spiel trotz vieler Welten schnell lädt.

## ADDED Requirements

### Requirement: Bilder nach Bedarf
Die Karte SHALL nur Bilder malen, die zu sehen oder bald zu sehen sind. Sichtbares MUST ohne Lücke erscheinen.

#### Scenario: Karte öffnen
- **WHEN** die Karte aufgeht
- **THEN** ist der sichtbare Ausschnitt vollständig, und ferne Teile fehlen noch im Speicher

### Requirement: Grenzen je Level
Jedes Level SHALL mit höchstens 40 Zeichenaufrufen und 160 MB Texturen auskommen.

#### Scenario: Aufwendige Stelle
- **WHEN** eine der geprüften Stellen in einem Level gezeigt wird
- **THEN** sind beide Grenzen eingehalten
