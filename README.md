# Fuchshafen

Mathe-Spielinseln für Kinder von 4 bis 10 Jahren. Jede Insel ist fast ein eigenes Spiel. Gemeinsam sind der Fuchs, die Seekarte, die Geschenke und das Kinderprofil.

| Insel | Worum es geht |
| --- | --- |
| Heimatinsel | Zuhause des Fuchses, ohne Aufgaben: Haus, Boote, Sterne, Freunde und Platz für alle Geschenke |
| Igelinsel | Bach überbrücken (Zerlegen), Kaninchen füttern (Zählen), Floß (gleich viele), „Stimmt das?“ (prüfen, ob der Igel genug Möhren geholt hat oder das Floß schon im Gleichgewicht ist), zwei Entdeckerorte für Größere, dazu das Spielhaus: Memory mit dem Igel, Finde das Paar und Seifenblasen |
| Waldinsel | Ab 4: Sortieren, Glühwürmchen (Mengen auf einen Blick), Vogelbaum (dazu, weg, verdoppeln), Specht (mit den Ohren zählen), Wippe (mehr, weniger, Menge bleibt gleich) |
| Strandinsel | Ab 4: nach Plan legen (Lage), Treppe (nach Größe ordnen), der Erste bis Zehnte, Glücksbeutel (beste Chance) |
| Eisinsel | Weg zum Eisladen (Lage, Planen), Eisschollen (Zahlenfolgen), Eisbecher (Reihenfolge, Teil und Ganzes), Maschine (eins mehr, eins weniger, rückwärts denken), ein Entdeckerort: alle Becher mit zwei Kugeln, dazu die Rutsche |
| Kisteninsel | Schiffe mit dem Kran beladen: Zehner und Einer, Ergänzen. Für Größere Zahlen bis zur Million, Runden und schriftliches Rechnen |
| Bauinsel | Würfelhäuser nach Bild oder Zahlenplan: räumliches Denken. Farben zur Auswahl gibt es nur, wenn das Bild verschiedene zeigt, und dann zählen sie auch. Der Hammer nimmt den obersten Block weg. Dazu Ansichten: Wie sieht das Haus von dort aus, wo der Fuchs steht? |
| Obstinsel | Beete (Einmaleins), gerecht teilen, Marktstand (Geld), ein Entdeckerort: Welche Reihen gehen auf? |
| Spiegelinsel | Schmetterling spiegeln, Muster und Zahlenfolgen auf Hüpfsteinen, den Fehler im Muster finden, Formen ins Loch im Weg legen, Dinge verwandeln (Farbe, Form, Größe), ein Entdeckerort: Spiegelachsen durch Falten finden |
| Bahninsel | Uhr stellen am Uhrenturm, Gleise nach Maß verlegen (Maßband, cm bis km, Komma), Fahrplan mit Zeitspannen, ein Entdeckerort: alle Rundkurse aus 8, 12 und 16 Schienen |
| Wasserinsel | Ab 7: Krug (Liter, Milliliter, ½ und ¼ Liter), Waage (Gramm, Kilogramm, Tonnen), Wasserwerk (Brüche), ein Entdeckerort: mit zwei Krügen ohne Striche abmessen |
| Krakeninsel | Ab 6: Perlen nehmen (vorausdenken), Glücksrad (Chancen herstellen), ab 7 Fischfang (Säulendiagramme), ein Entdeckerort: alle Arten, mit zwei Würfeln 4, 5 und 7 Augen zu zeigen |

## Starten

`npm start`, dann http://localhost:8080 öffnen. Es gibt keinen Build-Schritt und keine Abhängigkeiten zur Laufzeit.

## Spielsteuerung (`js/lernen.js`)

1. **Start:** Name, Alter und im Grundschulalter (6 bis 10) die Klasse sind Pflicht. Alter und Klasse legen die Startstufe jeder Aufgabe fest. Ein geändertes Profil wirkt nur auf Aufgaben, die noch nicht gespielt wurden.
2. **Lernstand:** Ohne Fehler geht es eine Stufe hoch, nach dem ersten Stolpern erst nach drei fehlerfreien Aufgaben. Nach zwei Fehlversuchen wird es leichter. Für Glücksbeutel, Muster, Fehler im Muster und „Stimmt das?“ und für Brüche, Maße, Glücksrad, Fischfang, große Zahlen und schriftliches Rechnen gibt es je Alter und Klasse eine höchste Stufe (`DECKEL` in `js/lernen.js`): Anteile vergleichen kommt erst ab Klasse 3, Zahlenfolgen in den Mustern ab Klasse 1. Kommt eine neue Aufgabe ins Spiel, beginnt sie auf der Startstufe des Kindes.
3. **Spielverlauf:** Die letzten 400 Aufgaben werden gemerkt. Geschaffte Stufen kommen nach 2, 5 und 10 Tagen zur Wiederholung. Die Hand zeigt auf die Aufgabe, die gerade am besten passt. Das Kind darf trotzdem überall hin.

Alle Daten bleiben im Browser des Geräts (`localStorage`, Schlüssel `fuchshafen.v1`).

