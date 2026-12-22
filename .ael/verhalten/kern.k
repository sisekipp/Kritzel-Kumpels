# Reine Regeln: Zeit, Auflösung, geglättete Zustände und Auswertung der Messung.
import ael
import ael.impl
import ael.ref

ael.Invariant("gleiches_tempo") {
    category = "consistency"
    title = "Gleiches Tempo überall"
    statement = "Das Spiel rechnet in festen Schritten von 1/60 Sekunde und läuft bei jeder Bildrate gleich schnell."
    description = "Mehr als fünf fällige Schritte werden gekappt und verworfen, statt nach einem Hänger nachgeholt zu werden."
    scope = [ref.component("kern"), ref.component("ansicht")]
}

ael.Invariant("aufloesung_begrenzt") {
    category = "budget"
    title = "Auflösung bleibt begrenzt"
    statement = "Die Zeichenfläche behält das Fensterformat, ist nie feiner als der Bildschirm und nie größer als die Qualitätsstufe erlaubt."
    scope = [ref.component("kern"), ref.component("ansicht")]
}

ael.Config(ref.component("kern"), "stufe") {
    set_at = "boot"
    values = ["1", "2", "3", "4"]
    default = "1"
    title = "Qualitätsstufe"
    statement = "Die Angabe stufe in der Adresse wählt Schmuck und Auflösung: 1 zeigt alles, 4 zeichnet am gröbsten."
    description = "Schnipsel nehmen je Stufe ab: 150, 40, 20 und auf Stufe 4 keine. Bei anhaltend niedriger Bildrate schaltet das Spiel selbst herunter, nie herauf."
}

ael.State(ref.component("kern"), "empfangene_zustaende") {
    form = "stream"
    persistence = "memory"
    access = "shared_write"
    concurrency = "single_owner"
    title = "Empfangene Zustände"
    statement = "Der Puffer merkt sich die letzten 16 Zustände der fremden Figur samt Empfangszeit."
}

ael.Operation(ref.component("kern"), "zaehle_schritte") {
    title = "Fällige Schritte zählen"
    statement = "Wandelt einen beliebigen Bildabstand in die Anzahl fälliger fester Zeitschritte um."
    effects = {forbids = ["blocking", "io"]}
    preserves = [ref.invariant("gleiches_tempo")]
}

ael.Operation(ref.component("kern"), "berechne_leinwand") {
    title = "Zeichenfläche berechnen"
    statement = "Bestimmt aus Fenster, Pixeldichte und Qualitätsstufe die Auflösung der Zeichenfläche."
    effects = {forbids = ["blocking", "io"]}
    preserves = [ref.invariant("aufloesung_begrenzt")]
}

ael.Operation(ref.component("kern"), "mische_zustand") {
    title = "Fremde Figur glätten"
    statement = "Liefert den Zustand von vor 150 ms, gemischt aus den beiden benachbarten empfangenen Zuständen."
    description = "Kommt nichts mehr an, bleibt die Figur am letzten Ort stehen, bis ein Abschied oder das Verbindungsende den Puffer leert."
    reads = [ref.component("kern").state("empfangene_zustaende")]
    effects = {forbids = ["blocking", "io"]}
}

ael.Operation(ref.component("kern"), "lies_einstellungen") {
    title = "Einstellungen lesen"
    statement = "Liest Messung, Dauer, Stufe und Raum aus der Adresse und ersetzt Ungültiges durch Standardwerte."
    effects = {forbids = ["blocking", "io"]}
}

ael.Operation(ref.component("kern"), "erstelle_bericht") {
    title = "Messbericht erstellen"
    statement = "Berechnet Bildrate, Anteil langer Bilder und Rechenzeit und entscheidet, ob der Messlauf besteht."
    post = ["Ohne Messwerte gilt der Lauf als nicht bestanden."]
    effects = {forbids = ["blocking", "io"]}
    satisfies = [ref.requirement("fluessig_auf_ipad")]
}

# --------------------------------------------------------------- Bindungen

