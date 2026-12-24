# Spec Delta

## Purpose

Beschreibt, wie sich die gezeichneten Figuren bewegen.

## ADDED Requirements

### Requirement: Bewegliche Glieder
Jede Figur SHALL Kopf, Arme, Beine oder Füße passend zu dem bewegen, was sie gerade tut. Die Zeichnung MUST dabei als solche erkennbar bleiben.

#### Scenario: Laufen
- **WHEN** eine Figur läuft
- **THEN** wechseln sich ihre Beine im Schritttempo ab

#### Scenario: Warten
- **WHEN** eine Figur steht
- **THEN** atmet sie und bewegt ab und zu Kopf oder Arme