## Heimatinsel (`js/heimat.js`, `js/sterne.js`)

- Jede gelöste Aufgabe ist ein Stern. Sterne werden nicht gespeichert, sie sind die Summe aller `solved`. Ausgegeben werden sie nie.
- Das Haus wächst bei 10, 25, 50, 90 und 150 Sternen, neue Boote gibt es ab 5 Sternen (`HOUSES` und `BOATS` in `js/logic.js`, neue Boote immer ans Ende).
- Nahsicht folgt dem Fuchs, der blaue Knopf zeigt die ganze Insel. Aufstellen geht immer in der Fernsicht: Geschenk antippen, Platz antippen. `settle()` sucht den nächsten freien Platz, `makeRoom()` rückt zur Seite, was ein größeres Haus verdecken würde.
- **Hier entscheidet nur das Kind.** Nichts stellt sich von selbst auf. Geschenke, Häuser von der Bauinsel, Rutsche und Tierfreunde (`DINGE` in `js/logic.js`) kommen in die Tasche. Das Kind stellt sie auf, rückt sie oder legt sie zurück. Von jedem Ding steht höchstens eins. Gibt es mehrere Versionen (`anzahl()`), zeigt die Leiste sie beim Antippen zum Tauschen. Von der Bauinsel bleiben die letzten acht Häuser.
- Sets wirken erst, wenn alle Teile stehen: Bahn und Schmetterlinge. Spielinseln zeigen nur Arbeitsplätze und den Tierfreund.
- Das Spiel wartet nie auf „Weiter“: Ein Geschenk erscheint gleich nach der Aufgabe, ohne Auspacken, und fliegt in die Tasche (`schenke()` in `js/gift.js`). Dann geht es von selbst zur Insel zurück. Auch neue Häuser und Boote kommen auf der Heimatinsel von selbst. Das Aufstellen endet, wenn die Tasche leer ist.

## Aufgaben (`js/aufgaben.js`)

Jede Aufgabe wird rückwärts gebaut: zuerst die Lösung (`sol`), daraus die Aufgabe. Der Prüfer (`PRUEFER`) kennt `sol` nicht und nimmt jede richtige Antwort an, egal wie sie entstanden ist. Eine neue Aufgabenart braucht beides: einen Erzeuger über `gebaut()` und einen Eintrag in `PRUEFER`. Für neue Inseln steht beides zusammen in `js/aufgaben-inseln.js`: `art(name, bauen, prüfen)`.

## Spielweise aus Fuchsinseln

Aufgaben, die es in Fuchsinseln gibt, sehen hier genauso aus und werden genauso bedient: Der Fuchs steht in der Landschaft, unten liegen die Teile, jedes Teil lässt sich antippen oder ziehen, und jeder Zug wird gleich geprüft. Grundlage ist `Fuchs` in `js/fuchs.js`, Vorbilder sind `js/falter.js`, `js/steine.js`, `js/garten.js`, `js/stand.js`, `js/wasserwerk.js` und `js/fang.js`. Die Erzeuger liegen in `js/aufgaben-fuchs.js`.

## Spiele für Vorschulkinder

Grundlage sind Igels Heimweg (25 Fähigkeiten) und slides&ice. Hier steht, wo jede Fähigkeit in Fuchshafen geübt wird.

| Fähigkeit | In Igels Heimweg | In slides&ice | In Fuchshafen |
| --- | --- | --- | --- |
| Sortieren | Obstwiese | Sortier-Automat | Waldinsel: Sortieren |
| Auf einen Blick, gleiche Anzahl anders gezeigt | Höhle, Obstwiese | Blitzfenster | Waldinsel: Glühwürmchen |
| Jedem genau eins, Zählen, Ziffern, Ergänzen | Kaninchen, Bienen | Automatische Tür, Stecker-Automat | Igelinsel: Kaninchen |
| Zählen mit den Ohren | – | Klopf-Automat | Waldinsel: Specht |
| Eins mehr, Wegnehmen, Verdoppeln | Vogelbaum, Falterwiese | Fragetor, Leiterbrücke | Waldinsel: Vogelbaum, Eisinsel: Maschine |
| Mengen vergleichen | Floß | Wippenbrücke, Behälter-Automat | Igelinsel: Floß, Waldinsel: Wippe |
| Menge bleibt gleich | – | Fragetor | Waldinsel: Wippe, Stufe 4 |
| Längen, Zerlegen, Freunde der Fünf und der Zehn | Bach, Bienen | Brettbrücke, Trichter, Eier-Automat | Igelinsel: Bach |
| Gerecht teilen | Eichhörnchen | Fragetor | Obstinsel: Teilen |
| Zahlen der Reihe nach, rückwärts | Bergbach | Plankenbrücke, Aufzug-Automat | Eisinsel: Eisschollen |
| Nach Größe ordnen | Treppe | Treppenbrücke | Strandinsel: Treppe |
| Der Erste, Zweite, Dritte | Ententeich | Paket-Zug | Strandinsel: der Erste bis Zehnte |
| Links, rechts, nach Plan | Strand | Bauplanbrücke | Strandinsel: Plan, Eisinsel: Weg |
| Formen, Muster, Spiegeln | Erdhaus, Seerosenteich, Falterwiese | Stein-, Planken-, Schmetterlingsbrücke | Spiegelinsel |
| Den Fehler im Muster finden | Seerosenteich | Plankenbrücke | Spiegelinsel: Fehler im Muster |
| Eine fertige Lösung prüfen | Kaninchen, Floß | – | Igelinsel: Stimmt das? (Möhren und Floß) |
| Dinge verwandeln, rückwärts denken | – | Zaubermaschine | Spiegelinsel: Dinge verwandeln |
| Gewicht, Inhalt | – | Waagen-Automat | Wasserinsel: Waage und Krug |
| Zufall | – | Kugelbrücke | Strandinsel: Glücksbeutel |
| Memory, Finde das Paar, Seifenblasen | Igels Haus | Spielhaus | Igelinsel: Spielhaus |
| Rutschen | – | nach jedem Hindernis | Eisinsel: Rutsche |

