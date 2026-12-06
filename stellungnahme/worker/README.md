# Bewertungsdienst für die Stellungnahme

Die GitHub-Pages-Seite sendet den Aufsatz nur nach Zustimmung an diesen Cloudflare Worker. Der Worker ruft die OpenAI API auf, prüft die Teilpunktgrenzen und sendet die begründete Rückmeldung an die Seite zurück. `store: false` ist gesetzt; die Anwendung speichert selbst keine Texte. Die 2 Formpunkte bleiben zur Beurteilung am Original offen.

## Einrichtung

1. Cloudflare-Konto und OpenAI-API-Projekt mit aktivierter Abrechnung bereithalten. API-Nutzung kann Kosten verursachen.
2. Im Verzeichnis `stellungnahme/worker` mit Wrangler anmelden und die Secrets `OPENAI_API_KEY` und `ASSESSMENT_ACCESS_CODE` als Cloudflare-Worker-Secrets setzen. Den Schlüssel **nie** in GitHub, in HTML oder im Browser ablegen. Ein Klassen-Code ist eine Zugangshürde, kein vollständiger Missbrauchsschutz.
3. Worker mit `npx wrangler deploy` veröffentlichen. Danach die ausgegebene HTTPS-Adresse mit `/assess` auf der GitHub-Seite bei „Adresse des Bewertungsdienstes“ eingeben; den Schülerinnen und Schülern nur den Klassen-Code mitteilen. Für die spätere Nutzung ohne manuelle URL-Eingabe kann die Worker-Adresse nach erfolgreichem Test fest im HTML hinterlegt werden.
4. Vor dem Einsatz ein Kostenlimit oder Kontingent im Anbieter-Konto setzen. Der Worker begrenzt Anfragen pro IP auf fünf pro Minute. Der öffentlich erreichbare Endpunkt lässt sich bei Weitergabe des Codes dennoch missbrauchen, etwa über mehrere IP-Adressen.

`GET /health` meldet, ob beide Secrets vorhanden sind, aber nie ihre Werte. `POST /assess` akzeptiert ausschließlich die GitHub-Pages-Herkunft `https://nikokapp-sys.github.io` und den Header `X-Class-Code`. Für andere GitHub-Namen muss die Konstante `ORIGIN` im Worker angepasst werden.

Die Referenznotizen zu M5 und die Zahlen aus M6 stehen im Worker. Sie ersetzen keinen vollständigen Originaltext für die Prüfung direkter Zitate. Bei einer anderen Aufgabenstellung ohne Materialauszüge bleibt der Hauptteil ohne Punkte. Bei unkorrigiertem Diktat bleibt Rechtschreibung/Zeichensetzung offen.
