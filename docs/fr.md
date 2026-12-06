# Petsafe Smart Feed

Pilotez vos distributeurs de croquettes PetSafe Smart Feed depuis Gladys.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le magasin des intégrations externes.
2. Cherchez **Petsafe Smart Feed** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur.

## Configuration

L'intégration passe uniquement par le cloud PetSafe (pas d'accès local). Elle ne stocke pas votre mot de passe : il lui faut l'**identifiant client Cognito** de l'application PetSafe et un **jeton de rafraîchissement** de votre compte, obtenus une fois en vous connectant au service d'authentification de PetSafe (code reçu par e-mail) avec un outil Cognito. Renseignez les deux champs, éventuellement le nombre de portions par repas (1 portion = 1/8 de tasse) et l'intervalle de rafraîchissement, puis enregistrez. Le bouton **Tester la connexion PetSafe** vérifie le tout.

> Les points d'accès du cloud ne sont pas documentés par PetSafe : ils ont été écrits d'après le client communautaire de l'intégration Home Assistant, sans test sur un vrai compte. Signalez toute différence.

## Utilisation

Chaque distributeur de votre compte devient un appareil avec un bouton **Feed** (distribue les portions configurées), un interrupteur **Slow feed** (distribution lente) et un capteur **Food level** (le distributeur indique seulement plein, bas ou vide : 100 %, 25 % ou 0 %).

## Scènes et tableaux de bord

- Déclencheur **Croquettes bientôt épuisées** : émis une fois quand un distributeur passe de plein à bas ou vide (filtres : distributeur, niveau).
- Action **Nourrir l'animal** : distribue un repas (distributeur, portions) ; sorties `dispensed` et `portions`.
- Action **Rafraîchir les distributeurs** : relit le cloud ; sortie `feeders`.
- Widget **Distributeurs** : niveau de chaque distributeur et bouton pour nourrir (4 distributeurs au plus).

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez un ticket sur le [dépôt GitHub](https://github.com/gboulvin/gladys-petsafe-smart-feed/issues).
