# Spec Delta

## Purpose

Beschreibt, wie sich das Spiel als App einrichten lässt, wie es den ganzen Bildschirm nutzt und wie neue Fassungen auf das Gerät kommen.

## ADDED Requirements

### Requirement: Einrichten als App
Das Spiel SHALL sich als App mit eigenem Namen und Symbol einrichten lassen und dann ohne Browserleisten starten. Der Elternbereich MUST den Weg dorthin erklären, solange das Spiel im Browser läuft.

#### Scenario: Vom Browser angebotene Einrichtung
- **WHEN** der Browser das Einrichten anbietet und im Elternbereich „Als App installieren“ gedrückt wird
- **THEN** erscheint die Rückfrage des Browsers

#### Scenario: Einrichten auf iPad und iPhone
- **WHEN** der Elternbereich dort in Safari geöffnet wird
- **THEN** steht dort der Weg über „Teilen“ und „Zum Home-Bildschirm“ und der Hinweis auf den Spielcode

#### Scenario: Start als App
- **WHEN** das Spiel über sein Symbol geöffnet wird
- **THEN** füllt es den Bildschirm ohne Adressleiste, und die Anleitung zum Einrichten fehlt

### Requirement: Vollbild im Browser
Bietet der Browser Vollbild an, SHALL es sich in der Pause ein- und ausschalten lassen. Auf Touch-Geräten außer iPad und iPhone MUST es nach der ersten Berührung von selbst beginnen, außer es wurde abgeschaltet.

#### Scenario: Erste Berührung
- **WHEN** auf einem Android-Gerät zum ersten Mal ins Spiel getippt wird
- **THEN** füllt das Spiel den ganzen Bildschirm

#### Scenario: Vollbild auf Knopfdruck
- **WHEN** in der Pause „Vollbild“ gedrückt wird
- **THEN** geht das Spiel im Vollbild weiter

#### Scenario: Vollbild endet von außen
- **WHEN** das Vollbild während des Spiels durch Escape oder eine Wischgeste endet
- **THEN** ist das Spiel pausiert

#### Scenario: Kein Vollbild möglich
- **WHEN** der Browser kein Vollbild anbietet
- **THEN** fehlt der Knopf, und das Spiel läuft wie bisher

### Requirement: Neue Fassungen
Ein geöffnetes Spiel SHALL neue Fassungen selbst bemerken und im Hintergrund laden. Es MUST NOT während eines Levels von selbst neu laden.

#### Scenario: Öffnen nach einer Veröffentlichung
- **WHEN** das Spiel mit Netzverbindung geöffnet wird
- **THEN** startet die neueste Fassung

#### Scenario: Neue Fassung während des Spiels
- **WHEN** während eines Levels eine neue Fassung bereitsteht
- **THEN** läuft das Level ungestört weiter, und „Nochmal spielen“ startet die neue Fassung

#### Scenario: Sofort übernehmen
- **WHEN** eine neue Fassung bereitsteht und in der Pause „Neue Version laden“ gedrückt wird
- **THEN** startet die neue Fassung mit unverändertem Album

### Requirement: Start ohne Netz
Nach einem vollständigen Besuch SHALL das Spiel ohne Netzverbindung starten. Antworten der Spielstand-Schnittstelle MUST NOT zwischengespeichert werden.

#### Scenario: Ohne Verbindung öffnen
- **WHEN** das Spiel nach einem ersten Besuch ohne Netz geöffnet wird
- **THEN** lässt sich Level 1 spielen
