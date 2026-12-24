# Design

## Context

Spielregeln laufen im reinen Kern in festen Schritten. Nur so lässt sich jedes Level durch Suche und Nachspielen prüfen.

## Decisions

- **Matter.js nur zur Zierde.** Spielzeug sieht die Figur, aber die Figur sieht das Spielzeug nicht. So bleibt der Kern wiederholbar. Alternative war, die Figur selbst mit Matter.js zu bewegen; dann hinge ihr Weg von der Rechenreihenfolge der Physik ab.
- **Seile zeigen, was der Kern vorgibt.** Der Griff einer Liane folgt einer festen Pendelbahn. Das weiche Seil ist oben und am Griff festgehalten und schlenkert dazwischen.
- **Figuren aus Teilen.** Die Zeichnungen werden beim Aufbereiten an Gelenken zerlegt und im Spiel als Hampelmann zusammengesetzt. So bleibt jeder Strich des Originals erhalten.
- **Kulissenleben ohne Zustand.** Der Ort folgt allein aus Zeit und Kamera, daher ist nichts zu speichern oder abzugleichen.

## Risks / Trade-offs

- Spielzeug kann umfallen und liegen bleiben → Beim Neustart des Levels steht es wieder.
- Mehr Bilder je Level → Die Grenzen für Texturspeicher und Zeichenaufrufe prüft weiterhin ein Playwright-Test.
