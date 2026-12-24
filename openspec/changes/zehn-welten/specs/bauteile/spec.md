# Spec Delta

## Purpose

Beschreibt die Bauteile zum Festhalten, Mitfahren und Hochpusten.

## ADDED Requirements

### Requirement: Festhalten
Lianen und schwebende Griffe SHALL die Figur festhalten, sobald sie in der Luft hingreift. Ein Sprung MUST sie loslassen.

#### Scenario: Liane
- **WHEN** die Figur im Schwung nach vorn von der Liane springt
- **THEN** fliegt sie weiter als mit einem Sprung vom Boden

### Requirement: Mitfahren
Riesenrad und Reitdino SHALL die Figur mitnehmen, ohne dass sie läuft.

#### Scenario: Dino
- **WHEN** die Figur auf dem Rücken des Dinos landet
- **THEN** läuft er los, und kurz nachdem sie fort ist, steht er wieder am Anfang

### Requirement: Geysire
Ein Geysir SHALL im festen Takt pusten und pausieren. Kurz vorher MUST er sich ankündigen.

#### Scenario: Pause
- **WHEN** die Figur in der Pause auf dem Geysir steht
- **THEN** hebt sie erst mit dem nächsten Pusten ab

### Requirement: Spielzeug
Bälle, Dosen und Bauklötze SHALL umfallen und wegrollen, wenn die Figur dagegen läuft. Sie MUST die Figur nie aufhalten.

#### Scenario: Dosenturm
- **WHEN** die Figur durch einen Dosenturm läuft
- **THEN** fällt er um, und die Figur wird nicht langsamer
