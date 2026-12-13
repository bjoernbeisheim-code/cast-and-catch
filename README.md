# CAST & CATCH – Offline-PWA Prototyp 0.3

## Was enthalten ist
- Offline-fähige App-Oberfläche (Service Worker)
- Fang-Erfassung: Fischart, Länge, Gewicht, Köder, Foto, Zeit, GPS, Notizen
- Lokale Speicherung im Browser auf dem iPhone
- Übersicht, Fangliste, Fischartenstatistik, persönliche Rekorde, Top-Köder nach Fanganzahl
- JSON-Export und -Import zur eigenen Datensicherung
- Outdoor-Farbschema, automatische Hell-/Dunkelanpassung

## Installation auf dem iPhone
Eine PWA benötigt eine HTTPS-Adresse. Kostenlose Möglichkeit:
1. Ein kostenloses GitHub-Konto anlegen.
2. Ein neues öffentliches Repository namens `cast-and-catch` erstellen.
3. Den Inhalt dieses Ordners hochladen (Dateien direkt ins Stammverzeichnis).
4. Unter Repository `Settings > Pages` GitHub Pages aktivieren (Deploy from branch, `main`, `/root`).
5. Die angezeigte HTTPS-Adresse in Safari auf dem iPhone öffnen.
6. Teilen > Zum Home-Bildschirm.

Nach dem ersten vollständigen Laden wird die App-Oberfläche offline verfügbar. Einmal online öffnen und kurz warten, bis der Service Worker installiert ist.

## Grenzen dieser Version – ehrlich
- Dies ist eine Web-App, keine native App aus dem App Store.
- Fangdaten und Fotos werden lokal im Safari-Speicher gehalten. Browserdaten löschen oder Speicherbereinigung kann sie entfernen. Regelmäßig JSON-Backups exportieren.
- GPS funktioniert nur mit erteilter Standortfreigabe und typischerweise bei HTTPS. Im Hintergrund wird kein GPS-Tracking durchgeführt.
- Wetterdaten werden noch nicht abgerufen.
- Die Kartenansicht speichert Fangkoordinaten offline; eine echte Kartenkachelansicht ist noch nicht integriert. Online können Spots auf OpenStreetMap geöffnet werden. Keine Offline-Kartenkacheln.
- Keine automatische iCloud-Synchronisierung oder Gruppenfunktion.
- Keine Gewässer-/Sessions- und Köderstammdatenverwaltung in 0.2.
- Fotos werden zur Platzersparnis auf ca. 1500 px und JPEG komprimiert.
- Keine Servergebühren für die App-Logik; GitHub Pages ist ein externer kostenloser Hosting-Dienst nach dessen Bedingungen.


## Branding 0.3

Die App heißt jetzt **CAST & CATCH**. Das neue App-Icon und das dunkle Outdoor-Design verwenden Waldgrün, Anthrazit und helle Grünakzente. Das Startseitenmotiv wird lokal mit ausgeliefert und ist daher auch offline verfügbar.
