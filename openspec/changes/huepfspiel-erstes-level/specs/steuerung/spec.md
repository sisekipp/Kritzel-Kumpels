# Spec Delta

## Purpose

Beschreibt, wie Kinder das Spiel auf Tablet, Handy und Computer bedienen, einschließlich Pause und Ton.

## ADDED Requirements

### Requirement: Touch-Bedienung
Auf Touch-Geräten SHALL das Spiel Bildschirmtasten für links, rechts, Springen, Fähigkeit und Figurenwechsel anbieten. Jede Taste MUST auf einem iPad mindestens 60 × 60 CSS-Pixel groß sein.

#### Scenario: Laufen und springen gleichzeitig
- **WHEN** ein Finger „rechts“ hält und ein zweiter „Springen“ tippt
- **THEN** springt die Figur nach rechts, ohne stehen zu bleiben

#### Scenario: Keine Browser-Gesten
- **WHEN** beim Spielen schnell getippt, gewischt oder lange gedrückt wird
- **THEN** zoomt, scrollt oder markiert der Browser nichts

### Requirement: Tastatur-Bedienung
Mit Tastatur SHALL das Spiel vollständig bedienbar sein: Pfeiltasten oder A/D zum Laufen, Leertaste zum Springen, E für die Fähigkeit, Q für den Figurenwechsel, Escape für Pause.

#### Scenario: Spielen am Computer
- **WHEN** eine Spieltaste gedrückt wird
- **THEN** reagiert die Figur und die Bildschirmtasten werden ausgeblendet

### Requirement: Verzeihende Sprünge
Ein Sprung SHALL noch bis 100 ms nach Verlassen einer Kante möglich sein. Ein bis zu 100 ms vor der Landung gedrückter Sprung MUST bei der Landung ausgeführt werden.

#### Scenario: Knapp zu spät gesprungen
- **WHEN** 80 ms nach Verlassen einer Kante gesprungen wird
- **THEN** springt die Figur wie vom Boden

### Requirement: Pause
Das Spiel SHALL eine Pause anbieten und automatisch pausieren, wenn es in den Hintergrund gerät.

#### Scenario: App gewechselt
- **WHEN** während des Spiels zu einer anderen App gewechselt und zurückgekehrt wird
- **THEN** ist das Spiel unverändert pausiert und lässt sich fortsetzen

### Requirement: Ton
Musik und Geräusche SHALL getrennt abschaltbar sein. Die Auswahl MUST beim nächsten Start auf demselben Gerät erhalten sein. Alle Hinweise im Spiel MUST auch ohne Ton verständlich sein.

#### Scenario: Musik aus
- **WHEN** die Musik abgeschaltet und das Spiel neu geöffnet wird
- **THEN** bleibt die Musik aus und Geräusche sind weiter zu hören
