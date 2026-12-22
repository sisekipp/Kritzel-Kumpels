# Spec Delta

## Purpose

Legt fest, wie die Bastelwelt aussieht und wie flüssig, scharf und schnell ladend sie auf dem Referenzgerät iPad Pro der 1. Generation sein muss.

## ADDED Requirements

### Requirement: Bastel-Look
Die Welt SHALL wie aus Pappe, Tonpapier, Watte und Buntstiftstrichen gebaut wirken. Sie MUST mindestens fünf unterschiedlich schnell scrollende Tiefenebenen, sichtbare Papierstruktur und weiche Schatten unter den Papierteilen zeigen.

#### Scenario: Laufen durch das Level
- **WHEN** die Figur durch das Level läuft
- **THEN** verschieben sich Vordergrund, Spielebene und Hintergründe unterschiedlich schnell

### Requirement: Lebendige Papierfiguren
Figuren SHALL sich beim Stehen, Laufen, Springen, Landen und beim Einsatz ihrer Fähigkeit sichtbar unterschiedlich bewegen, ohne dass die Zeichnung selbst verändert wird.

#### Scenario: Landung
- **WHEN** die Figur nach einem Sprung landet
- **THEN** federt der Papierausschnitt kurz und etwas Papierstaub fliegt auf

### Requirement: Eigenständige Gestaltung
Das Spiel MUST NOT Figuren, Grafiken, Musik, Klänge oder Namen von Nintendo enthalten. Alle übrigen Inhalte MUST selbst erstellt oder mit dokumentierter, passender Lizenz genutzt sein.

#### Scenario: Prüfung der Herkunft
- **WHEN** eine ausgelieferte Bild-, Ton- oder Schriftdatei geprüft wird
- **THEN** sind Herkunft und Lizenz im Projekt dokumentiert

### Requirement: 60 Bilder pro Sekunde auf dem Referenzgerät
Auf einem iPad Pro der 1. Generation mit der letzten dafür verfügbaren iPadOS-Version SHALL Level 1 in Safari im Querformat mit 60 Bildern pro Sekunde laufen. Höchstens 1 % der Bilder eines kompletten Durchlaufs MUST länger als 20 ms auf sich warten lassen.

#### Scenario: Messlauf durch Level 1
- **WHEN** Level 1 nach dem Laden mit eingeblendeter Messanzeige vollständig gespielt wird
- **THEN** beträgt die mittlere Bildrate mindestens 59,5
- **AND** höchstens 1 % der Bildabstände liegen über 20 ms

#### Scenario: Dauerbetrieb
- **WHEN** das Spiel 20 Minuten ohne Unterbrechung gespielt wird
- **THEN** hält ein weiterer Messlauf dieselben Grenzwerte ein
- **AND** Safari lädt die Seite nicht wegen Speichermangels neu

### Requirement: Schnellere Bildschirme
Auf Bildschirmen mit mehr als 60 Hz SHALL die Spielgeschwindigkeit dieselbe sein wie bei 60 Hz.

#### Scenario: 120-Hz-Gerät
- **WHEN** derselbe Sprung bei 60 Hz und bei 120 Hz ausgeführt wird
- **THEN** sind Sprunghöhe und Sprungdauer gleich

### Requirement: Anpassung der Bildqualität
Reicht die Leistung nicht für 60 Bilder pro Sekunde, SHALL das Spiel zuerst Schmuckeffekte und dann die Auflösung verringern. Spielablauf und Figuren MUST NOT wegfallen.

#### Scenario: Langsames Gerät
- **WHEN** die Bildrate drei Sekunden lang unter 57 liegt
- **THEN** schaltet das Spiel ohne Neuladen eine Qualitätsstufe herunter

### Requirement: Ladezeit
Level 1 SHALL bei leerem Zwischenspeicher auf dem Referenzgerät und einer Leitung mit 20 Mbit/s nach höchstens 8 Sekunden spielbar sein. Bis dahin MUST ein Ladefortschritt sichtbar sein.

#### Scenario: Erster Besuch
- **WHEN** die Seite erstmals geöffnet wird
- **THEN** erscheint in höchstens 2 Sekunden ein Ladebild mit Fortschritt
- **AND** nach höchstens 8 Sekunden kann gespielt werden

### Requirement: Bildschirmformate
Das Spiel SHALL im Querformat auf 4:3-, 16:10-, 16:9- und längeren Bildschirmen spielbar sein. Bedienelemente MUST NOT von Aussparungen oder Systemleisten verdeckt werden.

#### Scenario: Hochformat
- **WHEN** ein Gerät ins Hochformat gedreht wird
- **THEN** pausiert das Spiel und ein Bild bittet um das Zurückdrehen
