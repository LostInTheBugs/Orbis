# Belle-Rive

Huit habitants, trois maisons et un moulin. Sur cette île en pixel art, les familles grandissent pendant que vous aménagez les chemins, les cultures et le littoral.

![Le village de Belle-Rive au premier jour](Apercu.png)

## Lancement

Ouvrir `Belle-Rive.html` dans un navigateur récent. Le fichier contient le jeu complet et fonctionne hors connexion. Pour un hébergement statique, copier ce fichier sous le nom index.html dans le répertoire public de son choix. Les sauvegardes restent liées au navigateur et à l’adresse de la page. Il s’agit d’un jeu solo.

## Jouer

Cliquez sur un personnage puis sur Suivre. Pour arrêter le suivi, appuyez sur Échap. Le menu Belle-Rive explique les règles. Le journal indique le prochain objectif. Pour dépasser 12 habitants, construisez une quatrième maison. Si les vivres diminuent, ajoutez des champs. Les habitants empruntent des trajectoires simples et peuvent traverser les bâtiments.

## Développement

Les sources sont index.html, art.js et game.js. Ouvrir index.html pour essayer les modifications. La commande node build.cjs reconstruit le fichier autonome avec Node.js, sans dépendance. Pour les tests de navigateur, installer Playwright et disposer de Microsoft Edge puis lancer node check.cjs. Le test écrit Apercu.png.
