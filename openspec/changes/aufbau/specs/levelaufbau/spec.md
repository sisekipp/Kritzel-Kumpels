# Spec Delta

## Purpose

Beschreibt, wodurch sich Level im Aufbau unterscheiden.

## ADDED Requirements

### Requirement: Eigenes Gelände
Der Boden der Level 2 bis 40 SHALL auf mindestens drei Höhen liegen. Zwei Level MUST NOT dasselbe Gelände haben.

#### Scenario: Stufe im Weg
- **WHEN** die Figur vor einer Stufe im Gelände steht
- **THEN** kommt sie mit einem Sprung hinauf

### Requirement: Eigene Plattformen
Jede Welt SHALL ihre Bretter in einem eigenen Aussehen zeigen.

#### Scenario: Weltwechsel
- **WHEN** ein Kind vom Strand ins Musikland wechselt
- **THEN** sehen die Bretter anders aus

### Requirement: Wechselnder Zauberweg
Benachbarte Level MUST NOT dieselbe Anordnung der Zauberbretter haben.

#### Scenario: Reihenfolge
- **WHEN** man zwei aufeinanderfolgende Level spielt
- **THEN** führt der Zauber auf verschiedenen Wegen zum Goldstern