impl.Bind(ref.invariant("gleiches_tempo")) {
    verified_by = [
        impl.symbol("zeitschritt::verliert_bei_schwankenden_bildabst_nden_keine_zeit", file = "tests/kern/zeitschritt.test.ts", purpose = "Summiert Schritte bei beliebigen Bildabständen und vergleicht sie mit der vergangenen Zeit.")
        impl.symbol("zeitschritt::kappt_lange_h_nger_und_verwirft_den_rest", file = "tests/kern/zeitschritt.test.ts", purpose = "Ein Hänger von 10 Sekunden ergibt genau fünf Schritte und keinen Rest.")
    ]
    unverified = [impl.Gap {reason = "Der Vergleich fester Bildraten von 30 bis 144 Hz läuft, ist als parametrisierter Test aber nicht gebunden; auf einem echten 120-Hz-Gerät wurde nie gemessen."}]
}

impl.Bind(ref.invariant("aufloesung_begrenzt")) {
    verified_by = [
        impl.symbol("berechneleinwand::beh_lt_bei_jedem_fenster_das_format_und_die_obergrenze", file = "tests/kern/leinwand.test.ts", purpose = "Prüft für beliebige Fenster Seitenverhältnis und Obergrenze der Stufe 1.")
        impl.symbol("berechneleinwand::zeichnet_nie_feiner_als_der_bildschirm", file = "tests/kern/leinwand.test.ts", purpose = "Ein Fenster mit einfacher Pixeldichte behält genau seine Größe.")
    ]
    unverified = [impl.Gap {reason = "Für die Stufen 2 bis 4 ist die Obergrenze nur mit dem iPad-Fenster geprüft, nicht mit beliebigen Formaten."}]
}

impl.Bind(ref.component("kern").config("stufe")) {code = [impl.symbol("Stufe", file = "src/spiel/kern/leinwand.ts")]}

impl.Bind(ref.component("kern").state("empfangene_zustaende")) {
    code = [impl.symbol("Zustandspuffer", file = "src/spiel/kern/zustandspuffer.ts")]
}

impl.Bind(ref.component("kern").operation("zaehle_schritte")) {
    code = [impl.symbol("Zeitschritt::vergangen", file = "src/spiel/kern/zeitschritt.ts")]
    verified_by = [impl.symbol("zeitschritt::holt_f_nf_f_llige_schritte_noch_vollst_ndig_nach", file = "tests/kern/zeitschritt.test.ts", purpose = "Prüft die Grenze, ab der gekappt wird, samt verbleibendem Anteil.")]
}

impl.Bind(ref.component("kern").operation("berechne_leinwand")) {
    code = [impl.symbol("berechneLeinwand")]
    verified_by = [impl.symbol("berechneleinwand::bleibt_auch_bei_winzigen_fenstern_zeichenbar", file = "tests/kern/leinwand.test.ts", purpose = "Ein Fenster unter einem Bildpunkt ergibt noch eine Fläche von 1 × 1.")]
}

impl.Bind(ref.component("kern").operation("mische_zustand")) {
    code = [impl.symbol("Zustandspuffer::lies", file = "src/spiel/kern/zustandspuffer.ts")]
    verified_by = [
        impl.symbol("zustandspuffer::zeigt_den_stand_von_vor_150_ms_gemischt_aus_den_nachbarn", file = "tests/kern/zustandspuffer.test.ts", purpose = "Liest zwischen zwei Empfangszeiten und erwartet den passenden Zwischenwert.")
        impl.symbol("zustandspuffer::springt_nie_ber_die_empfangenen_orte_hinaus", file = "tests/kern/zustandspuffer.test.ts", purpose = "Prüft für beliebige Orte, dass kein Wert außerhalb der empfangenen liegt.")
        impl.symbol("zustandspuffer::bleibt_beim_letzten_zustand_stehen_wenn_nichts_mehr_kommt", file = "tests/kern/zustandspuffer.test.ts", purpose = "Liest eine Minute später und erwartet den letzten Ort.")
    ]
}

impl.Bind(ref.component("kern").operation("lies_einstellungen")) {
    code = [impl.symbol("leseEinstellungen")]
    verified_by = [
        impl.symbol("leseeinstellungen::bernimmt_g_ltige_angaben", file = "tests/kern/einstellungen.test.ts", purpose = "Liest eine vollständige Adresse und vergleicht alle vier Werte.")
        impl.symbol("leseeinstellungen::kommt_mit_jedem_adresszusatz_zurecht", file = "tests/kern/einstellungen.test.ts", purpose = "Übergibt beliebigen Text und erwartet nie einen Fehler.")
    ]
}

