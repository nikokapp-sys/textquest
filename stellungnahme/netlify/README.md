# Netlify-Bewertungsdienst

Dieses Verzeichnis enthält die Netlify Function für die veröffentlichte GitHub-Pages-Anwendung. Netlify AI Gateway liefert auf einem aktuellen Credit-basierten Tarif `OPENAI_API_KEY` und `OPENAI_BASE_URL` an die Function; ein persönlicher OpenAI-Schlüssel ist nicht nötig. Der 40-Punkte-Bogen und die Materialnotizen liegen im gemeinsamen Bewertungsmodul `../worker/assessment.mjs`. Die 2 Formpunkte bleiben zur Beurteilung am Original offen.

## Einrichtung

1. In Netlify mit GitHub anmelden und **Import an existing project** wählen. Nur Zugriff auf das Repository `nikokapp-sys/textquest` gewähren. Branch `main`; Basisverzeichnis leer lassen. Die `netlify.toml` im Repository legt Publish- und Functions-Verzeichnis fest; veröffentlicht wird nur eine kleine Infoseite neben der Function.
2. Unter den Environment variables des Netlify-Projekts das Secret `ASSESSMENT_ACCESS_CODE` als langen, nicht öffentlichen Klassen-Code setzen. Den Wert weder in GitHub noch in der GitHub-Seite fest eintragen. Danach den Production Deploy starten beziehungsweise erneut auslösen, sodass die Variable im Laufzeitdienst verfügbar ist.
3. Im Netlify-Deploy-Log prüfen, ob die Function `/assess` und ihre Rate-Limit-Regel veröffentlicht wurden. Die AI Gateway-Umgebungsvariablen stehen erst nach einem Production Deploy zur Verfügung.
4. Die ausgegebene HTTPS-Domain mit `/assess` in der GitHub-Seite beim Feld „Adresse des Bewertungsdienstes“ eintragen. Nach einem echten Beispieltest kann diese Adresse im HTML als Vorgabe gesetzt werden. Der Klassen-Code wird den Lernenden separat mitgeteilt.

Der Code prüft die erlaubte GitHub-Origin und den Klassen-Code. Die Netlify-Regel begrenzt auf 12 Requests pro Minute und IP (ein Browser-Aufruf kann durch CORS-Prüfung zwei Requests auslösen); Netlify kann Grenzüberschreitungen mit kurzer Verzögerung durchsetzen. Der Dienst speichert Aufsätze nicht selbst; die Anfrage an das Modell setzt `store: false`. Die Texte werden zur Auswertung über Netlify AI Gateway an den KI-Anbieter übertragen. Keine Klarnamen eingeben. Die Free-Stufe hat ein monatliches Guthaben mit harter Grenze; tatsächliche Verfügbarkeit und Kosten im Netlify-Konto prüfen.
