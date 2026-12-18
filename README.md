# HQ Unternehmensdigitalisierung · Website

Website mit KI-Agenten-Katalog (100 Detailseiten), gemeinsamer Auswahl und Anfrageweg.
Next.js 16 liefert die Seite aus und nimmt Anfragen serverseitig an.

## Aufbau

| Pfad | Inhalt |
| --- | --- |
| `public/index.html`, `public/js/`, `public/css/` | Die Website (Hash-Routing, GSAP ScrollTrigger und Lenis, Reduced-Motion-Fallback) |
| `public/js/config.js` | Alle Marken-, Kontakt- und Impressumsangaben an einer Stelle |
| `public/fonts/` | Lokal gehostete Schriften (Inter, Space Grotesk, Newsreader, OFL) |
| `public/media/` | Fotos (WebP), Glow und Silhouette des Voice-Heros |
| `app/api/anfrage/route.ts` | Anfrage-Endpunkt |
| `lib/` | Prüfung, Speicherung, Mailversand, Ratenbegrenzung, kanonischer Katalog |
| `tests/` | `node --test` für Daten und API |

## Lokal starten

```bash
npm install
cp .env.example .env.local   # optional, ohne SMTP läuft der Testmodus
npm run dev                  # http://localhost:3000
```

## Anfrageweg

`POST /api/anfrage` mit `{ mode, ids, wd, data, website2, key }`.

1. Honeypot `website2`: ausgefüllt → stille Erfolgsantwort, nichts wird gespeichert.
2. Ratenbegrenzung: 5 Anfragen pro 10 Minuten und IP (im Speicher, eine Instanz).
3. Idempotenz: `key` vom Browser. Derselbe Schlüssel liefert dieselbe Referenz, keine Doppelanfrage.
4. Prüfung: Pflichtfelder wie im Formular, Längenlimits, nur gültige Agenten-IDs (werden kanonisiert und sortiert).
5. Speicherung: `data/anfragen.jsonl` (oder `DATA_DIR`). Scheitert sie, gibt es 503 und die Eingaben bleiben im Browser.
6. E-Mail: Benachrichtigung ans Team mit 3 Versuchen, Status in `data/mail-status.jsonl`.
   Eingangsbestätigung an die anfragende Person nur bei Kontaktweg E-Mail und ohne Inhalte der Anfrage.
   Ohne SMTP-Daten entsteht stattdessen `data/mail-vorschau/<Referenz>.txt`.

## E-Mail einrichten

In `.env.local` bzw. in den Umgebungsvariablen des Hostings setzen: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_TO`.
Für Yahoo Mail: `smtp.mail.yahoo.com`, Port `465`, ein App-Passwort aus den Yahoo-Kontoeinstellungen (nicht das normale Passwort).

## Tests

```bash
npm test                                    # Datentests
npm run build && npm start                  # Server starten, dann:
BASE_URL=http://localhost:3000 npm test     # zusätzlich API-Tests
npm run typecheck
```

## Hosting

Der Speicher ist eine Datei. Auf Hosts mit flüchtigem Dateisystem (z. B. Vercel) gehen Anfragen dort verloren.
Dann entweder `DATA_DIR` auf ein dauerhaftes Volume legen (z. B. Railway, Render, eigener Server)
oder `lib/store.ts` gegen eine Datenbank tauschen. Die E-Mail an das Team kommt in jedem Fall an.

## Vercel einrichten

1. Auf vercel.com mit GitHub anmelden.
2. Add New → Project → dieses Repository importieren. Framework „Next.js“ wird erkannt, nichts ändern.
3. Vor „Deploy“ unter Environment Variables die SMTP-Variablen aus „E-Mail einrichten“ eintragen.
4. Deploy. Die Adresse steht danach im Dashboard, eine eigene Domain kommt unter Settings → Domains dazu.

Auf Vercel ist nur `/tmp` beschreibbar und flüchtig. Darum zählt eine Anfrage dort erst als angekommen,
wenn die E-Mail versendet wurde. Ohne SMTP-Daten zeigt das Formular einen Fehler mit der Telefonnummer, statt Anfragen zu verlieren.

## Railway einrichten (Alternative mit dauerhaftem Speicher)

1. Auf railway.com mit GitHub anmelden, Hobby-Plan wählen.
2. New Project → Deploy from GitHub repo → dieses Repository.
3. Im Service: Settings → Region in Europa wählen.
4. Rechtsklick auf den Service → Attach Volume, Mount Path `/data`.
5. Variables: `DATA_DIR=/data` sowie die SMTP-Variablen aus „E-Mail einrichten“.
6. Settings → Networking → Generate Domain (später eigene Domain unter Custom Domain).

`railway.json` legt Build, Start und Healthcheck fest. Jeder Push auf `main` wird automatisch ausgerollt.

## Vor dem Livegang offen

- Impressum: Kleinunternehmerregelung nach § 19 UStG ist eingetragen (`impressum.kleinunternehmer` in `config.js`).
- Rechtliche Prüfung von Impressum und Datenschutz.
- SMTP-Zugangsdaten setzen und eine Testanfrage schicken.
- Domain in `config.js` eintragen.
