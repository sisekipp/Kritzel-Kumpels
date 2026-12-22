# Spec Delta

## Purpose

Beschreibt, was zwei Personen im selben Level teilen, wie sie einander sehen und sich verständigen und wie jede unabhängig von der anderen weiterspielen kann.

## ADDED Requirements

### Requirement: Einander sehen
Beide Personen SHALL die Figur der anderen mit Position, Bewegung und Fähigkeit im Level sehen. Bei einer Netzlaufzeit bis 100 ms MUST die Darstellung höchstens 300 ms hinterherhinken.

#### Scenario: Mitspieler springt
- **WHEN** die andere Person springt
- **THEN** ist der Sprung auf dem eigenen Gerät als flüssige Bewegung zu sehen

### Requirement: Eigene Figur ohne Verzögerung
Die eigene Figur SHALL auf Eingaben unabhängig von der Verbindung genauso schnell reagieren wie im Spiel allein.

#### Scenario: Schlechtes Netz
- **WHEN** die Netzlaufzeit 500 ms beträgt
- **THEN** springt die eigene Figur sofort beim Drücken der Taste

### Requirement: Allein spielbar
Jede Figur, jeder Buntstift und das Ziel SHALL auch allein erreichbar sein. Das Level MUST NOT Stellen enthalten, die zwei Personen erfordern.

#### Scenario: Mitspieler fällt aus
- **WHEN** die andere Person mitten im Level den Raum verlässt
- **THEN** lässt sich das Level allein vollständig abschließen

### Requirement: Gemeinsame Funde
Findet eine Person eine Figur, SHALL sie in den Alben beider Personen stehen und auf beiden Geräten gefeiert werden.

#### Scenario: Gast findet eine Figur
- **WHEN** der Gast den Superhund findet
- **THEN** sehen beide die Feier
- **AND** der Superhund bleibt nach dem Verlassen des Raums in beiden Alben

#### Scenario: Fast gleichzeitiger Fund
- **WHEN** beide dieselbe Figur fast gleichzeitig berühren
- **THEN** wird sie auf jedem Gerät genau einmal gefeiert

### Requirement: Gemeinsame Buntstifte
Buntstifte SHALL in einen gemeinsamen Zähler gehen. Jeder Buntstift MUST genau einmal zählen, und der gemeinsame Stand gilt für die Bestmarke beider.

#### Scenario: Derselbe Buntstift
- **WHEN** beide denselben Buntstift fast gleichzeitig berühren
- **THEN** steigt der Zähler auf beiden Geräten insgesamt um eins

### Requirement: Sich helfen
Veränderungen am Level durch Fähigkeiten SHALL für beide gelten. Jede Person MUST jede im Raum gefundene Fähigkeitsfigur nutzen können.

#### Scenario: Weg freiräumen
- **WHEN** eine Person als Müllmann einen Haufen wegräumt
- **THEN** ist der Weg auch auf dem anderen Gerät frei

### Requirement: Unterscheidbare Figuren
Beide Personen SHALL dieselbe Figur spielen dürfen. Die Figuren MUST an unterschiedlich farbigen und unterschiedlich gemusterten Papierrändern erkennbar sein.

#### Scenario: Zweimal Superhund
- **WHEN** beide den Superhund spielen
- **THEN** ist die eigene Figur am Rand auch ohne Farbsehen erkennbar

### Requirement: Kein gegenseitiges Behindern
Die Figuren SHALL sich durchdringen und MUST NOT einander schieben, blockieren oder verletzen.

#### Scenario: Enge Stelle
- **WHEN** beide gleichzeitig durch einen schmalen Gang laufen
- **THEN** kommen beide ungehindert hindurch

### Requirement: Einander wiederfinden
Jede Person SHALL ihren eigenen Bildausschnitt haben. Ist die andere nicht zu sehen, MUST ein Pfeil mit ihrem Figurenbild am Bildrand die Richtung zeigen.

#### Scenario: Weit voraus
- **WHEN** eine Person den Bildausschnitt der anderen verlässt
- **THEN** erscheint am Rand der Pfeil in ihre Richtung und beide laufen ungehindert weiter

### Requirement: Einstieg ins laufende Level
Wer beitritt, SHALL am letzten Rücksetzpunkt der Person beginnen, die den Raum geöffnet hat, und deren Levelzustand übernehmen. Der Fortschritt im eigenen Album MUST erhalten bleiben.

#### Scenario: Beitritt mitten im Level
- **WHEN** ein Gast nach dem zweiten Rücksetzpunkt beitritt
- **THEN** erscheint seine Figur dort und bereits eingesammelte Buntstifte fehlen auch bei ihm

### Requirement: Gesten
Das Spiel SHALL die Gesten Winken, Herz und „Komm her!“ als Bildtasten anbieten. Es MUST NOT Texteingabe, Bilder oder Sprache übertragen.

#### Scenario: Herz senden
- **WHEN** eine Person das Herz antippt
- **THEN** erscheint es über ihrer Figur auf beiden Geräten
- **AND** es ist auch ohne Ton erkennbar

#### Scenario: Dauertippen
- **WHEN** eine Geste sehr schnell wiederholt wird
- **THEN** erscheint höchstens eine Geste pro Sekunde

### Requirement: Pause trennt nicht
Pausiert eine Person oder wechselt sie die App, SHALL ihre Figur mit „Zzz“ schlafen und die andere Person weiterspielen können.

#### Scenario: Kurze Pause
- **WHEN** eine Person pausiert
- **THEN** schläft ihre Figur auf dem anderen Gerät und kann nicht zu Schaden kommen

### Requirement: Verbindungsabbruch
Bei einem Abbruch SHALL jede Person ohne Unterbrechung allein weiterspielen. Nach dem Wiederkommen MUST der gemeinsame Zustand alle Funde beider Seiten enthalten.

#### Scenario: Getrennt gefunden
- **WHEN** während des Abbruchs jede Person eine andere Figur findet und die Verbindung wiederkommt
- **THEN** stehen beide Figuren in beiden Alben

### Requirement: Gemeinsames Ziel
Wer das Ziel zuerst erreicht, SHALL auf die andere Person warten oder das Level für sich abschließen können. Kommen beide an, MUST der Abschluss gemeinsam gefeiert werden.

#### Scenario: Nicht warten
- **WHEN** eine Person das Level für sich abschließt
- **THEN** kann die andere ungestört bis zum Ziel weiterspielen

### Requirement: Bildrate zu zweit
Beim Spiel zu zweit SHALL das iPad Pro der 1. Generation in Level 1 dieselben Grenzwerte für die Bildrate einhalten wie im Spiel allein.

#### Scenario: Messlauf zu zweit
- **WHEN** Level 1 auf dem Referenzgerät gemeinsam mit einem zweiten Gerät vollständig gespielt wird
- **THEN** beträgt die mittlere Bildrate mindestens 59,5
- **AND** höchstens 1 % der Bildabstände liegen über 20 ms
