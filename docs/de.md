# Petsafe Smart Feed

Steuern Sie Ihre PetSafe Smart Feed Futterautomaten von Gladys aus.

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **Petsafe Smart Feed** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist.

## Konfiguration

Die Integration arbeitet nur über die PetSafe-Cloud (kein lokaler Zugriff). Ihr Passwort wird nicht gespeichert: benötigt werden die **Cognito-Client-ID** der PetSafe-App und ein **Refresh-Token** Ihres Kontos, die Sie einmalig mit einem Cognito-Werkzeug über den Authentifizierungsdienst von PetSafe (Code per E-Mail) erhalten. Tragen Sie beide Felder ein, optional die Portionen pro Mahlzeit (1 Portion = 1/8 Tasse) und das Aktualisierungsintervall, und speichern Sie. Mit **PetSafe-Verbindung testen** prüfen Sie alles.

> Die Cloud-Endpunkte sind von PetSafe nicht dokumentiert: sie wurden nach dem Community-Client der Home-Assistant-Integration geschrieben und nicht mit einem echten Konto geprüft. Bitte melden Sie Abweichungen.

## Verwendung

Jeder Futterautomat Ihres Kontos wird zu einem Gerät mit einer Taste **Feed** (gibt die eingestellten Portionen aus), einem Schalter **Slow feed** und einem Sensor **Food level** (der Automat meldet nur voll, niedrig oder leer: 100 %, 25 % oder 0 %).

## Szenen und Dashboards

- Auslöser **Futter wird knapp**: einmal ausgelöst, wenn ein Automat von voll auf niedrig oder leer wechselt (Filter: Automat, Stand).
- Aktion **Tier füttern**: gibt eine Mahlzeit aus (Automat, Portionen); Ausgaben `dispensed` und `portions`.
- Aktion **Futterautomaten aktualisieren**: liest die Cloud erneut; Ausgabe `feeders`.
- Widget **Futterautomaten**: Futterstand jedes Automaten und Taste zum Füttern (höchstens 4 Automaten).

## Hilfe

Fragen oder Probleme? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-petsafe-smart-feed/issues).