impl.Bind(ref.component("kern").operation("erstelle_bericht")) {
    code = [impl.symbol("erstelleBericht")]
    verified_by = [
        impl.symbol("erstellebericht::f_llt_durch_wenn_mehr_als_1_der_bilder_zu_lange_dauern", file = "tests/kern/bericht.test.ts", purpose = "Prüft die Grenze von 1 % langer Bilder auf beiden Seiten.")
        impl.symbol("erstellebericht::f_llt_durch_wenn_die_mittlere_bildrate_zu_niedrig_ist", file = "tests/kern/bericht.test.ts", purpose = "Gleichmäßige 17 ms Abstand dürfen nicht bestehen.")
        impl.symbol("erstellebericht::f_llt_ohne_messwerte_durch", file = "tests/kern/bericht.test.ts", purpose = "Eine leere Messung darf nicht als bestanden gelten.")
    ]
    unverified = [impl.Gap {reason = "Der genaue Grenzwert von 59,5 Bildern pro Sekunde ist nicht einzeln geprüft."}]
}

impl.Bind(ref.requirement("fluessig_auf_ipad")) {
    unverified = [impl.Gap {reason = "Auf dem iPad Pro der 1. Generation wurde noch nie gemessen. Der Messlauf ist Aufgabe 2.5 in openspec."}]
}

impl.Bind(ref.requirement("bastel_look")) {
    verified_by = [impl.symbol("zeichnet_eine_bunte_bewegte_welt_ohne_fehler", file = "tests/e2e/prototyp.spec.ts", purpose = "Zwei Aufnahmen müssen gefüllt und verschieden sein, ohne Fehler in der Konsole.")]
    unverified = [impl.Gap {reason = "Ob die Welt nach Pappe und Buntstift aussieht, beurteilt nur ein Mensch."}]
}

impl.Bind(ref.constraint("grafikbudget")) {
    verified_by = [impl.symbol("zeigt_nach_der_messung_ein_ergebnis_und_h_lt_das_budget_an_zeichenaufrufen_ein", file = "tests/e2e/prototyp.spec.ts", purpose = "Liest nach einem kurzen Messlauf die höchste Zahl an Zeichenaufrufen und erwartet höchstens 40.")]
    unverified = [impl.Gap {reason = "Rechenzeit, Texturspeicher, Überzeichnung und Atlasgröße prüft kein Test."}]
}

impl.Bind(ref.constraint("safari_16")) {
    unverified = [impl.Gap {reason = "Das Bauziel safari16 ist eingestellt, aber kein Test läuft in Safari oder WebKit."}]
}

impl.Bind(ref.constraint("nichts_persoenliches")) {
    unverified = [impl.Gap {reason = "Kein automatischer Test sucht nach Vornamen oder Bildmetadaten; ein versehentlicher Commit fiele nur beim Durchsehen auf."}]
}

impl.Bind(ref.measure("bildrate")) {
    verified_by = [impl.symbol("erstellebericht::besteht_bei_gleichm_igen_60_bildern", file = "tests/kern/bericht.test.ts", purpose = "Gleichmäßige Abstände von 1/60 Sekunde müssen als 60 Bilder pro Sekunde erscheinen.")]
}

impl.Bind(ref.measure("anteil_langer_bilder")) {
    verified_by = [impl.symbol("kennzahlen::z_hlt_nur_werte_echt_ber_der_grenze", file = "tests/kern/bericht.test.ts", purpose = "Von vier Werten liegen zwei über der Grenze; erwartet wird genau die Hälfte.")]
}

impl.Bind(ref.measure("zeichenaufrufe")) {
    verified_by = [impl.symbol("zeigt_nach_der_messung_ein_ergebnis_und_h_lt_das_budget_an_zeichenaufrufen_ein", file = "tests/e2e/prototyp.spec.ts", purpose = "Erwartet nach dem Messlauf mehr als null gezählte Aufrufe.")]
}
