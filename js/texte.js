// Alle Texte an einer Stelle. Entwickelt wird zuerst nur Deutsch, Englisch (en) und Nepali (ne) kommen als weitere Blöcke dazu.
// Eine Sprache ist wählbar, sobald ihr Block hier steht. Der Test prüft, dass sie dieselben Schlüssel hat wie de.
export const LANGS = { de: 'Deutsch', en: 'English', ne: 'नेपाली' };
export const T = {
  de: {
    locale: 'de-DE', title: 'Fuchshafen', parents: 'Für Eltern', hold: 'Für Eltern: lange drücken', toGame: 'Zurück zum Spiel', back: 'Zurück', language: 'Sprache', soundOff: 'Ton ausschalten', soundOn: 'Ton einschalten',
    intro: n => `Das Spiel hat eine Heimatinsel und elf Spielinseln. Jede gelöste Aufgabe ist ein Stern. Mit den Sternen wachsen das Haus und die Zahl der Boote. Ein Geschenk gibt es nach jeder ${n === 3 ? 'dritten' : 'fünften'} gelösten Aufgabe einer Insel. Auf der Heimatinsel steht nur, was das Kind selbst aufstellt. Über die Tasche kann es alles umstellen, tauschen und zurücklegen.`,
    // Profil
    who: 'Wer spielt?', change: 'Profil ändern', create: 'Profil anlegen', none: 'Noch kein Profil', name: 'Name', age: 'Alter', klasse: 'Klasse', klassen: ['Noch nicht in der Schule', '1. Klasse', '2. Klasse', '3. Klasse', '4. Klasse'], save: 'Speichern', go: 'Los geht’s',
    why: 'Alter und Klasse bestimmen, wie schwer es anfängt. Danach richtet sich das Spiel nach dem, was das Kind kann. Alle Angaben bleiben auf diesem Gerät.', missName: 'Bitte noch den Namen eintragen.', missAge: 'Bitte noch das Alter wählen.', missKlasse: 'Bitte noch die Klasse wählen.',
    about: (age, k) => `${age} Jahre${k === null ? '' : `, ${k ? `${k}. Klasse` : 'noch nicht in der Schule'}`}`,
    // Lernstand
    week: 'Letzte sieben Tage', weekSum: (n, days, clean) => n ? `${n} ${n === 1 ? 'Aufgabe' : 'Aufgaben'} an ${days} ${days === 1 ? 'Tag' : 'Tagen'} gelöst, davon ${clean} ohne Fehler und ohne Hilfe.` : 'Noch keine Aufgabe gelöst.',
    next: (k, review) => `Als Nächstes schlägt das Spiel vor: ${k}${review ? ' (Wiederholung)' : ''}.`, state: 'Lernstand', stars: (n, h, b) => `${n} ${n === 1 ? 'Stern' : 'Sterne'}, Haus ${h} von 6, ${b} von 16 Booten`, gifts: (isle, a, b) => `${isle}: ${a} von ${b} Geschenken`, skill: (k, l, step, sits, n) => `${k}. Stufe ${l} von 5: ${step}. ${sits ? 'Sitzt. ' : ''}${n} gelöst.`,
    finds: (a, b) => `Entdeckerorte für Größere: alle Brücken ${a ? 'gefunden' : 'noch offen'}, Hebel am Floß ${b ? 'entdeckt' : 'noch offen'}.`,
    findsObst: a => `Entdeckerort für Größere: welche Reihen bei 6, 7 und 12 Möhren aufgehen, ${a ? 'gefunden' : 'noch offen'}.`,
    findsSpiegel: a => `Entdeckerort für Größere: alle Spiegelachsen von Rechteck, Dreieck und Quadrat ${a ? 'gefunden' : 'noch offen'}.`,
    findsBahn: a => `Entdeckerort für Größere: alle rechteckigen Rundkurse aus 8, 12 und 16 Schienen ${a ? 'gefunden' : 'noch offen'}.`,
    findsWasser: a => `Entdeckerort für Größere: mit zwei Krügen ohne Striche genau 2, 4 und 5 Liter abmessen, ${a ? 'geschafft' : 'noch offen'}.`,
    findsKrake: a => `Entdeckerort für Größere: alle Arten, mit zwei Würfeln 4, 5 und 7 Augen zu zeigen, ${a ? 'gefunden' : 'noch offen'}.`,
    findsEis: a => `Entdeckerort für Größere: alle Eisbecher mit zwei Kugeln ${a ? 'gefunden' : 'noch offen'}.`,
    last: 'Zuletzt gespielt', entry: (when, k, l, h) => `${when}: ${k}, Stufe ${l}, ${h.x ? 'abgebrochen' : h.m ? `gelöst nach ${h.m} ${h.m === 1 ? 'Fehler' : 'Fehlern'}` : h.h ? 'mit Hilfe gelöst' : 'gleich gelöst'}${h.r ? ', Wiederholung' : ''}`,
    reset: 'Von vorne beginnen', resetAsk: 'Alle Geschenke, der Lernstand und der Spielverlauf werden gelöscht. Das Profil bleibt.', resetYes: 'Ja, Spielstand löschen', keep: 'Behalten', resetBtn: 'Spielstand löschen',
    // Installieren und Querformat
    app: 'Als App installieren', appBtn: 'Fuchshafen installieren', appDone: 'Fuchshafen läuft als App.', appAndroid: 'In Chrome auf die drei Punkte tippen und „App installieren“ oder „Zum Startbildschirm hinzufügen“ wählen.', appIos: ['In Safari auf „Teilen“ tippen, das Quadrat mit dem Pfeil nach oben.', '„Zum Home-Bildschirm“ wählen.', 'Auf „Hinzufügen“ tippen.'], appIosNote: 'Am besten vor dem ersten Spielen: Die App auf dem Home-Bildschirm hat einen eigenen Spielstand.',
    turn: 'Bitte das Handy quer halten', turnIos: ['Kontrollzentrum öffnen: von der rechten oberen Ecke nach unten wischen, beim iPhone mit Home-Taste von unten nach oben.', 'Auf das Schloss mit dem runden Pfeil tippen, bis es nicht mehr rot ist.', 'Das iPhone quer halten.'], turnAndroid: ['Schnelleinstellungen öffnen: von oben nach unten wischen.', '„Automatisch drehen“ einschalten.', 'Das Handy quer halten.'], turnHelp: 'Das Bild dreht sich nicht?', turnGo: 'Quer spielen',
    isle: { wasser: 'Wasserinsel', krake: 'Krakeninsel', bahn: 'Bahninsel', igel: 'Igelinsel', wald: 'Waldinsel', strand: 'Strandinsel', eis: 'Eisinsel', cargo: 'Kisteninsel', cubes: 'Bauinsel', obst: 'Obstinsel', spiegel: 'Spiegelinsel' }, skills: { bruch: 'Wasserwerk: Brüche', krug: 'Krug: Liter und Milliliter', waage: 'Waage: Gewichte', nim: 'Perlen nehmen: vorausdenken', rad: 'Glücksrad: Chancen herstellen', fang: 'Fischfang: Säulen lesen und bauen', stellen: 'Große Zahlen und Runden', schrift: 'Schriftlich rechnen', ansicht: 'Ansichten: von vorne und von der Seite', wandel: 'Dinge verwandeln', uhr: 'Uhrenturm: die Uhr stellen', gleis: 'Gleise: Längen messen', fahrplan: 'Fahrplan: Zeitspannen', fehler: 'Den Fehler im Muster finden', stimmt: 'Stimmt das? Eine Lösung prüfen', sortier: 'Sortieren', blick: 'Glühwürmchen: auf einen Blick', vogel: 'Vogelbaum: dazu und weg', specht: 'Specht: mit den Ohren zählen', wippe: 'Wippe: mehr, weniger, gleich viele', plan: 'Strandplan: Lage', treppe: 'Treppe: nach Größe ordnen', platz: 'Der Erste bis Zehnte', glueck: 'Glücksbeutel: die beste Chance', maschine: 'Maschine: eins mehr, eins weniger', bach: 'Bach: Längen und Zerlegen', hase: 'Kaninchen: Zählen', floss: 'Floß: gleich viele', cargo: 'Zehner und Einer', cubes: 'Räumliches Denken', weg: 'Weg zum Eisladen: Lage und Wege', zahl: 'Eisschollen: Zahlen der Reihe nach', eis: 'Eisbecher: Reihenfolge und Anzahl', beet: 'Beete: Malnehmen', teilen: 'Gerecht teilen', markt: 'Marktstand: Geld', spiegel: 'Spiegelbilder', muster: 'Muster und Folgen', form: 'Formen' },
    step: {
      bruch: ['Halbe und Viertel füllen', 'Achtel, dann das vollste Fass finden', 'Gekürzte Brüche', 'Bis zum Ganzen ergänzen und Teile von einer Zahl', 'Brüche plus, minus und mit verschiedenen Nennern'],
      krug: ['Ganze Liter', 'Ganze und halbe Liter', 'Liter und Milliliter', 'Viertel, halbe und drei viertel Liter', 'Liter mit Komma'],
      waage: ['Kilogramm bis 8', 'Zwei Säcke zusammen wiegen', 'Gramm', 'Kilogramm und Gramm', 'Kilogramm und Tonnen mit Komma'],
      nim: ['Eine oder zwei Perlen, der Krake spielt zufällig', 'Eine oder zwei Perlen, der Krake passt auf', 'Bis zu drei Perlen', 'Bis zu drei Perlen, lange Reihe', 'Bis zu vier Perlen, lange Reihe'],
      rad: ['Sicher oder unmöglich', 'Wahrscheinlich mehr oder weniger', 'Gleich große Chance', 'Chancen wie 2 von 5', 'Gleiche Chance mit mehr Feldern'],
      fang: ['Fische zählen und Säulen bauen', 'Ein Kästchen zählt mehrere Fische', 'Aus der Summe oder dem Unterschied schließen', 'Gleich hoch verteilen', 'Durchschnitt'],
      stellen: ['Zehner und Einer', 'Bis 1 000, auch durcheinander', 'Bis 10 000, auch durcheinander', 'Bis zur Million', 'Auf Zehner, Hunderter und Tausender runden'],
      schrift: ['Plus ohne Übertrag', 'Plus mit Übertrag', 'Minus mit Übertrag', 'Mal mit einer Ziffer', 'Plus und Minus bis zur Million'],
      ansicht: ['Kleines Haus von vorne', 'Größeres Haus, zwei Blickrichtungen', 'Haus auf neun Feldern', 'Einfarbig, auf neun Feldern', 'Einfarbig, mit ähnlichen Umrissen'],
      wandel: ['Die Farbe ändert sich', 'Form oder Größe ändert sich', 'Zwei Maschinen hintereinander', 'Welche Maschine war es?', 'Zwei Maschinen, eine ist unbekannt'],
      uhr: ['Volle Stunden', 'Halbe Stunden', 'Viertel vor und Viertel nach', 'Auf fünf Minuten genau', '24 Stunden, auf fünf Minuten genau'],
      gleis: ['Am Maßband ablesen', 'Ablesen, wenn das Maßband nicht bei 0 beginnt', 'Meter und Zentimeter', 'Dezimeter und Kilometer umrechnen', 'Längen mit Komma'],
      fahrplan: ['Ganze Stunden später', 'Halbe Stunden später', 'Minuten später, in derselben Stunde', 'Minuten später, über die volle Stunde', 'Wie lange dauert die Fahrt?'],
      fehler: ['Zwei Bilder im Wechsel, ein fremdes dabei', 'Muster mit doppelten Bildern', 'Längere Muster', 'Zahlen in Schritten von 1, 2, 5 oder 10', 'Zahlenfolgen mit eigener Regel'],
      stimmt: ['Bis 3, alles zu sehen', 'Bis 6, alles zu sehen', 'Die Anzahl im Kopf behalten', 'Mit Ziffer auf dem Schild', 'Mit Rechnung auf dem Schild'],
      sortier: ['Nach Art, zwei Körbe', 'Nach Farbe, drei Körbe', 'Nach Form, die Farbe ist egal', 'Nach Größe', 'Nach Form und Farbe zugleich'],
      blick: ['Bis 3 sehen, ohne zu zählen', 'Bis 5, anders angeordnet', 'Würfelbilder bis 6', 'Fünf und noch einige', 'Zehn und noch einige'],
      vogel: ['Einer kommt dazu', 'Einer mehr oder weniger', 'Bis 9, hinter Blättern', 'Verdoppeln', 'Zwei Schritte bis 15'],
      specht: ['Bis 3 hören', 'Bis 5 hören', 'Bis 7 hören, mit Ziffern', 'Bis 10 hören', 'Zwei Gruppen zusammenzählen'],
      wippe: ['Deutlich mehr oder weniger', 'Nur einer Unterschied', 'Bis 9', 'Die Menge bleibt gleich, auch wenn sie anders liegt', 'Summen vergleichen'],
      plan: ['In einer Reihe', 'Vier Felder', 'Sechs Felder', 'Neun Felder', 'Neun Felder aus dem Kopf'],
      treppe: ['Drei Stufen', 'Vier Stufen', 'Fünf Stufen, auch von groß nach klein', 'Fünf ähnliche Stufen', 'Zahlen bis 20 ordnen'],
      platz: ['Bis zum Dritten, mit Bild', 'Bis zum Fünften, mit Bild', 'Mit Ordnungszahl, von links und rechts', 'Bis zum Achten', 'Bis zum Neunten in langer Reihe'],
      glueck: ['Sicher oder unmöglich', 'Wahrscheinlich oder selten', 'Gleich viele Kugeln in drei Beuteln', 'Gleich viele goldene, verschieden viele andere', 'Mehr goldene, aber schlechtere Chance'],
      maschine: ['Eins mehr', 'Eins mehr oder eins weniger', 'Zwei oder drei mehr oder weniger', 'Was ging hinein?', 'Zwei Maschinen hintereinander'],
      bach: ['Ein Brett, genau so lang wie der Bach', 'Ergänzen bis 5', 'Freunde der Fünf', 'Zahlen von 6 bis 9 zerlegen', 'Freunde der Zehn'],
      hase: ['Jedem Kaninchen eine Möhre, bis 3', 'Bis 6 zählen', 'Die Anzahl im Kopf behalten', 'Ziffern von 4 bis 9', 'Ergänzen bis 10'],
      floss: ['Gleich viele, bis 3', 'Gleich viele, bis 6', 'Auffüllen, bis beide Seiten gleich sind', 'Ein Gewicht zerlegen', 'Zwei Gewichte ausgleichen'],
      weg: ['Schritt für Schritt auf kleinem Feld', 'Schritt für Schritt auf größerem Feld', 'Den ganzen Weg vorher planen, mit Löchern', 'Unterwegs eine Kugel einsammeln', 'Der kürzeste Weg mit zwei Kugeln'],
      zahl: ['Von 1 bis 5', 'Weiterzählen', 'Rückwärts zählen', 'In Zweier-, Fünfer- oder Zehnerschritten', 'Rückwärts in Schritten'],
      eis: ['Zwei Kugeln nach Karte', 'Drei Kugeln nach Karte', 'Vier Kugeln nach Karte', 'Aus dem Kopf', 'Ein Teil und das Ganze in Zahlen'],
      beet: ['Zählen und gleiche Reihen bis 20', 'Gleiche Reihen bis 25', 'Einmaleins bis 90', 'Umkehren: 4 · ? = 28', 'Große Beete und Zahlen wie 6 · 14'],
      teilen: ['An 2 oder 3 Tiere verteilen', 'An bis zu 5 Tiere verteilen', 'Mit der Handvoll teilen, bis 90', 'Teilen mit Rest', 'Große Zahlen teilen'],
      markt: ['Bis 20 Euro bezahlen', 'Zwei Waren oder bis 100 Euro', 'Rückgeld geben', 'Mit Cent und Komma bezahlen', 'Kommapreise, Rückgeld und Preis mal Menge'],
      spiegel: ['Zwei Farben oder zwei Reihen spiegeln', 'Auch halb gefärbte Kacheln spiegeln', 'Drei Reihen spiegeln', 'Großes Bild oder von oben nach unten spiegeln', 'An zwei Achsen spiegeln'],
      muster: ['Zwei oder drei Bilder im Wechsel', 'Muster mit doppelten Bildern', 'Zwei Lücken, Form und Farbe wechseln', 'Zahlenfolgen mit gleichen Schritten', 'Zahlenfolgen mit eigener Regel'],
      form: ['Kreis, Dreieck, Quadrat und mehr erkennen', 'Ähnliche und gedrehte Formen unterscheiden', 'Eine Form aus zwei Teilen, drei oder vier Ecken', 'Eine Form aus drei Teilen, Ecken zählen', 'Drei Teile mit Schrägen, rechte Winkel'],
      cargo: ['Zehn Kisten bündeln, bis 20', 'Paletten und Kisten laden, bis 70', 'Zwei Ladungen ohne Übertrag', 'Zwei Ladungen mit Übertrag', 'Herausgeben und eine Palette öffnen'],
      cubes: ['Kleines Haus nach Bild', 'Zwei Stockwerke nach Bild', 'Größeres Haus nach Bild', 'Nach Zahlenplan von oben', 'Größeres Haus nach Zahlenplan'],
    },
    talk: { wasser: 'Zuhause: Einen Messbecher füllen. Frage: „Wie viele Gläser passen in einen Liter?“', krake: 'Zuhause: 10 Streichhölzer hinlegen und abwechselnd 1 oder 2 nehmen. Frage: „Wie viele musst du mir übrig lassen, damit du gewinnst?“', bahn: 'Zuhause: Vor dem Losgehen auf die Uhr schauen. Frage: „Wir brauchen 20 Minuten. Wann sind wir da?“', wald: 'Zuhause: Besteck in die Schublade sortieren. Frage: „Wonach hast du sortiert? Ginge es auch anders?“', strand: 'Zuhause: Schuhe nach Größe aufstellen. Frage: „Welcher ist der dritte von links, welcher von rechts?“', spiegel: 'Zuhause: Ein Blatt falten und eine Form ausschneiden. Frage: „Wie sieht sie aus, wenn du das Blatt aufklappst?“', obst: 'Zuhause: 12 Nudeln in gleich lange Reihen legen. Frage: „Welche Reihen gehen noch?“', eis: 'Zuhause: Einen Schatz verstecken und den Weg dorthin ansagen. Frage: „Gibt es auch einen kürzeren Weg?“', igel: 'Zuhause: Den Tisch decken lassen. Frage: „Reicht es für alle, oder fehlt noch etwas?“', cargo: 'Zuhause: 34 und 28 Klötzchen in Zehnern zusammenlegen. Frage: „Warum gibt es jetzt einen Zehner mehr?“', cubes: 'Zuhause: Einen kleinen Turm aus Klötzen bauen und von oben zeichnen. Frage: „Was siehst du von der anderen Seite?“' },
  },
};
let lang = 'de';
export const langs = () => Object.keys(LANGS).filter(l => T[l]);
export const getLang = () => lang;
export const setLang = l => { lang = T[l] ? l : 'de'; if (typeof document !== 'undefined') document.documentElement.lang = lang; };
/** Text zum Schlüssel, mit Werten, wenn der Text welche braucht. */
export const t = (k, ...v) => { const x = T[lang][k] ?? T.de[k]; return typeof x === 'function' ? x(...v) : x; };
