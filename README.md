# Orbis

Bienvenue à Belle-Rive, le premier village d’Orbis. Huit habitants, trois maisons et un moulin. Sur cette île en pixel art, les familles grandissent pendant que vous aménagez les chemins, les cultures et le littoral.

![Le village de Belle-Rive au premier jour](Apercu.png)

## Lancement

Ouvrir `Belle-Rive.html` dans un navigateur récent. Le fichier contient le jeu complet et fonctionne hors connexion. Pour un hébergement statique, copier ce fichier sous le nom index.html dans le répertoire public de son choix. Les sauvegardes restent liées au navigateur et à l’adresse de la page. Il s’agit d’un jeu solo.

## Jouer

Cliquez sur un personnage puis sur Suivre. Pour arrêter le suivi, appuyez sur Échap. Le menu Belle-Rive explique les règles. Le journal indique le prochain objectif. Pour dépasser 12 habitants, construisez une quatrième maison. Si les vivres diminuent, ajoutez des champs. Les habitants empruntent des trajectoires simples et peuvent traverser les bâtiments.

Le fichier conserve son nom d’origine pour que les joueurs puissent rouvrir leur partie locale au même emplacement.

## Coopération sur réseau local

Deux personnes peuvent gérer le même village. Chacune dispose de sa caméra et voit le curseur de l’autre. Les matériaux, le temps, la pause et la construction sont partagés.

### Sous Windows

1. Sur le PC qui héberge, lancer **Jouer-ensemble.cmd** avec Node.js 22 ou plus récent. Le lanceur peut aussi utiliser la version de Node fournie avec Codex.
2. Choisir **1** pour tester avec deux navigateurs sur ce PC, ou sélectionner l’adresse du réseau local commun aux joueurs.
3. Ouvrir le lien affiché et le transmettre à l’autre joueur. Le bouton **Coop** permet de le copier depuis le jeu.
4. Garder la fenêtre du serveur ouverte. Utiliser **Ctrl+C** pour arrêter le serveur. Au prochain lancement, le village sera restauré avec un nouveau lien.

### En ligne de commande

Dans le dossier du jeu, exécuter `node launcher.cjs` pour choisir l’interface ou `node server.cjs` pour écouter sur 127.0.0.1:8787. Les variables ORBIS_HOST et ORBIS_PORT permettent de préciser l’adresse et le port de server.cjs.

Le serveur tourne sans dépendance externe. Il conserve un monde dans `.orbis/village.json`, indépendamment des sauvegardes solo. Il enregistre après chaque commande et toutes les cinq secondes. Quand aucun navigateur ne donne signe de vie pendant cinq secondes, la simulation se met en pause.

**Limites de cette version.** Réserver ce serveur HTTP à un réseau privé de confiance. Quiconque possède le lien peut modifier le village, y compris retirer des bâtiments. Éviter la redirection de port sur Internet. Le jeu public reste en solo. Les comptes individuels, la fédération et les échanges entre serveurs restent à développer.

## Développement

Le moteur commun se trouve dans `engine.js`. Le rendu et les commandes utilisent `art.js` et `game.js`. Le client coopératif `online.js` envoie ses actions au serveur qui applique les règles et renvoie le nouvel état.

- Ouvrir `index.html` pour tester les sources en solo.
- Exécuter `node build.cjs` pour régénérer `Belle-Rive.html` après toute modification du client ou du moteur, avant de relancer le serveur.
- Exécuter `node --test simulation.test.cjs` pour vérifier la simulation, les conflits de construction et les sauvegardes.
- Avec Playwright et Microsoft Edge installés, exécuter `node check.cjs` puis `node check-coop.cjs` pour tester les deux modes en navigateur.
