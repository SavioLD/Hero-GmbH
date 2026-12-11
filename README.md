# HERO GmbH – Karriereseite Mechatroniker (m/w/d)

Recruiting-Landingpage der **HERO GmbH**, Sigmaringendorf-Laucherthal.
Ausgeschriebene Stelle: **Mechatroniker (m/w/d) für Automation, Anlagen- und
Maschinenbau** – und ausschließlich diese eine. Keine weiteren Positionen,
keine Initiativbewerbung, keine Links auf andere Vakanzen.

Aufbau und Sektionen 1:1 wie die ALWA-Seite (`saviold.github.io/alwa-gmbh`):
Topbar → Hero → Trust-Band → Stelle → Warum HERO → Ablauf → Mid-CTA →
Bewerbung (Vorfilterung) → FAQ → Footer, plus Sticky-CTA auf dem Handy.

## Inhalt

- `index.html` – die komplette Seite (self-contained, kein Build-Schritt)
- `bilder/` – Logo, Fotos, Favicon, Teaser-Bild (alles von hero-hpi.de)
- `creatives/` – Meta-Creatives, Facebook-Profil- und Titelbild, Anzeigentexte
  und der Generator dazu (`build.mjs`)
- `.nojekyll` – GitHub Pages liefert die Dateien 1:1 aus

## Live schalten (GitHub Pages)

1. Repo → **Settings → Pages** → Source: **Deploy from a branch**,
   Branch: `main` / `/ (root)` → Save
2. Nach 1–2 Minuten erreichbar unter `https://saviold.github.io/Hero-GmbH/`

## CI

Farben und Schriften stecken **ausschließlich** im `:root`-Block oben in
`index.html`.

| Variable | Wert | Herkunft |
|----------|------|----------|
| `--brand` | `#0074bf` | HERO-Blau, direkt aus dem Original-Logo ausgelesen |
| `--brand-700` / `--brand-dark` | `#005d92` | Hover-Blau von hero-hpi.de |
| `--brand-light` | `#85bde0` | helles Blau aus dem Logo (auf dunklen Flächen) |
| `--brand-900` | `#1c2833` | Blaugrau dunkel – Überschriften, Hero, Footer |
| `--bg-soft` / `--panel-2` | `#f2f5f8` / `#e3e9ef` | helle Blaugrau-Flächen |
| `--f-display` / `--f-body` | Jost | hero-hpi.de nutzt **Futura PT** (Adobe Fonts, lizenzpflichtig). Jost ist die freie, geometrische Futura-Interpretation. Liegt eine Futura-Lizenz vor: eine Zeile. |

Das Original-Logo (`bilder/hero-logo.png`) hat einen weißen Hintergrund. Es
steht deshalb in Hero und Footer auf einer weißen Fläche – unverändert, nicht
eingefärbt, nicht verzerrt. Die Topbar ist weiß.

## Stelle und Texte

Quelle für Aufgaben, Profil und Benefits ist die Stellenbeschreibung vom
28.11.2026 (PDF). Firmenangaben (Gründung 1987, Leistungen, Adresse, Telefon,
E-Mail, Impressum/Datenschutz) stammen von hero-hpi.de.

Bewusst **nicht** behauptet, weil weder im PDF noch auf der Website angegeben:
Vollzeit, unbefristet, Gehaltsangaben, Schichtmodell, Reisetätigkeit.

Der Block **„Das setzen wir voraus"** in der Stellenkarte enthält exakt die
drei Pflichtkriterien, die das Formular prüft – die Anzeige verlangt also
nichts anderes als das Screening.

## Vorfilterung (Screening)

Fünf Fragen, **eine pro Schritt**, danach die Kontaktdaten (6 Schritte).
Pflichtfragen zuerst, damit ein K.-o. so früh wie möglich greift.

