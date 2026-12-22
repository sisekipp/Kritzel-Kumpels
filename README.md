# Kritzel-Kumpels

Ein Hüpfspiel im Browser mit selbst gezeichneten Figuren. Was gebaut wird und warum, steht in [`openspec/changes`](openspec/changes).

Derzeit gibt es einen Technik-Prototyp mit Platzhalterfiguren. Er soll zeigen, dass die Grafik auf einem iPad Pro der 1. Generation mit 60 Bildern pro Sekunde läuft.

## Loslegen

Benötigt werden Node.js 22 (ab 22.20) oder 24 und [pnpm](https://pnpm.io/).

```bash
pnpm install
```

```bash
pnpm dev
```

## Befehle

| Befehl                | Zweck                                                    |
| --------------------- | -------------------------------------------------------- |
| `pnpm dev`            | Spiel und Worker lokal starten                           |
| `pnpm build`          | Auslieferung bauen                                       |
| `pnpm preview`        | gebaute Fassung lokal ansehen                            |
| `pnpm check`          | Formatierung, Linter, Typen und ungenutzter Code         |
| `pnpm format`         | behebbare Verstöße beheben                               |
| `pnpm test`           | Unit-, Property- und Worker-Tests                        |
| `pnpm test:abdeckung` | dasselbe mit Mindestwerten für die Testabdeckung         |
| `pnpm test:mutation`  | Mutationstests; Bericht in `reports/mutation/index.html` |
| `pnpm test:e2e`       | Browser-Tests, vorher `pnpm build` ausführen             |

Für die Browser-Tests wird einmalig ein Browser benötigt:

```bash
pnpm exec playwright install chromium
```

## Veröffentlichen

Einmalig bei Cloudflare anmelden:

```bash
pnpm exec cf auth login
```

Danach bauen und veröffentlichen. Das `run` ist nötig, weil `pnpm deploy` ein eigener pnpm-Befehl ist:

```bash
pnpm build && pnpm run deploy
```

## Messlauf

An die Adresse des Spiels lassen sich Angaben anhängen:

| Angabe             | Bedeutung                                                    |
| ------------------ | ------------------------------------------------------------ |
| `?messung=1`       | misst 60 Sekunden lang und zeigt danach das Ergebnis         |
| `&dauer=1200`      | andere Dauer in Sekunden, höchstens 1800                     |
| `&stufe=3`         | Qualitätsstufe 1 (beste) bis 4                               |
| `&raum=wohnzimmer` | verbindet zwei Geräte; 4 bis 32 Kleinbuchstaben oder Ziffern |

Ein Tipp auf den Bildschirm lässt die eigene Figur hüpfen.

## Aufbau

```
src/protokoll/     Nachrichten und Prüfungen, von Spiel und Worker genutzt
src/worker/        HTTP-Schnittstelle und Durable Objects
src/spiel/kern/    reine Spielregeln, ohne Phaser, Browser oder Netz
src/spiel/netz/    Verbindung
src/spiel/ansicht/ Phaser-Szenen, Bilder, Messanzeige
tests/             gleiche Aufteilung, dazu tests/e2e für den Browser
werkzeug/          Regeln für Linter und Formatierer
```

Abhängigkeiten zeigen nur nach unten. Dateien haben höchstens 200, Funktionen höchstens 40 Zeilen. Der Linter erzwingt beides.
