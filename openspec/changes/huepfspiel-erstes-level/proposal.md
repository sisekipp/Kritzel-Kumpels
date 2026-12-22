# Proposal

## Why

Ein Kind hat eine ganze Bande eigener Figuren gezeichnet und ausgeschnitten. Daraus soll ein Hüpfspiel im Browser werden, in dem genau diese Figuren leben. Es soll schön aussehen und trotzdem auf einem iPad Pro der 1. Generation flüssig laufen.

## What Changes

- Neues 2D-Hüpfspiel „Kritzel-Kumpels“ für den Browser mit einem vollständig spielbaren ersten Level.
- Eigene Bastelwelt aus Pappe, Watte und Buntstiftstrichen. Die Welten von „Yoshi's Woolly World“ und „Yoshi's Crafted World“ sind nur Anregung; Figuren, Grafik, Musik und Namen daraus werden nicht übernommen.
- Geschichte: Ein Windstoß hat die Figuren aus ihrem Kärtchen gepustet. Wer spielt, sammelt sie wieder ein.
- 40 echte Figuren als Sammelalbum: 4 Originalzeichnungen und 36 Figuren aus den drei Bögen. Acht davon sind in Level 1 versteckt.
- Drei Figuren mit Fähigkeiten: Superhund (fliegen), Pups-Mann (Doppelsprung mit Pupsantrieb), Müllmann (Hindernisse wegräumen).
- Bedienung per Touch und Tastatur, für Kinder ohne Lesekenntnisse verständlich, ohne „Game Over“.
- Spielstand auf dem Gerät und zusätzlich online über einen Spielcode, ohne Konto und ohne persönliche Daten.
- Betrieb auf Cloudflare: Auslieferung über Workers, Spielstände in Durable Objects.
- Vorbereitung auf das Spiel zu zweit: Die Spiellogik trennt eigene Figur, zweite Figur und gemeinsamen Levelzustand, und der Technik-Prototyp prüft zwei Figuren über das Netz. Für Spielende sichtbar wird das erst mit der Folgeänderung `gemeinsam-spielen`.

Nicht Teil dieser Änderung: weitere Level, das Spiel zu zweit (eigene Änderung `gemeinsam-spielen`), Bestenlisten, die Rückseite von Leveln, ein Level-Editor und Offline-Start ohne Netz.

## Capabilities

### New Capabilities

- `figuren`: Figurenbestand, Treue zu den Originalzeichnungen, Fähigkeiten, Finden und Sammelalbum.
- `spielwelt`: Aufbau und Ablauf eines Levels, Buntstifte, Rücksetzpunkte, Ziel und Geschichte.
- `steuerung`: Bedienung per Touch und Tastatur, Pause und Ton.
- `darstellung`: Bastel-Look, Bildrate auf dem Referenzgerät, Ladezeit und Anpassung an Bildschirme.
- `spielstand`: Speichern auf dem Gerät und online, Spielcode, Datenschutz und Löschung.

### Modified Capabilities

Keine.

## Impact

- **Code:** Das Repository enthält bisher nur OpenSpec. Spiel, Worker, Tests und Asset-Aufbereitung entstehen neu.
- **Abhängigkeiten:** eine 2D-Spiel-Engine, Build- und Testwerkzeuge, Cloudflare-Werkzeuge (siehe design.md).
- **Systeme:** Für das Deployment wird ein Cloudflare-Konto benötigt.
- **Datenschutz:** Das Repository ist öffentlich. Zeichnungen und Vorname eines Kindes werden erst nach ausdrücklicher Zustimmung eingecheckt oder veröffentlicht. Bis dahin arbeitet die Entwicklung mit Platzhaltern im Repository.
- **Abnahme:** Die Bildrate kann nur auf einem echten iPad Pro der 1. Generation abgenommen werden.
