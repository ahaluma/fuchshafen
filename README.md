# Fuchshafen

Mathe-Spielinseln für Kinder von 4 bis 10 Jahren. Jede Insel ist fast ein eigenes Spiel. Gemeinsam sind der Fuchs, die Seekarte, die Geschenke und das Kinderprofil.

| Insel | Worum es geht |
| --- | --- |
| Igelinsel | Bach überbrücken (Zerlegen), Kaninchen füttern (Zählen), Floß (gleich viele), zwei Entdeckerorte für Größere |
| Kisteninsel | Schiffe mit dem Kran beladen: Zehner und Einer, Ergänzen |
| Bauinsel | Würfelhäuser nach Bild oder Zahlenplan: räumliches Denken |

## Starten

`npm start`, dann http://localhost:8080 öffnen. Es gibt keinen Build-Schritt und keine Abhängigkeiten zur Laufzeit.

## Spielsteuerung (`js/lernen.js`)

1. **Start:** Name, Alter und im Grundschulalter (6 bis 10) die Klasse sind Pflicht. Alter und Klasse legen die Startstufe jeder Aufgabe fest. Ein geändertes Profil wirkt nur auf Aufgaben, die noch nicht gespielt wurden.
2. **Lernstand:** Ohne Fehler geht es eine Stufe hoch, nach dem ersten Stolpern erst nach drei fehlerfreien Aufgaben. Nach zwei Fehlversuchen wird es leichter.
3. **Spielverlauf:** Die letzten 400 Aufgaben werden gemerkt. Geschaffte Stufen kommen nach 2, 5 und 10 Tagen zur Wiederholung. Die Hand zeigt auf die Aufgabe, die gerade am besten passt. Das Kind darf trotzdem überall hin.

Alle Daten bleiben im Browser des Geräts (`localStorage`, Schlüssel `fuchshafen.v1`).

## Aufgaben (`js/aufgaben.js`)

Jede Aufgabe wird rückwärts gebaut: zuerst die Lösung (`sol`), daraus die Aufgabe. Der Prüfer (`PRUEFER`) kennt `sol` nicht und nimmt jede richtige Antwort an, egal wie sie entstanden ist. Eine neue Aufgabenart braucht beides: einen Erzeuger über `gebaut()` und einen Eintrag in `PRUEFER`.

## Regeln für neue Inseln

- Im Spiel stehen keine Wörter, nur Ziffern und Zeichen. Text gibt es nur im Profil und im Elternbereich.
- Tippen genügt immer, Flächen sind mindestens 48 px groß.
- Keine Uhr, kein Verlieren, keine Käufe. Fehler zeigt die Spielwelt selbst.
- Hoch- und Querformat ab 320 × 568.

## Tests

- `npm test`: Logik
- `node test/spielen-hafen.cjs 390 844` und `node test/spielen-igel.cjs 390 844`: im Browser durchspielen (braucht Playwright), Bilder landen in `bilder/`

Figuren, Töne und Zeichenstil stammen aus Fuchsinseln.
