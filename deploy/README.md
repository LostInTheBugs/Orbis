# Orbis Online sur Linux

Le service tourne sous un compte dédié et écoute sur 127.0.0.1 uniquement. Nginx publie le jeu en HTTPS. Les données et les secrets restent hors de la racine du site. Pour un serveur neuf, toute inscription nécessite un code et attribue une île personnelle, avec 16 places et une archive toutes les 30 minutes. Les invités reçoivent le rôle choisi dans l’une des deux administrations. Les réglages d’un monde existant sont conservés. Le village partagé devient le port commun. Les anciennes inscriptions libres non bannies avec rôle visiteur hors liste blanche deviennent joueurs sur leur île. Les invitations en lecture seule gardent leur rôle.

## Première installation

Sur un serveur Linux avec systemd, Nginx déjà configuré en HTTPS, curl, tar, flock et Node.js 22 ou plus récent dans /usr/bin/node ou /opt/orbis/runtime/bin/node (prioritaire), décompresser l’archive de confiance dans un dossier privé ou utiliser une copie vérifiée du dépôt. Vérifier que le compte de service orbis et le port 8787 sont libres. Depuis la racine du projet, lancer la commande suivante en adaptant le domaine.

    sudo bash deploy/install.sh https://orbis.cloudfr.net

Le script installe le service, démarre le moteur et vérifie les routes sur la boucle locale. Il laisse le site Nginx existant intact. La configuration est dans /etc/orbis/server.env, la version active dans /opt/orbis/current et les données dans /var/lib/orbis.

Sauvegarder le fichier de configuration du site hors des dossiers inclus par Nginx. Dans le bloc HTTPS du domaine, remplacer la section statique location / par cette ligne en conservant les certificats et les règles de renouvellement.

    include /opt/orbis/current/orbis.nginx.conf;

Conserver la redirection de HTTP vers HTTPS. Si le site utilise Cloudflare, utiliser le chiffrement complet strict vers l’origine et désactiver la mise en cache des pages dynamiques. Le proxy doit écraser X-Real-IP avec l’adresse du pair qu’il a vérifiée. Sans restauration de l’IP réelle par le proxy, la limite de connexions est mutualisée pour les visiteurs derrière un même relais.

    sudo nginx -t && sudo systemctl reload nginx
    curl -fsS https://orbis.cloudfr.net/info
    curl -fsS https://orbis.cloudfr.net/v1/servers

Vérifier aussi /, /solo, /coop, /atlas, /nexus et /monde. Pour rendre le site statique à nouveau, rétablir la configuration Nginx précédente, tester puis recharger. Le fichier index.html d’origine reste disponible pour ce retour en arrière.

## Administration

Le serveur gère une instance de monde (le port et ses îles). Les deux administrations peuvent créer des codes à usage unique sans plafond de création, dans **Communauté et accès**. Le mode public ne dispense jamais du code à l’inscription.

- La clé de /nexus gère les réglages techniques et Atlas.
- La clé de /monde gère la simulation, la restauration et les comptes. Utiliser sudo cat /var/lib/orbis/monde.key dans un terminal privé pour la première connexion. Attribuer ensuite le rôle Admin du monde à un compte existant permet de gérer le monde depuis sa session de jeu. Ce rôle ne donne aucun droit dans Nexus.
- Conserver /var/lib/orbis/invitations.key avec les sauvegardes des comptes. Sa perte invalide les codes personnels. Les administrateurs système pouvant lire le disque ont accès aux deux clés. La séparation des droits concerne l’application.

Consulter la clé de Nexus sur le serveur avec sudo cat /var/lib/orbis/nexus.key dans un terminal privé. La saisir sur /nexus en HTTPS. Un rechargement ferme la session de la page. Pour révoquer cette clé, arrêter le service, déplacer ce fichier vers une sauvegarde privée puis redémarrer. Les invitations publiques pointent vers le domaine configuré. Le mode autonome coupe les connexions au monde partagé. Nexus reste joignable pour repasser en privé ou public.

