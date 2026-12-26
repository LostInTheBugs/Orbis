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

Le serveur tourne sans dépendance externe. Il conserve un monde dans `.orbis/village.json`, indépendamment des sauvegardes solo. Il enregistre après chaque commande et toutes les cinq secondes. Par défaut, quand aucun navigateur ne donne signe de vie pendant cinq secondes, la simulation se met en pause.

**Limites de cette version.** Réserver ce serveur HTTP à un réseau privé de confiance. Quiconque possède le lien peut modifier le village, y compris retirer des bâtiments. Éviter la redirection de port sur Internet. Le jeu public reste en solo. Les comptes individuels, la fédération et les échanges entre serveurs restent à développer.

## Orbis Nexus 0.3.0

![Tableau de bord local](Nexus.png)

Au lancement, le terminal affiche deux liens. Transmettre uniquement le lien de coopération. Ouvrir le lien **Orbis Nexus** sur le PC hôte et le garder privé. Les deux liens sont renouvelés à chaque démarrage.

- La carte se rafraîchit toutes les trois secondes. Le bouton Jouer ouvre une session dans un autre onglet.
- Définir le nom du serveur, sa capacité de 1 à 16 joueurs et le fonctionnement en l’absence de joueurs. Les réglages sont conservés dans `.orbis/nexus.json`. Activer **Continuer sans joueurs** permet aux habitants de vieillir même lorsque tout le monde est déconnecté. Une partie mise en pause reste arrêtée.
- Les archives de `.orbis/archives/` complètent la sauvegarde courante. L’intervalle par défaut est de 30 minutes. Les 24 dernières archives automatiques sont conservées. Les archives manuelles et les copies précédant une restauration ne sont pas purgées automatiquement.
- Pour restaurer, fermer les onglets de jeu, attendre cinq secondes puis choisir une archive. Le serveur préserve une copie de la partie remplacée. Les réglages du serveur restent inchangés. Pour se protéger contre la perte du disque, copier aussi le dossier `.orbis` sur un autre support après arrêt du serveur.
- **Vérifier la version** compare `version.json` à celui de la branche main. Git doit être installé et connecté au dépôt privé. La vérification récupère la branche dans une référence Git locale distincte, sans changer les fichiers de travail. Elle compare les numéros de version publiés, pas les commits individuels.
- Pour mettre à jour une copie Git propre de main, créer une archive, arrêter le serveur, conserver une copie du dossier de données et lire les notes de migration. Exécuter `git pull --ff-only origin main` puis relancer le serveur. Il n’y a pas d’installation automatique.

## Développement

Le moteur commun se trouve dans `engine.js`. Le rendu et les commandes utilisent `art.js` avec `render.js` et `game.js`. Le client coopératif `online.js` envoie ses actions au serveur qui applique les règles et renvoie le nouvel état.

- Ouvrir `index.html` pour tester les sources en solo.
- Exécuter `node build.cjs` pour régénérer `Belle-Rive.html` après toute modification du client ou du moteur, avant de relancer le serveur.
- Exécuter `node --test simulation.test.cjs nexus.test.cjs` pour vérifier la simulation, les conflits de construction et les sauvegardes.
- Avec Playwright et Microsoft Edge installés, exécuter `node check.cjs`, `node check-coop.cjs` et `node check-nexus.cjs` pour tester les deux modes et l’administration en navigateur.