Die Uhr steht auf der Bahninsel. Gewicht und Inhalt sind in Fuchshafen für Kinder ab der 2. Klasse gebaut.

Spielhaus und Rutsche (`js/spielhaus.js`) sind Spielen ohne Aufgabe: keine Sterne, kein Lernstand, kein Verlieren. Der Igel passt sich beim Memory an das Kind an (`P.haus.memory`).

Aufgaben mit drei Antworten zur Auswahl bauen auf `Wahl` in `js/wald.js` auf. Was nicht stimmt, wird blass.

## Regeln für neue Inseln

Eine Insel braucht: einen Eintrag in `ISLES` und `FREUNDE` (`js/logic.js`), Aufgaben in `js/aufgaben-inseln.js`, eine Datei mit den Spielen auf Grundlage von `js/task.js` (Vorbilder `js/strand.js`, `js/eis.js` und `js/obst.js`, Zahleneingabe über `Zahlen`), Plätze in `js/isle.js`, ein Bild auf der Seekarte (`js/map.js`), Startstufen in `js/lernen.js`, Texte und die Dateiliste in `sw.js`.

- Im Spiel stehen keine Wörter, nur Ziffern und Zeichen. Text gibt es nur im Profil, auf der Elternseite (1,5 Sekunden drücken) und beim Hinweis zum Drehen.
- Keine Uhr, kein Verlieren, keine Käufe. Fehler zeigt die Spielwelt selbst.
- Zuerst für das Handy im Querformat, besonders iPhone im Browser. `G.phone` ist dann wahr: Tasten stehen rechts (`panel()`, `sideW()`), die Spielwelt (`G.W`) hat die volle Höhe und zeigt die Aufgabe aus der Nähe.
- Hochkant bittet `js/geraet.js`, das Handy zu drehen, und erklärt die Drehsperre. „Quer spielen“ hält auf Android das Querformat fest, sonst wird das Bild quer gezeichnet. Auf Tablets liegen die Tasten unten.
- Einfache Steuerung hat Vorrang: eine Geste (tippen), Werkzeuge nur, wo sie etwas klarer machen (Farben und Hammer der Bauinsel), jede Taste mindestens 48 px breit und hoch.

## Sprachen (`js/texte.js`)

Geplant sind Deutsch, Englisch und Nepali. Entwickelt wird zuerst nur Deutsch. Eine neue Sprache ist ein weiterer Block in `T` mit denselben Schlüsseln, dann erscheint die Auswahl auf der Elternseite.

## Installieren und veröffentlichen

`manifest.json` und `sw.js` machen das Spiel auf Android installierbar und ohne Netz spielbar. Auf dem iPhone geht es über „Zum Home-Bildschirm“. Zuerst läuft es auf GitHub Pages: https://ahaluma.github.io/fuchshafen/ (Settings > Pages > Source: GitHub Actions). Jede Änderung auf `main` geht nach den Tests online.

Später geht es über Cloudflare, wie in `ADD-A-GAME.txt` im Repo `website` beschrieben: Secrets `CLOUDFLARE_API_TOKEN` und `CLOUDFLARE_ACCOUNT_ID` hinterlegen, dann die Adresse `fuchshafen.ahaluma.org` eintragen. Ohne Secrets wird der Schritt übersprungen. Die Angabe `noindex` in `index.html` hält das Probestück aus Suchmaschinen heraus.

## Tests

- `npm test`: Logik
- `node test/spielen-hafen.cjs 667 325`, `node test/spielen-zahlenplan.cjs 667 325`, `node test/spielen-igel.cjs 390 664`, `node test/spielen-eis.cjs 667 325`, `node test/spielen-vorschule.cjs 667 325`, `node test/spielen-obst.cjs 667 325`, `node test/spielen-spiegel.cjs 667 325`, `node test/spielen-heimat.cjs 667 325` und `node test/spielen-neu.cjs 667 325` (Bahn-, Wasser- und Krakeninsel, neue Aufgaben der übrigen Inseln): im Browser durchspielen (braucht Playwright), Bilder landen in `bilder/`

Figuren, Töne und Zeichenstil stammen aus Fuchsinseln.