Atlas inclut le monde local quand il est public. Pour autoriser d’autres hébergeurs de confiance à publier, leur remettre séparément le lien du domaine suivi de /# puis du contenu de /var/lib/orbis/atlas.key. Cette clé permet les annonces, pas la gestion du village. Les visiteurs consultent simplement /atlas. Ne jamais déposer les fichiers de clés dans le dépôt ou le répertoire web.

## Mise à jour

Depuis une copie Git propre et authentifiée du dépôt privé, exécuter git pull --ff-only origin main, examiner la version puis lancer sudo bash deploy/install.sh. Il est aussi possible de transférer une archive du nouveau code. Le service ne réclame aucun identifiant GitHub. Les mises à jour restent manuelles. Les comptes connectés devront se reconnecter.

Le script arrête le moteur, archive les données dans /var/backups/orbis et bascule le lien current. Si les contrôles HTTP locaux échouent pendant une mise à jour, il tente de relancer la version précédente avec sa copie de données. Le premier déploiement n’a aucune version de secours. Vérifier systemctl status orbis et journalctl -u orbis en cas d’erreur. Conserver une copie privée hors machine des données, des secrets et de /etc/orbis/server.env. Les archives de déploiement contiennent les secrets et doivent rester protégées. Prévoir leur rotation.

## Custos · exploitation Linux

Pour une première installation, lancer **bash deploy/setup.sh** depuis le dépôt sur une machine disposant des prérequis ci-dessus. L’assistant vérifie l’adresse et demande confirmation avant l’installation. Configurer le site Nginx et le certificat HTTPS comme indiqué plus haut, puis ouvrir **Nexus → Configurer un nœud**. Ne jamais publier les fichiers de /var/lib/orbis.

### Déploiement séquentiel

Depuis une copie Git à jour sur un poste Linux, utiliser Git, Node.js, SSH, SCP et sha256sum. Vérifier les clés d’hôte SSH au préalable. Le compte d’exploitation doit pouvoir lancer le script d’installation avec sudo sans interaction. La version distribuée est celle du commit HEAD. L’ordre des noms détermine l’ordre des redémarrages. Terminer par le coordinateur.

    bash deploy/fleet.sh --check orbis-nord orbis-centre
    bash deploy/fleet.sh --apply orbis-nord orbis-centre

Le précontrôle interroge chaque service, refuse un changement de protocole ou de format et refuse les rétrogradations. L’application vérifie l’archive, compare la configuration du proxy, sauvegarde les données avant chaque redémarrage et vérifie la version installée. Une erreur arrête la suite du lot. Les machines déjà mises à jour restent sur leur nouvelle version. Après la mise à jour du coordinateur, annoncer la cible dans **Nexus → Foedus → Versions et mises à jour** pour identifier les membres restants. La campagne ne transmet aucune clé SSH ni commande à exécuter.

### Récupération du coordinateur

Le membre autorisé conserve la dernière copie reçue dans custos-replica.gz et, après déclenchement du secours, la branche isolée dans custos-recovery.gz. L’arrêt du partage conserve ces fichiers. Avant toute remise en service, isoler l’ancien coordinateur et suspendre les échanges. Comparer les dates de copie et les passages confirmés depuis la sauvegarde. Ne jamais exécuter deux coordinateurs actifs avec la même identité.

Depuis une copie du dépôt de même version, exporter vers un **nouveau** fichier privé en remplaçant IDENTIFIANT par l’UUID du monde source.

    node deploy/recover.cjs /var/lib/orbis/custos-recovery.gz IDENTIFIANT ./village-reprise.json

Pour reprendre le dernier état reçu sans simulation supplémentaire, utiliser custos-replica.gz. L’outil vérifie l’identité, la compatibilité et le format du monde puis refuse d’écraser un fichier existant. Tester l’export hors réseau avec les données du coordinateur d’origine avant toute substitution de village.json, service arrêté. Récupérer séparément les comptes, les paramètres et les clés du coordinateur depuis sa sauvegarde système. Une copie Custos seule ne permet pas de reconnecter les comptes. En cas d’écart sur les passages entre serveurs, conserver les deux branches pour rapprochement avant de réactiver Foedus.
