# Orbis

Bienvenue à Belle-Rive, le premier village d’Orbis. Huit habitants, trois maisons et un moulin. Sur cette île en pixel art, les familles grandissent pendant que vous aménagez les chemins, les cultures et le littoral.

![Le village de Belle-Rive au premier jour](Apercu.png)

## Lancement

Ouvrir `Belle-Rive.html` dans un navigateur récent. Le fichier contient le jeu complet et fonctionne hors connexion. Pour un hébergement statique, copier ce fichier sous le nom index.html dans le répertoire public de son choix. Les sauvegardes restent liées au navigateur et à l’adresse de la page. Il s’agit d’un jeu solo.

## Jouer

Cliquez sur un personnage puis sur Suivre. Pour arrêter le suivi, appuyez sur Échap. Le menu Belle-Rive explique les règles. Le journal indique le prochain objectif. Pour dépasser 12 habitants, construisez une quatrième maison. Si les vivres diminuent, ajoutez des champs. Les habitants empruntent des trajectoires simples et peuvent traverser les bâtiments.

Le fichier conserve son nom d’origine pour que les joueurs puissent rouvrir leur partie locale au même emplacement.

## Vers le multijoueur

Le prototype actuel fonctionne en solo. L’objectif est que chaque joueur puisse héberger un monde, y inviter des amis et choisir les autres mondes avec lesquels échanger. Le jeu local restera indépendant du réseau.

1. **Isoler la simulation.** Séparer les décisions des habitants, le temps et les ressources du rendu graphique. Vérifier que les mêmes actions avec la même graine produisent le même village.
2. **Jouer à plusieurs sur un serveur.** Le serveur valide les actions et sauvegarde le monde. Premier test à deux joueurs avec une construction simultanée et une reconnexion.
3. **Relier deux serveurs volontaires.** Commencer par un échange de marchandises entre deux ports. Une coupure suivie d’une nouvelle tentative ne doit ni doubler la livraison ni faire disparaître la cargaison.

La première piste est une fédération sans blockchain, sans monnaie obligatoire et sans frais de transaction imposés par le jeu. Chaque hébergeur prend en charge ses propres ressources. La reprise d’un monde sur un autre serveur reste à étudier.

## Développement

Les sources sont index.html, art.js et game.js. Ouvrir index.html pour essayer les modifications. La commande node build.cjs reconstruit le fichier autonome avec Node.js, sans dépendance. Pour les tests de navigateur, installer Playwright et disposer de Microsoft Edge puis lancer node check.cjs. Le test écrit Apercu.png.
