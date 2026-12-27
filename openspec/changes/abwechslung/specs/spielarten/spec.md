# Spec Delta

## Purpose

Beschreibt, wodurch sich Level verschieden spielen.

## ADDED Requirements

### Requirement: Wunderstrecken
Auf einer Wunderstrecke SHALL die Figur je nach Art von selbst laufen, mit jedem Tippen höher fliegen, ständig hüpfen oder im Dunkeln laufen. Außerhalb MUST alles wie gewohnt gelten.

#### Scenario: Sausen ohne Taste
- **WHEN** ein Kind auf einer Sausestrecke nichts drückt
- **THEN** läuft die Figur nach rechts

#### Scenario: Zurück auf der Sausestrecke
- **WHEN** ein Kind dort nach links drückt
- **THEN** läuft die Figur nach links

### Requirement: Verlaufene Küken
Ein Gatter SHALL sich öffnen, sobald alle Küken seines Nests gefunden sind.

#### Scenario: Eines fehlt noch
- **WHEN** die Figur vor dem geschlossenen Gatter steht
- **THEN** zeigt das Nest die fehlenden Küken als Schatten, und jedes ist von dort aus erreichbar

### Requirement: Wettlauf
Im Wettlauf SHALL ein Freund mitlaufen, der bei großem Vorsprung wartet und das Ziel nie vor der Spielfigur erreicht.

#### Scenario: Pause
- **WHEN** die Spielfigur stehen bleibt
- **THEN** wartet der Freund auf festem Boden und schaut zurück

### Requirement: Abwechslung
Benachbarte Level MUST NOT dieselbe neue Spielart haben.

#### Scenario: Reihenfolge
- **WHEN** man zwei aufeinanderfolgende Level spielt
- **THEN** kommt keine der neuen Spielarten in beiden vor
