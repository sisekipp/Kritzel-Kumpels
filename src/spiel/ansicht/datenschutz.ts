/** Muss zu `src/protokoll/spielstand.ts`, der Ablage und dem Server passen. */
export const DATENSCHUTZ: readonly string[] = [
  'Gespeichert werden nur: welche Figuren gefunden sind, die Bestmarke der Buntstifte, ob das Level geschafft ist, eine Formatnummer und der Zeitpunkt der letzten Änderung. Das liegt auf diesem Gerät und, unter dem Spielcode, online bei Cloudflare.',
  'Der zufällige Spielcode liegt auf diesem Gerät und dient online als Adresse des Spielstands. Nur auf diesem Gerät liegen die Tonschalter und, falls beim Löschen die Verbindung fehlte, der noch offene Löschauftrag. Damit das Spiel ohne Netz startet, liegen dort auch seine Dateien.',
  'Das Spiel fragt nicht nach Namen oder E-Mail-Adressen, zeigt keine Werbung und nutzt keine Analyse-Dienste.',
  'Zum Schutz vor Missbrauch zählt der Server Anfragen je Internetadresse, höchstens eine Minute lang. Im Spielstand steht die Adresse nicht.',
  'Online-Spielstände werden nach 12 Monaten ohne Nutzung automatisch gelöscht, oder sofort mit „Spielstand löschen“. Danach bleibt online nur ein Vermerk, dass es diesen Spielstand nicht mehr gibt.',
];