| # | Feld | Frage | Kategorie | Erfüllt bei |
|---|------|-------|-----------|-------------|
| 1 | `ausbildung` | Abgeschlossene Ausbildung? | **Pflicht** | Ausbildung z. B. in Mechatronik, Elektrik, Elektronik, Elektromechanik |
| 2 | `sps_awl` | SPS – auch in AWL? | **Pflicht** | SPS-Programmierung inkl. AWL (PDF: „AWL-Kenntnisse notwendig") |
| 3 | `fuehrerschein` | Führerschein Klasse B? | **Pflicht** | Ja |
| 4 | `sps_erfahrung` | Wie lange SPS-Programmierer? | optional | 3 Jahre oder länger (PDF: „idealerweise") |
| 5 | `eplan` | Schaltpläne in EPLAN? | optional | liest **und** erstellt selbst |

**Logik**

- **Pflichtfrage nicht erfüllt** → Bewerbung endet sofort mit freundlichem
  Abschlusshinweis. Keine weiteren Schritte, **nichts geht an die Lead
  Table**, keine anderen Stellen.
- **Optionale Frage nicht erfüllt** → Bewerber kommt normal weiter. Die
  Antwort wird übertragen und als „nicht erfüllt" markiert – direkt am Wert
  (`"1 bis 3 Jahre (nicht erfüllt)"`) und zusammengefasst im Feld
  `nicht_erfuellt`.

Konfiguration im `<script>` am Seitenende:

```js
var QUESTIONS = [
  { field:"ausbildung", label:"Ausbildung (Elektro/Mechatronik)", pflicht:true },
  …
];
```

Eine Frage umstellen: `pflicht:true/false`. Welche Antwort als „erfüllt"
gilt, steht am Radio-Input als `data-ok="1"`. Falls AWL als K.-o. zu streng
filtert: bei `sps_awl` einfach `pflicht:false` setzen.

Nicht abgefragt: Englisch und Soft Skills (stehen in der Stellenkarte, sind
aber kein sinnvoller Klick-Filter). Nur berufsbezogene Kriterien – keine
Fragen zu Alter, Herkunft, Gesundheit, Religion oder Familienstand (AGG).
**Kein Lebenslauf-Upload, keine Dateianhänge.**

## Mobile Laufruhe

Beim Schrittwechsel passiert ausschließlich ein Klassenwechsel. **Kein**
`window.scrollTo`, **kein** `scrollIntoView`, **kein** `focus()`, kein
Reload, kein Hash-Sprung. Die Schritte blenden nur über die Deckkraft ein
(keine Verschiebung). Der Formularcontainer hat eine feste Mindesthöhe
(`--form-min: 480px`, `--form-min-mobile: 488px` = höchster Schritt), die
auch in der Mobile-Query gilt – dadurch sind alle Schritte gleich hoch,
Fortschrittsbalken und Weiter-Button stehen immer an derselben Stelle.

Getestet im Browser (Chromium, Touch-Emulation, echte Tap-Koordinaten ohne
Auto-Scroll), Weg von Frage 1 bis zur Bestätigung:

| Profil | Viewport | scrollY über alle Schritte | Scroll-Events | Weiter-Button | Karte komplett sichtbar |
|--------|----------|----------------------------|---------------|---------------|-------------------------|
| Galaxy S5 | 360 × 640 | konstant | 0 | fix | ja (Unterkante 613 px) |
| iPhone SE (3. Gen.) | 375 × 667 | konstant | 0 | fix | ja |
| iPhone 13 | 390 × 664 | konstant | 0 | fix | ja |
| Pixel 5 | 393 × 727 | konstant | 0 | fix | ja |
| Galaxy S9+ | 320 × 658 | konstant | 0 | fix | ja |
| iPhone 15 Pro Max | 430 × 739 | konstant | 0 | fix | ja |

K.-o.-Abbruch bei jeder der drei Pflichtfragen ebenfalls geprüft: Hinweis
erscheint, keine weiteren Schritte, 0 Webhook-Aufrufe, kein Sprung.

## Lead Table

Eingang über den **Ländle Kompass**:
`https://recruiting.laendle-digital.com/api/eingang/ek_7of8…` (vollständig in
`index.html` unter `WEBHOOK_URL`). Der Kompass legt die Bewerbung in die
Anrufliste und gibt sie nach dem Telefonat an die Lead Table weiter.

Gesendet wird **nur** bei vollständiger, qualifizierter Bewerbung, als JSON
(`POST`, `Content-Type: application/json`). Der Endpunkt erlaubt CORS für
alle Origins (geprüft per Preflight) und verlangt Vor- und Nachname
getrennt (leerer Payload → `"Bitte Vor- und Nachnamen angeben."`).

Fehlerverhalten:
- Server antwortet mit Fehler (4xx/5xx) → Bewerber sieht den Hinweis mit
  `info@hero-hpi.de`, es wird **nicht** erneut gesendet (keine Dubletten).
- Gar keine Antwort lesbar (Netz/CORS) → genau ein zweiter Versuch als
  `no-cors`/`text/plain`.

Payload – **jedes Feld genau einmal**, Vor- und Nachname getrennt, **kein**
kombiniertes `name`/`fullname`/`vollstaendiger_name`. So im Browser
abgefangen (Beispiel mit einem nicht erfüllten Wunschkriterium):

```json
{
  "vorname": "Max",
  "nachname": "Mustermann",
  "telefon": "0151 23456789",
  "email": "max.mustermann@beispiel.de",
  "stelle": "Mechatroniker (m/w/d) für Automation, Anlagen- und Maschinenbau",
  "Qualifikation": "Abgeschlossene Ausbildung im Bereich Mechatronik, Elektrik, Elektronik oder Elektromechanik",
  "SPS-Programmierung": "Inklusive AWL (z. B. Siemens oder Codesys)",
  "Führerschein": "Klasse B vorhanden",
  "Erfahrung": "1 bis 3 Jahre in der SPS-Programmierung (Wunschkriterium 3+ Jahre nicht erfüllt)",
  "EPLAN": "Liest und erstellt Schaltpläne selbst",
  "datenschutz": "Ja (Einwilligung mit Absenden, Art. 6 Abs. 1 lit. a DSGVO)",
  "quelle": "Karriere-Landingpage HERO",
  "seite": "https://saviold.github.io/Hero-GmbH/"
}
```

**Warum die Antwortfelder so heißen:** Der Kompass übernimmt `vorname`,
`nachname`, `telefon`, `email` und `datenschutz` in seine eigenen Felder und
übergeht `quelle`, `seite` und `stelle` (die Stelle kommt aus dem Kompass).
Jedes weitere Feld zeigt er mit dem Feldnamen als Beschriftung und dem Wert
wörtlich an, in der Anrufliste und beim Kunden in der Lead Table. Technische
Namen wie `sps_awl` erschienen dort als „Sps awl“ bzw. „SPS_awl“. Deshalb:

- Feldnamen lesbar und kurz (höchstens drei Wörter): `Qualifikation`,
  `SPS-Programmierung`, `Führerschein`, `Erfahrung`, `EPLAN`
- Werte allein verständlich, ohne „: “ (der Kompass trennt Feld und Wert
  am Doppelpunkt) und nicht mit „Ja“/„Nein“ beginnend (sonst baut der
  Kompass daraus einen Satz)
- nicht erfülltes Wunschkriterium direkt am Wert:
  „(Wunschkriterium … nicht erfüllt)“, kein eigenes Sammelfeld
- kein `datum`: Den Eingang datiert der Kompass selbst.

Geprüft mit den Anzeige-Funktionen aus dem Kompass-Code (Anrufliste,
„Alle Formularangaben“, Weitergabe an die Lead Table):

| Feld | Wert |
|------|------|
| Stelle | *(Stellentitel im Kompass)* |
| Qualifikation | Abgeschlossene Ausbildung im Bereich Mechatronik, Elektrik, Elektronik oder Elektromechanik |
| SPS-Programmierung | Inklusive AWL (z. B. Siemens oder Codesys) |
| Führerschein | Klasse B vorhanden |
| Erfahrung | 1 bis 3 Jahre in der SPS-Programmierung (Wunschkriterium 3+ Jahre nicht erfüllt) |
| EPLAN | Liest und erstellt Schaltpläne selbst |

Testeinträge (11.12.2026, noch mit den alten Feldnamen), beide vom Endpunkt
mit `200 {"ok":true}` angenommen: „Testeintrag HERO-Karriereseite“ (über das
Formular) und „Testeintrag HERO-Kontrolle“ (direkt per `curl`). Name, Telefon
und E-Mail kamen laut Kompass je einmal im richtigen Feld an. Beide Einträge
löschen: Der Kompass schreibt neue Bewerber automatisch per WhatsApp an, und
die Testnummer gehört nicht uns.

## Bildmaterial

| Datei | Quelle | verwendet für |
|-------|--------|---------------|
| `hero-logo.png` | hero-hpi.de (Original-Logo, unverändert) | Topbar, Hero, Footer, JSON-LD |
| `website-schaltschrank-original.jpg` | hero-hpi.de (Techniker am Schaltschrank) | Original zum Hero-Foto |
| `hero.jpg` | Zuschnitt daraus, 1600 × 1200 | Hero-Hintergrund |
| `og.jpg` | Zuschnitt daraus, 1200 × 630 | Vorschaubild beim Teilen |
| `favicon.png`, `apple-touch-icon.png` | Website-Icon von hero-hpi.de | Browser-Tab, Homescreen |
| `website-cnc-halle.jpg` | hero-hpi.de (`cnc-maschine.jpg`, eigene Halle mit Mitarbeiter), auf 2400 px verkleinert | Creative Variante 2 |
| `website-montage.jpg` | hero-hpi.de (`Fotolia_79517917_M.jpg`, Monteur an der Montagelinie) | Creative Variante 3 |

Laut Impressum von hero-hpi.de stammen Teile der Website-Bilder von Fotolia.
Das gilt für das Schaltschrank-Foto (Variante 1) und das Montage-Foto
(Variante 3); die Halle ist ein eigenes Foto von HERO. Für die Creatives wurde
– wie abgesprochen – das Bildmaterial der Website verwendet.

## Meta-Creatives (Schritt 2)

**Anonym im Stil des Fachkräfte Kompass:** Farben, Schrift und Bausteine wie
auf der-fachkraefte-kompass.com (Nacht `#0F1B2D`, Hellblau `#7FA2F0`, Blau
`#2B59C3`, Plus Jakarta Sans ExtraBold, Kreisbahnen mit Punkt, Frage + Antwort
in der Überschrift, Foto mit versetztem Rahmen, dunkle „Treffer“-Karte, weiße
Karte, Häkchen-Zeile, hellblauer Button). **Kein HERO-Logo, kein Firmenname**,
nur Fotos von der HERO-Website, und zwar ohne Firmenschriftzug (das
Gebäudefoto mit Fassadenschild ist deshalb raus).

Jede Variante gibt einen eigenen Grund, sich zu bewerben:

| Variante | Überschrift | Grund | Foto |
|----------|-------------|-------|------|
| `v1-projekte` | Zu schade für reine Fehlersuche? Hier programmierst und startest du ganze Anlagen. | eigene Projekte, fast freie Hand, bis zur Projektleitung | Schaltschrank |
| `v2-zeit` | Urlaub wird ständig verschoben? Hier steht dein Urlaub fest. | flexible Arbeitszeiten, verlässlicher Urlaub | eigene Halle |
| `v3-leistung` | Mehr leisten, gleich verdienen? Hier wird Leistung bezahlt. | leistungsgerechte Vergütung, sicherer und moderner Arbeitsplatz | Montage |

Je Variante drei Formate (`creatives/creative-<variante>-<format>.png`):

| Format | Größe | Endung | Hinweis |
|--------|-------|--------|---------|
| Story / Reels | 1080 × 1920 (9:16) | `-9x16.png` | oben 250 px und unten 270 px ohne Text (Einblendungen von Meta) |
| Feed-Post | 1080 × 1350 (4:5) | `-4x5.png` | |
| Querformat | 1200 × 628 (1,91:1) | `-1200x628.png` | Feed quer, rechte Spalte, Audience Network |

Anzeigentexte: `creatives/werbetexte.md` (3 Varianten, ebenfalls anonym, zu
jedem Creative kombinierbar).

Neu rendern (Texte, Fotos, Ausschnitte stehen oben in der Datei):

```bash
node creatives/build.mjs
```

Das Skript prüft dabei, dass Bilder und Schrift geladen sind und kein Text aus
dem Format ragt oder abgeschnitten wird.

Facebook-Profilbild und -Titelbild (`creatives/facebook-*.png`) stammen noch
aus der ersten Runde mit HERO-Logo (Auftrag Schritt 2) und werden vom Skript
nicht mehr erzeugt.

## Noch zu prüfen

- Impressum- und Datenschutz-Links zeigen auf hero-hpi.de. Diese Seiten
  listen in der Seitenleiste auch andere Stellen – rechtlich ist die
  Verlinkung aber nötig.
- Analytics-Snippet am Seitenende (`analytics.laendle-digital.com`,
  `data-website-id="hero_gmbh"`) analog zur Referenzseite – ID bei Bedarf
  anpassen
