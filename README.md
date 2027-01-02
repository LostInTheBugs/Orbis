<img src="Orbis.png" alt="Emblème d’Orbis" width="160">

# Orbis

[Guide de jeu](GUIDE.md) · [Historique complet des versions](HISTORIQUE.md) · [Feuille de route](HISTORIQUE.md#feuille-de-route)

Bienvenue à Belle-Rive, le premier village d’Orbis. Huit habitants, trois maisons et un moulin. Sur cette île en pixel art, les familles grandissent pendant que vous aménagez les chemins, les cultures et le littoral.

![Le village de Belle-Rive au premier jour](Apercu.png)

## Peregrinatio 0.58.0 · Circuits touristiques, guides et carnets de voyage

Dans **Menu du village → Séjours → Circuits**, découvrez les promenades proposées par les hôteliers de l’île. La carte relie les étapes dans l’ordre de visite. Votre personnage suit le terrain pour les rejoindre.

![Le carnet de Lison après deux étapes de la promenade des arts](Peregrinatio.png)

### Suivre un circuit

Incarnez un adulte et choisissez **Commencer la visite**. La visite est gratuite et ne demande aucune réservation. Ouvrez **Carnet** et rejoignez le premier lieu. Les étapes suivantes sont accessibles directement dans les actions du personnage. Chaque entrée dans le bon établissement ajoute un tampon daté. Vous pouvez faire une pause et reprendre après une sauvegarde. Les douze dernières visites terminées restent dans le carnet du personnage.

Un personnage suit un seul circuit à la fois. Si une étape disparaît, utilisez **Quitter la visite** pour abandonner le parcours. L’hôtelier peut publier une nouvelle version sans changer l’ordre des visites en cours.

### Recevoir des voyageurs

Prenez la direction d’une auberge ou d’un hôtel dans **Séjours**. Dans **Circuits**, nommez votre parcours et sélectionnez deux à cinq lieux différents et accessibles. Par exemple, reliez le moulin, le musée, le marché et le théâtre. Chaque établissement propose un seul circuit à la fois.

Engagez un guide pour six pièces et trois jours. À leur arrivée, les nouveaux voyageurs d’Hospitium bénéficient du circuit si le guide est disponible. Un fanion indique les voyageurs en visite sur la carte. Le guide organise le parcours sans se déplacer avec eux. Les visiteurs peuvent acheter des produits et manger aux étapes commerciales. Une visite terminée rapporte jusqu’à trois pièces selon le budget restant du voyageur et améliore son avis. Le registre conserve les huit dernières excursions terminées et le total des pourboires, inclus dans les recettes de l’établissement.

## Hospitium 0.57.1 · Renouvellement des générations

Dans **Administration du monde → Population et activité**, comparez les effectifs et les rythmes de chaque serveur. Une alerte signale les différences de durée du jour ou de vieillissement. Les réglages restent propres à chaque serveur.

Le premier recensement après la mise à jour affiche pour l’île sélectionnée les naissances, décès et arrivées du continent. Les transferts entre îles sont distincts. Le total fédéré additionne les serveurs en ligne.

Les PNJ qui atteignent leur fin de vie, voyagent ou sont en détention ne forment plus de nouveau couple automatiquement. Les couples existants et la généalogie sont conservés. Quand les décès dépassent les naissances et que le quota de naissances de l’âge en cours reste disponible, un adulte peut rejoindre le village après les naissances. Il faut un moral de 70 ou plus, un vivre par habitant et douze de réserve, un logement et une place sous le plafond. La règle de secours des villages sans couple reste en vigueur. Les deux règles réunies accueillent au plus un adulte du continent par jour.

## Hospitium 0.57.0 · Auberges, chambres personnalisées et séjours de voyageurs

Dans **Menu du village → Séjours**, consultez les établissements de votre île. Incarnez un adulte pour réserver ou prendre la direction d’un bâtiment libre. Sur la carte, cliquez sur le **H** de l’établissement.

![Chambre d’hôtel aménagée avec les meubles d’Officina](Hospitium.png)

- **Ouvrir** coûte 18 pièces pour deux chambres en auberge ou quatre à l’hôtel. Chaque propriétaire gère un seul établissement. Dans **Chambres**, choisissez le nom, la couleur et le prix de chaque chambre libre, de 2 à 12 pièces par nuit. Le lit est fourni. Ajoutez jusqu’à cinq meubles différents d’Officina. Chaque meuble reste réservé dans votre stock jusqu’au retrait.
- **Réserver** débite immédiatement une à cinq nuits. Un seul séjour est possible à la fois. Rejoignez votre chambre depuis Séjours pour vous reposer une fois par jour. Chaque nuit rend de l’énergie selon le confort. Au départ, évaluez votre dernier séjour de une à cinq étoiles.
- **Service** propose deux contrats de trois jours à six pièces chacun. La réception garde l’accueil ouvert en votre absence. L’entretien prépare les chambres après le départ des clients. Sans employé, nettoyez pour quatre points d’énergie. Un plat de Culina ajouté au buffet fournit trois petits-déjeuners inclus, servis selon le stock.
- **Voyageurs**. Les îles partenaires du même archipel avec un port et des échanges commerciaux ouverts peuvent envoyer jusqu’à trois visiteurs au total par jour. Ces PNJ temporaires disposent de leur propre budget. Ils peuvent visiter le village, acheter en boutique, manger au restaurant et regagner le port. Ils ne changent pas la population résidente.
- **Bilan** affiche les nuitées, l’occupation, les avis et les flux de caisse sur trente jours. Le solde retranche les frais d’ouverture et les salaires, hors meubles et cuisine. La fermeture impose le départ du dernier client, libère les meubles et supprime le buffet sans remboursement.

## Culina 0.56.0 · Recettes, spécialités locales et restaurants de village

Ouvrez **Menu du village → Cuisine** pour consulter les cartes et le concours. Pour préparer un plat, incarnez un adulte, prenez des vivres dans votre sac et choisissez **Chez moi → Cuisine → Recettes**.

![La cuisine de Belle-Rive et le livre de recettes](Culina.png)

| Recette | Vivres | Expérience requise | Goût |
|---|---:|---:|---|
| Soupe du potager | 2 | 0 | Jardin |
| Galette au miel | 2 | 0 | Douceurs |
| Chaudrée du port | 3 | 2 | Mer |
| Tourte forestière | 3 | 4 | Jardin |
| Tarte aux fruits | 3 | 6 | Douceurs |
| Marmite des îles | 4 | 8 | Mer |

- **Recettes** — La spécialité de votre île est accessible dès le départ. Chaque plat coûte 5 points d’énergie et rapporte 1 XP. La qualité augmente après deux puis quatre préparations de la même recette. Vous pouvez conserver six plats.
- **À table** — Installez une table dans Domus. Choisissez un plat, invitez un autre joueur de votre île et attendez son arrivée avant de servir. Le repas réduit la faim, améliore la santé, l’énergie et le bonheur et renforce les liens. Les goûts personnels et la spécialité locale donnent un bonus de bonheur. Le dîner, le repas de Domus et le restaurant partagent la limite d’un repas par personnage et par jour.
- **Restaurants** — Reprenez un restaurant ou une taverne libre pour 12 pièces. Un personnage peut exploiter un seul établissement. Chaque plat mis à la carte donne trois portions et vous en fixez le prix. Les restaurants servent de 10 h à 22 h et les tavernes de 16 h à minuit. Les voisins comparent les goûts, les prix et la qualité avant de se déplacer.
- **Équipe** — Chaque poste coûte 6 pièces pour trois jours de jeu, jour d’embauche compris. Le serveur assure le service en votre absence. Le cuisinier peut préparer trois portions par jour avec les vivres que vous lui confiez, dans la limite de quatre plats à la carte. La réserve contient jusqu’à 24 vivres. Fermer rend ces vivres au village et supprime les portions invendues.
- **Concours** — Pendant une foire, présentez un plat et votez pour un autre cuisinier. Le jury accorde 1 point de participation, 3 par niveau de qualité au-dessus de Maison, 2 pour la spécialité locale et 1 par vote. À la clôture, le lauréat reçoit la Cuillère d’or. Les résultats restent visibles dans le palmarès des huit dernières foires.

## Emporium 0.55.0 · Boutiques personnelles, vitrines et clientèle fidèle

Ouvrez **Menu du village → Boutiques** pour parcourir les commerces de l’île et les retrouver sur la carte. Incarnez un adulte et choisissez **Boutiques** dans sa barre d’actions ou dans son atelier pour acheter et vendre.

![La vitrine de Lison avec quatre créations Officina](Emporium.png)

- **La rue** — Choisissez un bâtiment Boutique libre ou la devanture de votre domicile si personne d’autre ne possède la maison. Un personnage peut exploiter un seul commerce. Louez le local 5 pièces pour 7 jours de jeu ou achetez-le pour 30 pièces. Ce contrat concerne le commerce uniquement et ne modifie pas la propriété de la maison.
- **Vitrine** — Exposez jusqu’à quatre objets Officina. Chaque prix peut aller d’une pièce sous la valeur de marché à quatre pièces au-dessus. Tant qu’un objet reste exposé, il est réservé à la boutique. Une vente transfère les pièces au commerçant. Les achats des joueurs rejoignent leur stock Officina.
- **Gestion** — Donnez un nom à votre boutique, choisissez une des quatre couleurs et fixez des heures d’ouverture dans la même journée. Par défaut, la boutique ouvre à 8 h et ferme à 20 h. Un bail peut être prolongé ou converti en achat. En fin de bail ou à la fermeture, les invendus redeviennent disponibles sans remboursement des frais déjà payés.
- **Vendeur** — Quand vous incarnez le propriétaire, vous tenez la boutique. Pour continuer à vendre en votre absence, engagez un PNJ pour 6 pièces versées à l’avance. Le contrat dure 3 jours de jeu, jour d’embauche compris, sans renouvellement automatique. Le vendeur doit rester disponible. Les ventes dépendent du stock, des horaires et de la demande. Le serveur doit continuer à simuler le monde.
- **Clientèle** — Les voisins comparent les vitrines selon leur spécialité préférée, les prix, la qualité et leur fidélité. Ils se déplacent jusqu’au commerce choisi et conservent au moins 10 pièces après leur achat. Un achat à la foire compte dans leur limite quotidienne.
- **Comptes** — Consultez les ventes, les retours de clients et le solde depuis l’ouverture. Survolez ou touchez le graphique pour lire les recettes, frais et soldes quotidiens sur 30 jours. Les frais incluent le local et les salaires. Les matériaux et les achats personnels sont exclus.

## Nundinae 0.54.0 · Foires artisanales, étals et concours de village

Ouvrez **Menu du village → Foire** pour connaître la prochaine date. Pendant la foire, **Voir la place** centre la carte sur les étals. Cliquez sur une toile pour consulter les ventes. Les habitants viennent discuter, acheter et rapporter leurs emplettes à la maison.

![Foire artisanale au moulin et étal de Lison](Nundinae.png)

- **Calendrier** — Par défaut, la première foire a lieu le jour 2, puis tous les 7 jours de jeu. Chaque édition dure un jour sur l’île. Les étals s’installent près du marché, à défaut près du moulin ou d’une maison.
- **Exposer** — Incarnez un adulte et ouvrez **Atelier → Foire**. Choisissez un objet du stock, une des quatre couleurs de toile et un prix parmi les trois proposés. Un personnage peut tenir un seul étal. Retirez l’objet pour le réutiliser dans Officina. Les invendus sont libérés à la clôture.
- **Acheter** — Les achats rejoignent votre stock Officina. Les artisans autonomes utilisent les matériaux disponibles au-delà des réserves du village. Les voisins non joueurs conservent au moins 10 pièces après un achat.
- **Concours** — Un vote par personnage pour un autre exposant local. Chaque création reçoit 1 point, plus 3 par niveau de qualité au-dessus de simple, 2 si elle est vendue et 1 par vote. À égalité, la qualité puis le plus ancien identifiant départagent les artisans. Le ruban d’or ajoute 3 points de réputation commerciale. Le palmarès conserve les huit dernières éditions.
- **Délégations** — Dans un même archipel, deux îles actives ouvertes au commerce et en bons termes peuvent échanger à la foire. Les caisses des marchés financent les achats. Les réserves de matériaux et de pièces déterminent si un étal invité peut ouvrir.
- **Administration** — Dans **Monde → Mundus → Nundinae**, choisissez le premier jour et une fréquence de 3, 7, 14 ou 30 jours. Vous pouvez couper les délégations ou désactiver les foires. La désactivation clôt immédiatement les concours en cours.

## Officina 0.53.0 · Artisanat, ateliers et commandes sur mesure

Incarnez un adulte, puis ouvrez **Chez moi → Atelier**. Vous pouvez aussi cliquer sur son prénom et choisir **Atelier** pour consulter les commandes depuis le village.

![Atelier de Lison et fabrication d’une horloge](Officina.png)

- **Fabriquer** — À domicile, choisissez un modèle. L’aperçu indique les matériaux à réunir dans votre sac, la qualité et le prix de vente. Chaque fabrication consomme 7 points d’énergie et donne un point dans la spécialité, jusqu’à 10.
- **Progresser** — La qualité dépend de votre maîtrise avant fabrication. Elle passe de simple à soignée à 4 points, puis à exceptionnelle à 8. L’atelier personnel est gratuit. Pour 15 pièces, l’atelier professionnel ajoute 2 points au calcul de la qualité et ramène la dépense à 4 points d’énergie.
- **Stock** — Conservez jusqu’à 12 objets. Chez vous, rangez un modèle absent dans Domus, puis choisissez sa place dans **Aménager**. Ce transfert est définitif. Au marché ou à la boutique, vendez vos créations si la caisse du commerce le permet. Chaque vente ou livraison rapporte un point de réputation.
- **Commandes** — Choisissez un modèle et une qualité minimale. Le prix affiché et une place de stock sont réservés pour trois jours de jeu. Un autre personnage de la même île peut livrer depuis son stock. Le jeu sélectionne la pièce de plus faible qualité qui convient. Vous récupérez vos pièces en cas d’annulation ou d’expiration. Une seule commande en cours par personnage. Les demandes des voisins non joueurs changent chaque jour.
- **Transmettre** — Chez vous, enseignez une spécialité à votre enfant de moins de 16 ans. Une leçon coûte 5 points d’énergie et rapporte à l’enfant 1 point de maîtrise et 3 points d’instruction. Cette leçon partage la limite quotidienne de Famille.

| Spécialité | Premier modèle | Second modèle |
|---|---|---|
| Menuiserie | Bibliothèque | Pupitre |
| Forge | Lampadaire | Horloge |
| Poterie | Fougère en pot | Globe |
| Couture | Canapé | Berceau |

## Domus 0.52.0 · Maisons personnalisables et vie du foyer

Incarnez un adulte et choisissez **Chez moi → Domus**. Depuis le village, cliquez aussi sur le prénom de votre personnage puis sur **Domus → Rentrer chez moi**.

![La pièce de vie de Lison avec un décor Lagune](Domus.png)

- **Aménager** — Cliquez dans la pièce ou choisissez un numéro de 1 à 6. Sur une place vide, sélectionnez un meuble pour voir son aperçu. Payez avec vos pièces ou fabriquez-le avec le bois et la pierre de votre sac. Vous pouvez ranger, déplacer et échanger les meubles. Chaque maison conserve son mobilier, à raison d’un exemplaire par modèle, même si les occupants déménagent.
- **Chambre des enfants** — Pour 20 pièces, ajoutez une pièce avec des lits superposés et deux places d’habitation, dans la limite des plafonds du monde. Dans une maison privée, seul le propriétaire peut financer cette extension. Chaque pièce dispose de quatre teintes.
- **Confort** — Chaque meuble installé au-delà des deux premiers ajoute un point au calcul quotidien du bonheur, jusqu’à six points. Avec la chambre, les moins de 16 ans gagnent deux points de plus.
- **Foyer** — Servez un repas avec une table et deux vivres du sac, lisez avec une bibliothèque ou jouez avec un coffre à jouets. Chaque activité est disponible une fois par jour de jeu et par maison. Le repas réduit la faim, la lecture éduque les enfants et le jeu renforce les liens.
- **Inviter** — Choisissez un autre joueur qui incarne un personnage sur la même île et habite ailleurs. Il peut accepter ou refuser dans sa barre d’actions. L’invitation expire le lendemain. Les visiteurs peuvent changer de pièce et profiter des activités. L’aménagement reste réservé aux habitants. La visite prend fin au départ de l’hôte ou du visiteur.

## Familia 0.51.0 · Vie de famille et transmission entre générations

Incarnez un adulte, cliquez sur son prénom, puis ouvrez **Famille**. Vous pouvez aussi passer par **Carnet → Ma vie → Famille**. Le menu propose trois vues.

![Arbre familial de Lison sur trois générations](Familia.png)

### Foyer

Choisissez un adulte célibataire sans ancêtre commun connu. Passez du temps avec un voisin disponible pour renforcer votre lien une fois par jour. Pour vous rapprocher d’un autre joueur, utilisez aussi les dialogues du village. Avec un lien de 8, vous pouvez former un couple. À 16, vous pouvez vous marier. Entre personnages de joueurs actifs ou réservés, la demande doit être acceptée dans les cinq jours de jeu. Une séparation annule le projet de naissance et conserve la filiation.

Un couple peut lancer un **Projet d’enfant** sans être marié. Entre joueurs, l’accord des deux est nécessaire. Le village examine les projets chaque matin, en commençant par les plus anciens. Il faut une place libre dans les limites du monde, 70 % de bonheur, 12 vivres et deux parents disponibles avec au moins 50 % de santé. La naissance coûte 4 vivres. Tant que les conditions manquent, le projet reste en attente et peut être annulé.

Avant les 16 ans d’un enfant, l’un des parents peut lui donner une leçon par jour. Elle coûte 1 pièce et 5 points d’énergie, apporte jusqu’à 5 points d’instruction et transmet un point de savoir-faire dans le métier enseigné, jusqu’à 10 et sans dépasser le niveau du parent. Un apprentissage déjà engagé dans un autre métier est préservé.

### Arbre

Cliquez sur un portrait pour suivre les parents, le partenaire et les enfants de cette personne. **Revenir à moi** recentre l’arbre. Les anciennes sauvegardes conservent leurs liens connus. Les mariages, les naissances demandées et les successions de personnages apparaissent dans **Historia → Famille**.

### Transmission

Consultez les propriétés, les entreprises et les huit derniers héritages en pièces. Une fois les dettes réglées, les enfants présents sur l’île se partagent les pièces. À défaut, le partenaire hérite, puis le village. Le choix du prochain personnage ne change pas cette répartition.

Dans **Transmission**, désignez un descendant adulte de l’île qui n’a jamais été incarné et qui est disponible. La réservation est révocable. Après le décès, un citoyen invité retrouve son descendant avec **Citoyen**. En solo ou comme fondateur, ouvrez **Population** puis **Retrouver** ou **Prendre la relève**. Le descendant conserve son métier, ses relations et son patrimoine. Les droits du compte restent les mêmes.

## Persona II 0.50.0 · Vie de personnage et carrière citoyenne

En solo ou comme fondateur, ouvrez **Village → Population → Créer mon personnage**. Choisissez un prénom, une tunique, des cheveux, une coiffe et un métier. Le nouvel habitant arrive à 18 ans. Il faut une place libre et 12 vivres en plus de deux jours de réserves. Une île peut accueillir un personnage créé de cette façon à la fois. Pour le retrouver, ouvrez la population puis choisissez **Retrouver**.

![Création du personnage dans Persona II](PersonaII.png)

Vous pouvez aussi **incarner un adulte existant**, y compris sur une île qui a atteint sa limite de population. Avec un compte citoyen invité, utilisez **Citoyen** pour rejoindre l’habitant qui vous est réservé. Cliquez sur son prénom ou ouvrez **Carnet → Ma vie · Persona II**. Le premier enregistrement fixe le prénom. La tenue reste modifiable.

- **Métier** — Choisissez entre agriculture, bûcheronnage, mine, pêche et artisanat. Une reconversion coûte 3 pièces et conserve le savoir-faire acquis dans chaque métier. Une leçon par jour coûte 2 pièces et 10 points d’énergie pour 2 points de savoir-faire. Sur un emploi ordinaire, chaque tranche de 10 points rapporte une pièce supplémentaire par jour, dans la limite de 3.
- **Budget** — Consultez votre salaire, vos impôts, le loyer et les sept derniers soldes quotidiens. Avec une banque, choisissez la part du solde au-delà de 6 pièces à épargner au prochain relevé. Cette épargne reste comprise dans votre bourse.
- **Logement** — Louez une maison disponible pour 3 pièces pendant sept jours ou achetez-la au prix affiché. La capacité et les droits des occupants restent applicables.
- **Voisins** — Acceptez une demande, récoltez la ressource et choisissez **Rejoindre le voisin**, puis **Rendre service**. L’unité rejoint les réserves du village, le lien progresse de 12 points au maximum et vous gagnez 3 points de réputation. Un service par jour.
- **Politique** — Dès 8 points de réputation, déclarez votre candidature avec un programme avant la première réunion ou le premier vote. Il y a trois places. Vous pouvez tenir deux réunions par mandat, dans la limite d’une réunion par jour pour tout le village. Le scrutin de Civitas conserve une voix par compte et par élection. Devenir chef dans le jeu ne donne aucun droit d’administration.

## Historia 0.49.0 · Chroniques et mémoire du monde

En solo ou en ligne, ouvrez **Village → Historia**, ou passez par le **Journal**. Chaque île conserve ses propres archives. Si deux civilisations signent un traité, chacune le date selon son calendrier.

![Frise et détail d’un pacte de défense dans Historia](Historia.png)

- **Frise** — Choisissez une catégorie, puis cliquez sur une entrée ou déplacez le curseur. Retrouvez les changements d’âge, découvertes, élections, alliances, conflits et commémorations. La frise conserve jusqu’à 240 événements et privilégie les fondations, les âges et les découvertes.
- **Dynasties** — Consultez les élus et les habitants qui ont réalisé leur rêve de maîtrise professionnelle. Comparez les mandats, retrouvez parents et enfants et suivez les élus d’une même lignée. Le numéro identifie chaque personne, même en cas d’homonymie. La liste conserve jusqu’à 120 distinctions.
- **Courbes** — Choisissez la population, les vivres, le trésor public, la masse monétaire ou le PIB estimé. Cliquez sur la courbe ou faites glisser le curseur pour comparer les cinq valeurs d’un même jour. Les 180 derniers relevés sont conservés.
- **Stèles** — Sélectionnez un événement, cliquez sur **Élever une stèle**, puis choisissez une clairière accessible. Chaque stèle coûte 4 pierres et 2 bois. Une île peut en accueillir six, une par événement. Cliquez sur une stèle pour consulter les inscriptions ou utilisez **Localiser** pour la retrouver sur la carte. Son inscription reste lisible même si l’événement sort de la frise.

Un état des lieux au jour de la mise à jour indique la population et le nombre de recherches acquises. Les anciennes sauvegardes reprennent les traces datées encore disponibles dans le journal, les carnets, les élections, les recensements et les relevés bancaires. Un tiret indique une valeur inconnue. Les savoirs déjà acquis restent consultables même si leur date de découverte a disparu.

## Foedus II 0.48.0 · Alliances et fédérations politiques

Depuis votre île en ligne, ouvrez **Archipel → Foedus II**. Construisez une ambassade dès le jour 10 avec 16 habitants, 12 bois et 3 pierres. Invitez une autre île de joueur du même serveur disposant d’une ambassade. Son accord fonde un conseil. Chaque île ne peut appartenir qu’à un conseil de deux à six membres. Les alliances maritimes de Maris restent indépendantes.

![Conseil de deux îles avec défense mutuelle active](FoedusII.png)

**Délibérer.** Chaque île dispose d’une voix. La proposition compte comme vote favorable, sans possibilité de modifier son vote. La majorité absolue de tous les membres suffit pour inviter une île ou adopter ou abroger un pacte. À quatre îles, trois voix sont donc nécessaires. Un seul scrutin ou une seule invitation à la fois. Chacun expire après cinq jours de jeu sur l’île qui en prend l’initiative.

- **Défense mutuelle** — Si au moins une autre île du conseil a un garde disponible, vos convois sont protégés des pirates et vous gagnez un point par manche de mission Militia. Les duels restent inchangés.
- **Libre-échange** — Les nouveaux trajets commerciaux entre membres durent 20 % de moins. Ce gain se cumule avec les accords maritimes existants.
- **Entraide** — Choisissez une île bénéficiaire. Si toutes les îles approuvent, chacune des autres verse 4 bois. À trois îles, cela représente 8 bois pour le bénéficiaire. Si un stock est insuffisant au dernier vote, personne ne paie.

Le registre conserve les huit dernières décisions et ouvertures de scrutin. Un départ annule les délibérations et invitations en cours. Le conseil se dissout sous deux membres. Dans **Administration du monde → Imperium → Foedus II**, vous pouvez suspendre les conseils et leurs effets. Les délais continuent de courir et les membres restent libres de partir.

## Militia 0.47.0 · Armées, défense et conflits

En ligne, ouvrez **Archipel → Militia** depuis votre île. Dès le jour 12 avec 20 habitants, vous pouvez construire la caserne pour 16 bois et 5 pierres. Recrutez jusqu’à six gardes de 18 à 64 ans pour 5 vivres chacun. Vous pouvez changer leur spécialité gratuitement. Chaque garde peut suivre deux entraînements pour 3 vivres et 2 bois par séance. Chaque séance ajoute un point à son corps et renforce la défense des convois.

![Garnison et choix des ordres dans Militia](Militia.png)

**Préparez trois ordres.** Les boucliers des pavoisiers arrêtent la volée des archers. La volée bat la charge des éclaireurs, qui perce les boucliers. L’avantage rapporte 4 points en plus de la force du corps choisi et du tiers de la force totale, arrondi à l’entier inférieur. Le camp qui gagne le plus de manches l’emporte. Les huit derniers rapports détaillent les scores.

**Pour votre première mission**, commencez par le Bois des contrebandiers. Si l’adversaire annonce une volée, ouvrez avec les boucliers. La tour de garde révèle aussi le deuxième ordre. Les fortifications ajoutent un point par manche en mission, et le port un point supplémentaire contre le blocus.

Chaque mission est disponible une fois par jour de jeu. Le départ coûte 3 vivres et doit laisser deux jours de réserves. Une victoire rapporte 6 bois au Bois des contrebandiers, 3 pierres à la Carrière assiégée ou 12 vivres au Blocus des vivres.

**Défis amicaux.** Deux joueurs du même serveur peuvent s’affronter avec leur garnison, sans frais, pertes ni conquête. Les ordres restent secrets jusqu’à l’acceptation. Le destinataire peut refuser et l’expéditeur peut annuler son unique défi en attente. Il expire au bout de trois jours de jeu sur l’île de l’expéditeur.

Dans **Administration du monde → Imperium → Militia**, les missions sont activées par défaut et les duels désactivés. Couper les duels ou la défense annule les défis en attente.

## Imperium II 0.46.0 · Frontières et contrôle territorial

En ligne, ouvrez **Archipel → Frontières** depuis votre île. Chaque île dispose de six secteurs côtiers et de douze secteurs au large. Les cartes des voisins se recouvrent. Une même paire de coordonnées désigne le même secteur dans tout l’archipel du serveur.

![Jade contrôle trois secteurs maritimes et partage une frontière avec Opale](Imperium-II.png)

1. Construisez un **port** dans Maris. Sélectionnez un hexagone sur la carte ou choisissez ses coordonnées dans la liste.
2. Placez une balise pour **6 bois et 2 pierres**. Le vert indique vos secteurs, le rouge ceux des voisins et le bleu les secteurs sans balise. Pour aller au large, il faut une balise voisine sur votre côte.
3. Chaque jour de jeu, une pêcherie rapporte **2 vivres**, un secteur de bois flotté **1 bois** et un récif de granit **1 pierre**. Si vous démontez le port, les balises restent en place et la récolte attend sa reconstruction.
4. Pour libérer un secteur, choisissez **Retirer la balise**. L’opération ne rembourse pas les matériaux. Si une balise du large en dépend encore, retirez-la en premier ou fournissez une autre liaison côtière.

### Des frontières communes

Pour baliser au contact du littoral d’une autre île, établissez une alliance, un pacte de non-agression ou un traité commercial. L’île mère et sa colonie bénéficient déjà de ce droit. La rupture d’un accord préserve les balises existantes. Personne ne peut s’emparer d’une balise occupée. Les abords directs du port public restent libres. La navigation et les voyages dans la fédération restent ouverts selon leurs règles habituelles.

Dans **Administration du monde → Imperium**, le plafond par défaut est de six secteurs par île de joueur et de trois par île autonome ou colonie. Chaque limite est réglable de 0 à 18. Réduire une limite préserve les balises existantes. Suspendre les frontières arrête les récoltes et les changements de contrôle.

L’expansion des PNJ est facultative et désactivée par défaut. Si elle est autorisée, une nation ou une colonie peut installer une balise tous les cinq jours avec un port et au moins 36 bois et 10 pierres en réserve. Elle paie le même prix qu’un joueur.

## Terra II 0.45.0 · Continents, biomes et géographie

Ouvrez **Village → Terra** pour examiner l’île actuelle. Sélectionnez une zone au doigt ou à la souris. Au clavier, utilisez les flèches sur la carte et maintenez Maj pour un déplacement plus long.

![Carte du grand delta et de ses trois bras](Terra-II.png)

| Relief | Où s’installer ? |
|---|---|
| Fjords | La taïga borde les bras de mer. Préservez les prairies pour les cultures et contournez les montagnes. |
| Grand delta | Les marais produisent quatre vivres par récolte de base. Reliez-les au village pour raccourcir les trajets. |
| Continents jumeaux | Un détroit sépare le village des terres sèches et rocheuses. Repérez le passage le plus étroit avant de remblayer. |

Essayez **Grand delta** avec la graine **Ambre-4512** pour retrouver la carte ci-dessus.

- **Paysage** montre le terrain, les ressources et les premières constructions.
- **Biomes** distingue notamment marais, jungle, savane, taïga et toundra. Hors des chemins, les villageois marchent 30 % moins vite dans les marais, 15 % moins vite en jungle et 10 % moins vite dans la toundra.
- **Fertilité** indique le rendement de base d’un champ, avant les effets des saisons, métiers et recherches. Les sols riches ont au moins 72 % de fertilité.
- **Accès** distingue les terres reliées à la place centrale, les zones isolées et les montagnes. La carte et ses statistiques échantillonnent le terrain tous les quatre pixels. Sélectionnez une parcelle pour lire la valeur précise.

En ligne, vous pouvez prévisualiser les huit reliefs et revenir à votre île avec **Revoir mon territoire**. Les aperçus restent locaux. L’archipel et les ports découverts dans Viae indiquent les principaux milieux naturels en dehors des prairies.

Dans **Administration du monde → Mundus → Terra II**, choisissez le relief des prochains villages de joueurs ou conservez la rotation habituelle. Chaque nouveau village reçoit une graine distincte. Ce réglage laisse les parties existantes intactes. **Créer un monde** remplace en revanche la partie sélectionnée après confirmation et archivage.

## Exploratio 0.44.0 · Exploration et cartographie

![Un équipage de retour à la capitainerie après la découverte du phare englouti](Exploratio.png)

Dans **Village → Maris → Exploratio**, ajoutez une capitainerie au chantier naval dès 16 habitants. Cette extension coûte 12 bois et 4 pierres. Si vous démontez le chantier, vous gardez vos cartes et devez rebâtir le chantier pour repartir.

1. Touchez un des huit caps de la rose des vents ou utilisez la liste. En ligne, les voiles inconnues signalent aussi les civilisations autonomes du serveur lorsque la diplomatie est ouverte.
2. Choisissez la route directe ou prudente. Quatre vivres et dix secondes de plus divisent par deux le risque de tempête. Le coût affiché est prélevé au départ. Le village affecte trois adultes disponibles aux rôles d’explorateur, de cartographe et de navigateur pour cette traversée.
3. Une tempête retarde la traversée de 15 secondes. En cas de naufrage, le village récupère son équipage sans cargaison. Sinon, le voyage rapporte de l’ambre, des perles ou du corail. Une première découverte par temps calme rapporte trois unités, les autres retours une seule.
4. Les huit horizons sont des destinations de reconnaissance. Quatre abritent un vestige à collectionner. Le premier contact réussi avec une nation du serveur donne cinq points de relations si la diplomatie reste ouverte.

### Relever un port fédéré

Dans **Monde → Ports**, choisissez une destination autre que votre île. Depuis le mode civilisation, envoyez un équipage sans incarner de personnage. Au retour, ouvrez la carte de Viae pour révéler les terres à 165 milles du point relevé. Cela ne donne aucun droit de visite ou de construction. Les horizons de Maris et les ports de Viae sont deux cartes distinctes.

Pour **partager une carte**, sélectionnez un port visible puis un correspondant. Dans **Courrier**, le destinataire choisit **Ajouter à ma carte** pour intégrer le relevé. Les courriers fédérés sont stockés en clair sur le coordinateur.

Dans **Administration du monde → Mundus → Exploratio**, réglez le brouillard de Viae, la portée de la capitainerie (0 pour une portée illimitée), les risques de tempête et de naufrage (20 % puis 25 % par défaut). Le plafond facultatif de colonies par île mère distingue joueurs et PNJ. Zéro empêche de nouvelles colonies, une case vide conserve les règles habituelles. Ces paramètres sont propres au serveur. Ils ne suppriment aucune colonie ni découverte.

## Religio 0.43.0 · Croyances et philosophie

Ouvrez **Village → Civitas → Religio**. À partir du Bourg, une tradition émerge au changement de jour avec au moins trois adultes. Les habitants peuvent rester sans croyance. Quatre traditions fictives peuvent se rencontrer au fil des échanges.

![Registre des croyances dans une partie de démonstration](Religio.png)

| Tradition | Priorité civique | Célébration |
|---|---|---|
| Veilleurs de l’Aube | Apprentissage | Nuit des étoiles |
| Voie des Marées | Dispensaire | Fête des eaux |
| Cercle des Racines | Grenier commun | Fête des semences |
| Gardiens de la Braise | Chantiers publics | Veillée des forges |

- **Temples** — Chaque temple coûte 14 bois et 6 pierres. Le village peut en construire quatre. Un prêtre fait progresser son temple aux niveaux 2 et 3 après 20 et 60 jours de service. Les visites du soir améliorent le bonheur. Un philosophe peut exercer à l’école ou à l’université et apporte un savoir quotidien.
- **Liberté de culte** — Par défaut, la priorité de la tradition ajoute un point aux préférences civiques de ses fidèles. Une célébration par jour coûte dix pièces et apporte cinq points de bonheur à ses fidèles. Des îles commerçantes de même tradition peuvent améliorer leurs relations.
- **Laïcité** — Ce choix suspend le financement des célébrations et les bonus politiques et diplomatiques. Les temples et les pèlerinages restent accessibles.
- **Pèlerinages** — Deux îles d’un même archipel avec ports, commerce automatique autorisé et relations au moins égales à −20 peuvent découvrir leurs traditions respectives. Un temple correspondant accueille jusqu’à quatre pèlerins simulés par niveau, dans la limite de 24 par île et par jour. Un habitant curieux peut adopter une tradition venue d’ailleurs.

### Administration des limites d’évolution

Dans **Monde → Mundus → Limites d’évolution**, choisissez un âge maximum, un nombre d’habitants par île et un nombre de recherches acquises pour chaque groupe. **Ensemble du monde** concerne toutes les îles de cette instance. **Îles des joueurs** inclut le village partagé. **PNJ** regroupe les nations autonomes et les colonies. Les limites ne se propagent pas aux autres serveurs de la fédération.

![Exemple de plafonds dans une instance de test](Limites.png)

Les champs vides laissent la progression habituelle. Le plafond le plus bas s’applique, y compris le plafond de population individuel de l’île. Zéro recherche empêche de nouvelles découvertes. Les connaissances, les âges et les habitants déjà présents restent acquis. Pour lever une restriction, videz le champ puis cliquez sur **Appliquer au monde**.

## Justitia 0.42.0 · Justice et sécurité

Ouvrez **Village → Civitas → Justitia**. Le registre conserve les affaires des 30 derniers jours. Cliquez sur un nom pour consulter le casier de l’habitant. Seules les condamnations y figurent, avec le détail des huit dernières.

![Le registre de Justitia sur une île de démonstration](Justitia.png)

**Carte et bâtiments** ouvre Urbanus. Dans Sanitas, construisez un commissariat et un tribunal dès l’âge Cité, puis une prison au Royaume. La carte **Délits** montre les signalements par adresse. Le tableau de Civitas les regroupe par zone résidentielle, commerciale ou industrielle.

- **Enquête** — Dès la Cité, des vols peuvent survenir plus souvent lorsque 30 % des résidents ou plus connaissent le chômage, la faim ou une faible satisfaction. Les patrouilles ont huit secondes de simulation pour intervenir. Les indices dépendent du délai et du nombre de témoins. Une interpellation peut conduire à une relaxe.
- **Procès** — Chaque tribunal alimenté recrute un juge et un avocat et traite un dossier par jour à partir du lendemain des faits. Un avocat ayant au moins 60 % d’instruction peut contester une identification fragile. Sans audience sous sept jours, l’affaire est prescrite.
- **Vie politique** — Une trésorerie importante associée à une faible confiance ou à de très fortes réserves peut déclencher une enquête pour corruption. La confiance baisse. La condamnation du chef en exercice avance le scrutin au lendemain si nécessaire.

| Code pénal | Amende maximale | Détention | Points de métier après réinsertion |
|---|---:|---|---:|
| Réparation | 3 pièces | Aucune | +2 |
| Équilibre (par défaut) | 5 pièces | 1 jour en cas de récidive ou de corruption | +1 |
| Fermeté | 8 pièces | 2 jours dès le premier délit | 0 |

Le régime retenu est celui du jour des faits. L’amende préserve les deux dernières pièces et alimente le trésor. Chaque prison alimentée offre six places. Si aucune place n’est disponible ou si le personnage est incarné au moment du jugement, la réinsertion commence sans détention. Elle dure trois jours et apporte quatre points de bonheur.

## Politica 0.41.0 · L’opinion publique

Dans **Village → Civitas**, le tableau Politica présente les trois partis, leurs candidats et le soutien des habitants sur les 30 derniers jours. La fiche de chaque adulte indique sa priorité. Elle évolue selon ses traits, son métier, sa situation et les besoins du village. Le graphique mesure les sympathies du moment. Le résultat du scrutin dépend aussi des affinités, du mérite et de la campagne.

![Une campagne et une manifestation pour le dispensaire dans une partie de démonstration](Politica.png)

| Parti | Programmes possibles |
|---|---|
| Solidarité | Grenier commun ou dispensaire |
| Bâtisseurs | Apprentissage ou chantiers publics |
| Libertés | Repos partagé ou franchise fiscale |

- **Campagne** — La première réunion ou le premier vote fixe les candidatures et les programmes pour le scrutin à venir. Un remplaçant prend la place d’un candidat parti entre-temps. Chaque réunion gratuite ajoute un point au score du candidat auprès des électeurs simulés. Le village peut tenir une réunion par jour, avec deux réunions maximum par candidat et par scrutin. Les votes directs en mode citoyen restent prioritaires.
- **Revendication** — Si au moins un tiers des adultes réclame la même loi absente, le village fait connaître sa demande. Après deux jours sans réponse, les soutiens peuvent se rassembler le soir et la confiance baisse. Une demande qui perd son soutien disparaît.
- **Audience** — Cliquez sur **Soumettre au vote** pour organiser un scrutin le lendemain, même pendant le délai entre deux pétitions. Un vote déjà prévu conserve sa place. L’audience suspend la manifestation et les adultes tranchent à la majorité absolue. Après la décision, les nouvelles revendications attendent trois jours.

## Cultura 0.40.0 · Loisirs et tourisme

Dans **Village → Urbanus → Cultura**, choisissez un bâtiment puis une clairière. Sur la carte **Loisirs**, chaque lieu de sortie ouvert à moins de 90 unités d’un logement ajoute 25 points à sa couverture, jusqu’à 100. Le graphique retrace la fréquentation des 30 derniers jours.

![Tableau de bord Cultura sur une île de démonstration](Cultura.png)

- **Bourg** — Le restaurant sert jusqu’à 16 repas par jour. Il garde une ration par habitant en réserve. La fête des lanternes coûte 8 pièces au village.
- **Cité** — Le théâtre accueille 36 spectateurs et permet de lancer le festival des masques. Le monument gagne en prestige tous les dix jours, jusqu’à quatre bonus.
- **Royaume** — Le stade accueille la coupe des îles entre les Aigles et les Dauphins. Le musée organise des nocturnes. L’hôtel propose 12 lits et permet de se reposer en mode Persona.
- **Vie locale** — Les établissements recrutent chaque matin. Les traits influencent les sorties du soir. Seule une arrivée effective compte dans la fréquentation. La municipalité peut financer une fête par jour. Les visites, les bâtiments et les fêtes façonnent la spécialité de l’île parmi les arts, le patrimoine, le sport et les saveurs.
- **Tourisme** — Sur le même serveur, deux îles actives de l’archipel avec port, commerce autorisé et relations au moins égales à −20 peuvent échanger des groupes de visiteurs simulés. L’île d’accueil a besoin d’un hôtel avec personnel et d’un lieu de sortie. Chaque visiteur rapporte trois pièces au trésor. Les habitants de l’île de départ conservent leur logement et leurs pièces. Les voyages individuels entre serveurs restent gérés par Viae.
- **Photo** — Ouvrez **Village → Mode photo**. Déplacez la carte, zoomez à la molette et enregistrez le cadrage en PNG. Après **Masquer**, touchez la carte pour retrouver les commandes. Échap ferme le mode photo.

## Scientia 0.39.0 · Éducation et recherche

Ouvrez **Village → Urbanus → Scientia**. La carte **Instruction** montre les quartiers desservis par les écoles. Cliquez sur un logement pour voir combien de résidents suivent des cours ou ont obtenu un diplôme. Cliquez sur un nom parmi les derniers diplômés pour consulter sa fiche et son carnet de vie.

![Enseignement et recherche dans une partie de démonstration de Belle-Rive](Scientia.png)

- **Bourg.** Chaque école accueille jusqu’à 24 élèves par enseignant dans un rayon de 130 unités. Les enfants de 6 à 15 ans sont prioritaires. Les adultes peuvent aussi étudier. À 60 % d’instruction, l’habitant obtient son certificat. Les anciennes parties conservent les niveaux déjà acquis.
- **Empire.** L’université accueille jusqu’à 10 étudiants par enseignant. Les habitants certifiés peuvent s’inscrire à partir de 16 ans. Six journées de cours donnent un diplôme et deux points de compétence. Le mode **Auto** équilibre les effectifs des quatre filières en comptant les diplômés et les inscriptions en cours. Sélectionner une discipline oriente les nouvelles inscriptions sans interrompre les cours commencés.
- **Carrières.** Les établissements recrutent chaque jour selon les qualifications, l’instruction, le savoir-faire et les places disponibles. Les postes spécialisés sont accessibles de 18 à 64 ans. Le métier de base reste disponible à la fin de l’affectation. Un changement d’île conserve l’instruction, le cursus et le diplôme. Les postes dépendent de la nouvelle ville.

| Filière | Débouché | Effet quotidien |
| --- | --- | --- |
| Enseignement | École ou université | Jusqu’à deux professeurs par établissement. À défaut, un adulte disponible peut assurer les cours. |
| Médecine | Hôpital | Jusqu’à deux médecins par hôpital, six lits par médecin au lieu de quatre par soignant. Une panne réduit ces capacités de moitié. |
| Ingénierie | Forge ou moulin | Un outil supplémentaire par ingénieur tant que la réserve est inférieure à huit. |
| Recherche | Laboratoire | Deux chercheurs au maximum, quatre savoirs par chercheur ou un seul en cas de panne. |

Un **laboratoire** se construit après l’université pour 18 bois et 8 pierres. Il demande 8 unités électriques. Une ville peut en accueillir quatre.

Hors contrats industriels à salaire fixe, le certificat ajoute une pièce au salaire quotidien, le diplôme deux en remplacement du certificat et un poste spécialisé deux supplémentaires. La mobilité sociale mesure les changements de catégorie de fortune d’un jour à l’autre, toutes causes confondues. Les courbes couvrent 30 jours de jeu.

## Sanitas 0.38.0 · Santé et secours

Ouvrez **Village → Urbanus → Sanitas** pour construire un établissement et suivre les soins. Les cartes **Ambulances**, **Incendies** et **Sécurité** donnent un délai estimé par maison, en secondes de simulation. Cliquez sur un logement pour lire son estimation et le nombre de malades. Les cercles indiquent la portée maximale des équipes.

![Sanitas dans une partie de démonstration de Belle-Rive](Sanitas.png)

| Âge | Établissement | Service |
| --- | --- | --- |
| Bourg | Caserne de pompiers | Un camion peut maîtriser un incendie à 240 unités. Les postes de secours conservent leur protection immédiate à 150 unités. |
| Cité | Hôpital | Jusqu’à 16 lits. Soins de proximité à 135 unités, une ambulance par hôpital et par jour à 190 unités. |
| Cité | Commissariat | Une patrouille intervient sur les vols à 180 unités. Un vol non résolu coûte 3 points de bonheur au foyer concerné. |
| Cité | Pharmacie | Produit chaque jour 6 remèdes, 2 pendant une coupure. Stock municipal limité à 120. |
| Royaume | Maison de retraite | Accompagne en priorité les 12 habitants les plus âgés de 60 ans ou plus à 110 unités. |

- **Garde médicale.** Les hôpitaux existants rejoignent Sanitas automatiquement. Chaque équipe compte jusqu’à quatre adultes, choisis parmi les habitants disponibles selon leur instruction. Une garde complète leur métier habituel. Chaque soignant ouvre quatre lits, un médecin diplômé en ouvre six. Une panne divise la capacité par deux. Hôpital et pharmacie demandent respectivement 12 et 4 unités électriques par jour.
- **Soins.** Les patients les plus affaiblis passent en premier. Un soin rend 9 points de santé, 15 avec la recherche Médecine. Un remède ajoute 6 points et dissipe la Brumite, une maladie fictive qui touche périodiquement un foyer ou un quartier. Par défaut, les remèdes sont réservés aux malades et aux urgences. Le réglage **Tous les patients** élargit la distribution.
- **Interventions.** Les véhicules privilégient la voirie quand elle est avantageuse et ralentissent dans les secteurs encombrés. Après 8 secondes de simulation, une ambulance ne rend que 3 points de santé et restitue le remède réservé. Une patrouille ou un camion arrivé trop tard ne résout pas l’incident.
- **Aînés.** Une prise en charge apporte 4 points de santé et 2 de bonheur par jour. Elle porte la limite d’âge individuelle de 80 à 84 ans. La longévité prévue est la moyenne des limites d’âge actuelles. L’âge moyen au décès est calculé séparément, depuis l’installation de Sanitas.
- **Bilan.** Les courbes couvrent les 30 derniers jours de jeu. Le taux de mortalité indique les décès observés pour 1 000 habitants par jour. Le tableau affiche aussi le délai moyen des véhicules, les interventions tardives et les vols résolus.

## Mobilitas 0.37.0 · Transports et circulation

Ouvrez **Village → Urbanus → Mobilitas**. La carte **Circulation** colore les routes et les logements selon le trafic du secteur. Les zones rouges signalent les plus fortes concentrations. Cliquez sur un logement pour lire la saturation et l’effet des émissions sur l’air.

![Transports de Belle-Rive dans une partie de démonstration](Mobilitas.png)

| Âge | Aménagement ou mode | Coût et capacité |
| --- | --- | --- |
| Bourg | Chevaux et charrettes | Utilisés automatiquement sur les trajets routiers adaptés |
| Cité | Feu de circulation | 2 bois, 1 pierre. Le ralentissement commence au-delà de 8 usagers simultanés dans le secteur au lieu de 4 |
| Royaume | Voitures et camions | Disponibles sur les voies pavées |
| Royaume | Ligne de bus | 10 bois et 5 à 11 pierres, 12 places |
| Empire | Ligne ferroviaire | 18 bois et 8 à 14 pierres, 36 places |

1. Choisissez **Bus** ou **Train**, puis cliquez sur deux points dégagés, distants de 40 à 240 unités. Les deux arrêts et la voie rectiligne sont inclus. Un tracé rouge indique un obstacle. **Observer** annule le placement.
2. Placez les arrêts près des maisons et des lieux de travail. Les habitants comparent le trajet à pied et la navette, avec un maximum de 55 unités de marche de chaque côté. Ils attendent le prochain passage si le véhicule est plein. Chaque ligne fonctionne en aller-retour, sans correspondance automatique. Une île accepte 16 lignes.
3. **Retirer une ligne** puis un clic sur une gare ou un arrêt réoriente les passagers à pied. La route pavée d’un ancien bus reste en place. Les feux se suppriment avec l’outil de retrait ordinaire.
4. **Sans voitures privées** réserve la circulation motorisée aux bus et aux camions. Les livraisons des matières premières aux ateliers et des produits finis au marché continuent. Les livreurs peuvent préparer deux unités de matières premières pour le prochain cycle industriel. Les réserves de bois restent protégées.

Un passage représente une entrée dans un secteur routier de 20 × 20 unités. Le graphique suit les passages et les ralentissements pendant 30 jours. Les compteurs de bus et de train mesurent les montées du jour. Le total de chaque ligne s’accumule depuis son ouverture. Les émissions des voitures, bus et camions affectent la carte **Air** d’Aqua. Les pics de trafic et les émissions résiduelles diminuent de moitié à chaque changement de jour.

## Energia 0.36.0 · Électricité et délestage

Ouvrez **Village → Urbanus → Energia**. Dès la Cité, installez une centrale au bois près des premières maisons. Cliquez sur **Ligne**, puis sur ses deux extrémités. Sélectionnez **Électricité** pour voir les réseaux et la prévision par logement. Une ligne jaune est alimentée. Une maison rouge ne recevra pas assez d’électricité au prochain bilan.

![Prévision et réseau électrique d’une ville de démonstration](Energia.png)

| Âge | Équipement | Fonction quotidienne |
| --- | --- | --- |
| Cité | Centrale au bois | 85 unités pour 4 bois, avec 12 bois de réserve |
| Cité | Transformateur | Étend la desserte à 85 unités de distance |
| Royaume | Mine de charbon | 3 charbons, réserve limitée à 60 |
| Royaume | Centrale au charbon | 180 unités pour 2 charbons |
| Royaume | Éolienne | 35 à 90 unités, arrêt en tempête |
| Royaume | Barrage | Sur la rive, 145 unités ou 45 en sécheresse |
| Empire | Panneaux solaires | 25 à 80 unités selon la météo du jour |
| Empire | Batterie | Stocke jusqu’à 120 unités et couvre les déficits du réseau local |

- **Raccordement.** Chaque centrale dessert les bâtiments à 65 unités, une batterie à 40. Les ouvrages distants de 40 unités au plus sont reliés. Un tronçon coûte 1 pierre par tranche de 20 unités et mesure de 6 à 120 unités. Les lignes se connectent aux ouvrages à 20 unités et desservent les consommateurs à 24 unités. Les croisements font jonction.
- **Répartition.** Chaque résident présent demande une unité, deux en quartier industriel. Les réverbères placés à la main consomment une unité, chaque entreprise 24. Les foyers sont prioritaires par défaut. Chaque bâtiment doit être alimenté en totalité. Une île peut donc avoir un surplus et des coupures sur un autre réseau. Les batteries conservent les reliquats.
- **Transition.** Les 12 premiers jours de jeu après le passage à la Cité ou la migration protègent des coupures. Les centrales consomment déjà leur combustible et les batteries se chargent. Ensuite, l’éclairage suit le dernier bilan quotidien, les habitants sans courant perdent un point de bonheur et les entreprises délestées divisent par deux la taille des nouveaux lots, arrondie au supérieur. Les centrales thermiques et les mines dégradent l’air dans Aqua.
- **Commerce.** Choisissez **Vers le fret** pour retirer 30 unités des batteries et les proposer au troc dans Maris ou à un partenaire de la fédération compatible. À réception, utilisez **Recharger** dans Energia avec 30 places libres en batterie. Le fret est séparé du réseau. Les échanges ne constituent pas une liaison électrique permanente.

## Aqua 0.35.0 · Eau et environnement

Ouvrez **Village → Urbanus → Aqua**. Les cartes **Eau potable**, **Épuration**, **Déchets** et **Air** indiquent la situation de chaque foyer du rouge au vert. Sélectionnez une maison pour consulter son taux et sa valeur. Le graphique reprend les couleurs des quatre indicateurs sur les 30 derniers jours.

![Réseaux de Belle-Rive dans une partie de démonstration](Aqua.png)

1. Construisez un puits au Village. Au Bourg, posez une **Canalisation** en cliquant sur ses deux extrémités, sur terre ferme. Chaque tranche de 20 unités coûte une pierre. Un tronçon mesure de 6 à 120 unités. Les croisements font jonction. **Retirer** supprime un tronçon sans remboursement.
2. Faites passer la conduite à 20 unités au plus d’un ouvrage et à 30 des maisons. Les traits bleus sont alimentés pour le service sélectionné. Les traits beige clair sont déconnectés. Le château d’eau augmente la capacité dans le rayon d’une source ou sur un réseau alimenté.
3. À la Cité, raccordez une station d’épuration sur le même tracé et placez les déchèteries à proximité des logements. Les déchets sont collectés directement. Éloignez les forges, mines de fer, industries et déchèteries des habitations. Plantez des jardins et aménagez des parcs pour améliorer l’air.

| Ouvrage | Capacité quotidienne | Rayon direct | Entretien quotidien |
| --- | ---: | ---: | ---: |
| Puits | 140 | 72 | 0 |
| Château d’eau | +160 | 96 | 1 |
| Station d’épuration | 260 | 84 | 2 |
| Déchèterie | 200 | 115 | 1 |
| Aqueduc (Empire) | 360 | 112 | 0 |

Chaque résident présent consomme une unité de chaque service actif, deux pour l’eau et l’épuration en quartier industriel. Chaque réseau partage sa capacité entre les foyers desservis. Comptez une pièce supplémentaire par groupe de six conduites entamé. Si la trésorerie est insuffisante, le rendement peut descendre à 75 %.

Les îles disposent de **12 jours de jeu** à partir du Bourg, ou à partir de la migration si elles ont déjà atteint cet âge. Durant ce délai, les travaux consomment les matériaux habituels, mais l’entretien est gratuit et les habitants ne subissent aucun effet. Ensuite, le bilan quotidien agit sur la santé, le bonheur, les déménagements et la valeur d’achat des maisons (35 à 45 pièces). Les logements déjà acquis restent aux propriétaires actuels.

## Architectura 0.34.0 · Rues et chantiers

Dans **Village → Urbanus → Architectura**, choisissez un aménagement puis un emplacement sur l’île. Avec la souris, le survol montre un aperçu et les obstacles apparaissent en rouge. Pour annuler, choisissez **Observer** ou appuyez sur Échap. Les joueurs en visite peuvent consulter les chantiers.

![Maisons, commerces, ateliers et ouvriers dans un quartier de démonstration](Architectura.png)

| Aménagement | Bois | Pierres |
| --- | ---: | ---: |
| Chantier de maison | 12 | 0 |
| Rue pavée et deux maisons, dès le Bourg | 24 | 4 |
| Place avec fontaine | 3 | 5 |
| Jardin arboré | 4 | 0 |
| Banc | 2 | 0 |
| Réverbère | 1 | 1 |

La Préfabrication réduit le coût d’une rue à 18 bois. La voirie est posée dès la commande. Chaque chantier attend un adulte disponible puis progresse lorsque l’ouvrier travaille sur place. Un casque jaune signale les bâtisseurs. Le panneau Architectura affiche leur nom et la progression. Cliquez sur un chantier dans la liste pour centrer la caméra. Les logements deviennent disponibles à la livraison. **Retirer** annule un chantier et rend 6 bois. L’outil **Maison** de la barre principale conserve la construction immédiate.

Les résidences aisées ont des arbustes taillés, les commerces un auvent rayé et les ateliers une toiture en dents de scie. Les logements évoluent avec l’occupation, la fortune et l’ancienneté. Après 5 jours à vide, les fenêtres sont condamnées. Après 12 jours, la végétation gagne la façade. Ces signes disparaissent quand des habitants reviennent. La dégradation et le mobilier sont visuels, sans perte de capacité ni bonus de service.

![Éclairage du même quartier de nuit](Noctis.png)

Des réverbères bordent automatiquement les voies pavées dégagées. Vous pouvez ajouter des points lumineux ailleurs. Utilisez la molette, le pincement ou le bouton **+** pour zoomer jusqu’à ×7.

## Pecunia 0.33.0 · Banque, crédit et investissement

Ouvrez **Village → Mercatura → Pecunia**. Les courbes économiques sont disponibles dès le premier bilan. Pour accorder un crédit, construisez une banque au Royaume et un marché. La première banque reçoit une dotation unique de 180 pièces, y compris sur une ancienne partie où elle est déjà construite. La démolir et la reconstruire ne renouvelle pas la dotation.

![Économie d’une île de démonstration de 324 habitants](Pecunia.png)

### Financer une entreprise ou un logement

- **Entreprise**. Construisez les bâtiments indiqués par Industria. Un adulte en emploi qui détient entre 12 et 41 pièces peut investir 6 pièces et emprunter les 30 restantes. Il conserve au moins 6 pièces. L’ouverture sur fonds propres reste possible dans Industria.
- **Logement**. Un adulte en emploi qui possède entre 16 et 45 pièces et ne possède pas déjà de maison peut verser 10 pièces et emprunter 30 pour acheter son logement collectif libre de bail.
- **Participation**. Un associé apporte 12 pièces pour un quart des dividendes et de la caisse résiduelle en cas de fermeture. Les dividendes commencent au-delà de 48 pièces de trésorerie pour les entreprises avec associé. Un même habitant peut détenir des participations dans plusieurs entreprises.

Le joueur valide chaque dossier. Un emprunteur ne peut porter qu’un prêt à la fois. Les intérêts s’accumulent au prorata du solde chaque jour, par pièces entières avec report des fractions. Les remboursements de 2 pièces par jour commencent le lendemain et préservent les 6 dernières pièces du portefeuille. Cinq échéances incomplètes de suite déclenchent une liquidation professionnelle ou une reprise du titre immobilier en cas de dette résiduelle. Les occupants restent logés. Les créances sont réglées sur la succession avant le partage des pièces.

### Politique monétaire

Dans **Administration du monde → Territoire observé → Pecunia**, réglez la politique de l’île sélectionnée. En solo, les réglages sont dans Mercatura. Le taux directeur initial est de 6 % et celui du livret de 2 % par période de dix jours de jeu. Le crédit prend deux points supplémentaires sous 90 pièces de réserve et quatre sous 45. La suspension des nouveaux prêts ne suspend pas les remboursements. Les livrets sont rémunérés selon les fonds disponibles dans la caisse du marché.

### Lire les courbes

Sur 30 jours, le PIB journalier estimé additionne les salaires et les résultats des entreprises. L’indice de Gini mesure la concentration des pièces des habitants, de 0 pour l’égalité à 1 pour la concentration maximale. La masse monétaire inclut les portefeuilles et les caisses locales, y compris les sommes bloquées pour les commandes, sans ajouter deux fois les livrets. Les crédits et les taux ont leurs propres séries.

## Industria 0.32.0 · Entreprises et transport

Ouvrez **Village → Mercatura → Industria**. Chaque île peut accueillir une entreprise par filière. Le marché est indispensable. Les boutons de construction renvoient vers le plan qui manque. Les boulangeries et boutiques existantes gardent leur fonctionnement initial jusqu’à l’ouverture volontaire de leur filière.

| Filière | Bâtiments de production | Transformation | Lot de base | Prix unitaire |
| --- | --- | --- | --- | --- |
| Minoterie | Champ, moulin, boulangerie | Blé → farine → pains | 6 | 2 pièces |
| Ébénisterie | Scierie, menuiserie | Bois → planches → meubles | 2 | 6 pièces |
| Métallurgie | Mine de fer, forge | Minerai → fer → outils forgés | 3 | 5 pièces |
| Draperie | Bergerie, filature, boutique | Laine → fil → habits | 4 | 4 pièces |

![Industria dans une ville de démonstration de 324 habitants](Industria.png)

### Ouvrir et gérer une entreprise

Dès le Bourg, le jeu propose un adulte selon son savoir-faire et ses économies. Le bouton **Ouvrir** investit 36 de ses pièces dans la caisse de l’entreprise et lui en laisse au moins 6. Les salariés sont recrutés au prochain changement de jour. Chaque poste coûte 3 pièces par jour, plus 1 pièce d’entretien pour l’entreprise. La transformation est calculée au bilan quotidien. La scierie laisse toujours au village au moins 18 bois.

Un transporteur va chercher le lot à l’atelier et le livre au marché. Cliquez sur **Suivre** pour voir son trajet. Des ateliers proches du marché et des chemins pavés réduisent les délais. Les adultes achètent les produits livrés au prochain bilan selon leurs moyens et leurs besoins. Les pains restaurent de l’énergie, les meubles améliorent le bonheur, les outils augmentent le savoir-faire et les habits protègent du manque de vêtements.

Sans associé, les recettes au-delà de 36 pièces en caisse reviennent au propriétaire. Une caisse sous 7 pièces en début de journée provoque la faillite. En cas de fermeture, la caisse restante revient au propriétaire et le lot en transit rejoint les stocks locaux. Lors d’une succession, l’entreprise revient au premier enfant présent ou, à défaut, au conjoint. Sans héritier, elle ferme.

### Échanger entre îles

La spécialité ★ de l’île fournit une unité supplémentaire par lot. **Réserver un lot** protège la quantité de base du produit fini des achats locaux. Proposez ensuite un troc dans **Maris** ou avec un partenaire de la fédération. Les matières premières et les produits intermédiaires sont aussi échangeables. Un troc échange des stocks et ne verse pas de pièces à l’entreprise.

## Societas 0.31.0 · Emploi et niveau de vie

Dans **Village → Urbanus**, ouvrez **Societas · Emploi et niveau de vie**. Le premier écran estime le nombre d’emplois accessibles. Après le premier changement de jour, sélectionnez une barre ou déplacez le curseur pour consulter les 30 derniers bilans. La carte **Emploi** indique la part des adultes ayant un poste dans chaque maison. Sélectionnez un logement pour consulter les salaires, les loyers et les services du quartier.

![Bilan social de démonstration dans Urbanus](Societas31.png)

### Créer des emplois

À partir du Bourg, 60 % des adultes présents ont une place rémunérée de base, arrondie au supérieur. Les constructions ajoutent des postes. Un champ en crée 3, une maison commerciale 4, une maison industrielle 6 et une ferme 6. Les salariés des commerces occupent leurs postes en priorité. Puis les habitants restés sans poste passent avant les autres. Le savoir-faire et un roulement quotidien départagent les candidats.

Les adultes sans emploi aident encore le village. Ils perdent deux points de bonheur par jour et ne touchent ni salaire ni prime de service. Ils sont exonérés d’impôt sur le salaire et de loyer automatique. La fiche de chaque adulte indique son niveau de vie selon les pièces qu’il possède, épargne comprise une seule fois. Les seuils sont 6, 25 et 75 pièces. Les mineurs et les voyageurs sont exclus du bilan.

### Habiter et déménager

Dès le Bourg, chaque adulte salarié dans une maison privée verse au propriétaire une pièce par jour, ou deux quand au moins deux services couvrent la maison. Le prélèvement s’arrête à six pièces de réserve. Le propriétaire occupant, les personnages pilotés et les titulaires d’un bail actif sont exemptés. Les logements collectifs restent gratuits.

Des personnes seules ou des couples cohabitants peuvent changer de logement pour réduire leurs dépenses, quitter une zone industrielle ou se rapprocher des services. Ce mécanisme reste local à l’île et respecte les places disponibles. Il exclut les parents d’enfants mineurs, les personnages pilotés, les baux actifs et les propriétaires occupants. Chaque foyer déplacé attend au moins sept jours avant un autre déménagement économique.

## Magna 0.30.0 · Grandes villes

Dans **Aetas**, chaque âge affiche uniquement ses propres projets. Cité, Royaume et Empire ajoutent chacun quatre recherches. Par exemple, après les Comptoirs du Bourg, découvrez la Taille de pierre en Cité, les Routes royales au Royaume puis la Préfabrication à l’Empire. Vous économisez de la pierre, accélérez la marche sur les pavés et réduisez le coût des extensions à 18 bois.

![Les recherches de l’Empire dans une ville de démonstration](Magna.png)

- **Urbanus → Quartiers**. Sélectionnez une maison. Dès le Bourg, 4 bois permettent de changer son affectation. Un adulte présent suffit pour produire 1 pierre par jour en zone industrielle ou verser 1 pièce au trésor en zone commerciale si un marché existe. Les résidents d’une zone industrielle perdent 3 points de bonheur par jour.
- **Urbanus → Démographie**. Suivez les moins de 16 ans, les 16–59 ans et les 60 ans et plus sur les 180 derniers jours. Déplacez le curseur pour consulter un jour précis. Le relevé commence au prochain changement de jour. En solo, ce panneau règle aussi le plafond.
- **Administration du monde → Territoire observé**. Réglez le plafond de chaque île de 8 à 1 000, en préservant les habitants et les places réservées aux retours. La valeur initiale reste 360. Les logements restent nécessaires. À l’Empire, il faut 28 maisons pour 1 000 habitants.
- **Nexus** estime la capacité de simulation à partir de la population et du temps moyen par pas. La projection suppose une charge proportionnelle et un budget de 25 ms. Surveillez aussi les pics, notamment au changement de jour, avant de relever les plafonds.

La commande `node bench-magna.cjs` mesure localement le premier changement de jour, puis 500 pas par ville à 360 et 1 000 habitants synthétiques, ainsi que la taille de l’état brut et compressé. Elle ne simule ni joueurs connectés ni échanges entre serveurs.

## Urbanus 0.29.0 · Quartiers et services publics

Ouvrez le menu du village en haut à gauche, puis **Urbanus**. Le tableau de bord est disponible en solo et en ligne. En visite, vous pouvez consulter les cartes. Seuls les joueurs ayant les droits de construction peuvent modifier la voirie et les règles de croissance.

![Métropole de démonstration de 360 habitants](Metropole.png)

Les maisons changent de silhouette à partir de six occupants ou de huit pièces par personne. Un foyer qui dispose en moyenne de 24 pièces par habitant peut devenir un hôtel particulier. Dans les villes d’au moins 120 habitants, les logements de 14 personnes ou plus prennent la forme d’immeubles. Ces changements visuels ne modifient pas la capacité des maisons, qui reste déterminée par l’âge de la civilisation.

### Lire la carte

![Couverture des services dans la ville de test](Urbanus.png)

Choisissez **Densité**, **Richesse**, **Santé**, **Bonheur**, **Instruction** ou **Services**, puis touchez une maison. **Voir sur l’île** recentre le jeu sur le logement. La densité compte les personnes domiciliées dans un rayon de 60 unités de carte. La richesse est la moyenne des pièces du foyer, épargne comprise. La couverture globale indique la part des cinq services accessibles, pondérée par le nombre de résidents.

### Placer un équipement

Chaque type d’équipement peut être construit jusqu’à quatre fois. Les effets de deux bâtiments identiques ne se cumulent pas sur un foyer. Les coûts et les prérequis sont affichés dans Urbanus et Aetas.

| Équipement | Âge minimal | Rayon | Effet |
|---|---|---:|---|
| Parc | Village | 84 | +4 de bonheur par jour |
| École | Bourg | 130 | +8 d’instruction pour les enfants, +3 dès 16 ans. L’université ajoute 2 points. Chaque palier de 25 franchi dès 16 ans augmente la compétence professionnelle |
| Fontaine | Bourg | 66 | +2 de bonheur par jour |
| Poste de secours | Bourg | 150 | Protège les forêts proches et évite la baisse de bonheur causée par les fumées |
| Hôpital | Cité | 135 | +9 de santé par jour pour les résidents blessés |

Dès le bourg, le pavage coûte une pierre par tranche de 30 tronçons non pavés. Les habitants en déplacement autonome marchent plus vite sur ces voies. Les chemins tracés ensuite peuvent être pavés à leur tour.

L’extension automatique est désactivée par défaut. Tous les trois jours, à partir de 85 % de la capacité et tant que la population est inférieure au plafond de l’île, un quartier peut ajouter deux maisons et une rue pavée. Il faut une parcelle libre, 40 bois et 4 pierres en stock. Le chantier utilise 24 bois et 4 pierres.

Le fichier **index.html** reste autonome en solo. Pour une installation manuelle du serveur, ajoutez **urbanus.js** à côté de **engine.js** et actualisez le jeu et les pages d’administration. Les anciennes sauvegardes reçoivent les nouveaux indicateurs à leur chargement.

## Colonia 0.28.0 · Des avant-postes aux villages

En ligne, la barre de navigation rassemble **Monde**, **Archipel**, **Colonies**, **Civitas**, **Habitants**, **Messages** et **Chat**. Les raccourcis s’adaptent au rôle et au mode de jeu. Sur téléphone, la barre passe au-dessus des outils.

![Navigation de Colonia sur une île de démonstration](Colonia.png)

### Fonder un village

1. Incarnez un adulte et ouvrez **Monde**. Pour un récif libre, emportez deux bois et une pierre. Si vous avez déjà un avant-poste, rejoignez-le directement.
2. Sur un récif libre, marchez jusqu’au lieu souhaité et fondez votre avant-poste. Seul son fondateur peut choisir **Accueillir huit colons** pendant une escale sur place. Cette transformation est permanente.
3. Les huit adultes forment quatre couples. Le nouveau village utilise le relief du récif et vit sur le serveur du fondateur, même si le récif se trouve dans une autre région de la fédération. Ses constructions initiales sont placées par le moteur. L’avant-poste conserve sa position sur la carte mondiale. La mise à jour des autres serveurs peut demander plusieurs cycles de synchronisation.
4. Dans **Colonies**, consultez les familles, les ressources et les finances. Le propriétaire de l’île mère gère la colonie. Un citoyen fondateur peut consulter ses statistiques. La carte montre les couleurs des territoires et les liens de dépendance visibles.

### Gouvernement et économie

- Le gouverneur apporte chaque jour de jeu un bois pour un bûcheron, une pierre pour un mineur ou un vivre pour les autres métiers. Un successeur est choisi automatiquement en cas de départ.
- Les convois sont désactivés à la création. Si vous les activez et que le village dispose de moins de deux jours de vivres, la capitale en expédie 16 en conservant deux jours de réserves. Ils arrivent le jour de jeu suivant.
- L’impôt monétaire démarre à 0 %. Les autres choix sont 5, 10 et 20 %. Tous les trois jours, le village conserve au minimum 20 pièces ou deux par habitant si ce montant est supérieur. Sur le prélèvement calculé sur l’excédent, jusqu’à la moitié est distribuée aux adultes ayant moins de cinq pièces, à raison d’une pièce par personne. Le reste rejoint le trésor de la capitale. La contribution en bois d’Imperium est distincte.
- Un taux de 20 % peut provoquer une demande d’indépendance dès le quinzième jour. Les contributions sont alors suspendues. La reconnaissance de l’indépendance est définitive et interrompt les nouveaux convois automatiques.

Pour une installation manuelle, ajoutez **colonia.cjs** à côté de **imperium.cjs**. Les villages et leurs gouvernements figurent dans **village.json** sur le serveur du fondateur. Le coordinateur conserve les droits de fondation dans **viae.json** et les coordonnées dans **terrarum.json**. Sauvegardez les répertoires de données complets des deux côtés.

## Terrarum 0.27.0 · Carte du monde

Ouvrez **Chat → Societas → Viae → Ports**. Déplacez la carte avec le doigt ou la souris. Utilisez la molette ou les boutons **−** et **+** pour zoomer. **Mon île** et **Cap** recentrent la vue sur le départ et la destination. **Monde** cadre l’ensemble des territoires connectés.

![Carte de démonstration de Terrarum sur téléphone](Terrarum.png)

- Les coordonnées sont exprimées en milles de jeu. Le coordinateur réserve chaque position, même si le serveur quitte temporairement la fédération. Les nouveaux serveurs apportent leurs territoires et un récif si leur capitale accueille les visites et si les colonies sont autorisées.
- Les capitales servent de repères. Dans Viae, le brouillard masque les autres terres au-delà de 165 milles du port d’origine ou des escales découvertes. Les découvertes sont propres à chaque compte. Les autres cartes de gestion conservent leurs informations.
- Une traversée dure 8 secondes plus une seconde par tranche de 45 milles, avec un plafond de 60 secondes. Les navires en route sont visibles sur la carte. Gardez Viae ouvert ou rouvrez-le au retour pour retrouver le personnage et sa cargaison.
- Une fois à terre, touchez le sol pour marcher. Le serveur calcule le trajet sur une grille de 36 × 20 cases issue du relief partagé. Les bâtiments et les habitants proviennent d’un aperçu périodique du village. Le visiteur ne peut pas modifier les constructions du village hôte.
- Éloignez-vous du point de débarquement pour récolter une unité par escale. Les régions tropicales fournissent des vivres, les régions tempérées du bois et les régions boréales de la pierre. Ce climat régional détermine la récolte de voyage. La météo des villages conserve son propre cycle.
- Sur un récif libre, emportez deux bois et une pierre. Marchez jusqu’au lieu choisi puis cliquez sur **Fonder un avant-poste**. Le premier établissement est partagé par tous les voyageurs. Il compte comme village dans Nexus dès que le fondateur accueille les colons.
- Le propriétaire peut renommer son île dans Viae. Dans **Administration du monde**, choisissez un territoire puis **Renommer** pour modifier son nom, y compris celui de la capitale. Le rôle d’administration du serveur seul ne donne pas cette autorisation.

Pour un déploiement manuel, incluez **terrarum.cjs**. Le coordinateur stocke les positions et les découvertes dans **terrarum.json** et les avant-postes dans **viae.json**. Sauvegardez le répertoire de données complet. Déployez le coordinateur avant les membres.

## Viae 0.26.0 · Voyages dans la fédération

Dans une partie en ligne avec Foedus activé, ouvrez **Chat → Societas → Viae**. Choisissez un port sur la carte ou dans la liste. Les premiers caractères de l’identifiant du serveur permettent de distinguer deux ports portant le même nom. Les capitales ouvertes et les îles avec auberge peuvent accueillir les voyageurs si la diplomatie est active.

![Carte des escales sur mobile](Viae.png)

1. Incarnez un adulte et choisissez les pièces à emporter, jusqu’à 1 000. Tout le sac embarque. Le personnage reste rattaché à son île et suspend son activité pendant le voyage.
2. La durée de la traversée s’affiche avant le départ. Au quai, vendez une unité de marchandise ou achetez celles des autres voyageurs présents au même port. Une seule offre par voyageur est active à la fois.
3. Accomplissez une mission par escale. Livrez deux bois contre six pièces ou réservez une chambre pour une pièce et relevez les trois balises pour en gagner trois. Le quai et la carte du littoral représentent l’escale. Les rues du village distant ne sont pas encore jouables.
4. Cliquez sur **Rentrer**. Gardez Viae ouvert ou rouvrez-le après la traversée pour récupérer le personnage, les marchandises et les pièces. En cas de coupure, rétablissez la liaison avec le même coordinateur et rouvrez Viae. Le retour ne requiert pas que le port visité soit encore en ligne.

**Guildes du monde** permet de créer une compagnie maritime réunissant plusieurs serveurs. Chaque mission accomplie par un membre augmente le score commun. Les guildes locales gardent leur trésorerie et leur siège.

**Courrier** permet de commencer une conversation avec un joueur distant connecté, puis de lui écrire même hors ligne si son serveur reste connecté. Le coordinateur conserve en clair les 5 000 derniers courriers de la fédération. Chaque compte voit ses 60 derniers courriers. Le blocage dans Viae est distinct du blocage local.

### Exploitation

Mettez à jour le coordinateur puis ses membres. Le serveur requiert **viae.cjs** à côté de **server.cjs**. Le navigateur embarque **viae.js** dans **index.html**. Sauvegardez le répertoire de données complet. Le coordinateur conserve les escales, marchés, compagnies et courriers dans **viae.json**. Chaque serveur d’origine enregistre les départs et retours dans **village.json**. Les archives de village seules ne couvrent pas le registre du coordinateur. Faites rentrer les voyageurs avant de changer de monde ou de désactiver la fédération.

## Societas 0.25.0 · Vie sociale

En partie en ligne, ouvrez **Chat → Societas**. Dans **Joueurs**, choisissez **Écrire** pour contacter quelqu’un, même hors ligne. Vous pouvez aussi envoyer une demande d’amitié ou bloquer un contact.

![Conversation privée entre deux comptes de démonstration](Societas.png)

La fédération partage le nom et le statut des joueurs connectés, jusqu’à 64 par serveur. Les amitiés et les messages privés restent sur le serveur des comptes. Seuls les deux participants peuvent consulter la conversation dans le jeu. Le serveur conserve les 100 derniers messages de chaque conversation en clair dans le fichier de données **societas.json**, accessible à son administrateur système. Les bulles au-dessus des personnages affichent les paroles publiques de l’île pendant six secondes.

Pour les autres onglets, incarnez un habitant sur votre île.

- **Échanges** permet de donner des pièces ou de proposer des vivres, du bois ou de la pierre à un autre personnage connecté sur place. L’offre expire après deux minutes. Le vendeur conserve les objets jusqu’à l’acceptation. Vous pouvez aussi publier une commande prépayée pour le village.
- **Cité** permet de louer une maison pour sept jours de jeu (3 pièces), d’acheter un logement (40 pièces) ou de voter publiquement lors du scrutin. Les autres occupants gardent leur place.
- **Guildes** permet de réunir des joueurs de l’île autour de cinq livraisons. Les membres alimentent une caisse commune. Avec 20 pièces, le responsable peut aménager le siège dans sa maison. Si le dernier membre part, le solde revient à la cité.

Les installateurs incluent **social.cjs**. Si vous déployez manuellement, copiez aussi ce module à côté de **server.cjs** et sauvegardez le répertoire de données complet.

## Adventura 0.24.0 · Citoyens, contrats et chat

![Le carnet d’un citoyen dans un village de test](Adventura.png)

En mode personnage, ouvre **Carnet**. Le village propose une mission liée à la ressource la moins abondante par rapport à ses besoins. Les commerces disposant de fonds passent aussi des commandes. Accepte un contrat à la fois et utilise **Trouver**, puis **Travailler**. Le bouton **Aller livrer** apparaît lorsque le sac contient assez de marchandises. Entre dans le bâtiment demandé et choisis **Livrer la commande**. Le trésor ou le commerce verse la récompense à la livraison. Une mission bénévole augmente la réputation même si le trésor est vide.

- Chaque journée permet une livraison au village et une livraison à un commerce. La réputation améliore les primes dans la limite des fonds disponibles.
- Trois actions font progresser une compétence. La hache et la pioche améliorent la récolte. Fabrique-les avec le contenu du sac. La veste achetée en boutique économise de l’énergie.
- Fabrique une canne avec une unité de bois et choisis **Pêcher** pour rejoindre le rivage. La pêche est limitée à une prise par journée de jeu.
- Dans les bâtiments, clique sur le plancher ou utilise les flèches pour explorer les meubles. Au port, embarque avec un vivre pour la crique ou le récif. Ces sorties locales de huit secondes rapportent des vivres ou de la pierre, une fois par jour. Reste en mode personnage pendant la traversée.

### Accueillir un citoyen

En ligne sur un serveur avec îles personnelles, un joueur fondateur disposant d’un code personnel peut ouvrir **Coop → Mon profil · Invitations → Accueillir des citoyens sur mon île**. Partage ensuite le code habituel. Le nouvel inscrit choisit **Citoyen** pour rejoindre son parrain ou **Fondateur** pour obtenir sa propre île. L’accueil est fermé par défaut. Les deux inscriptions utilisent la même limite de dix invitations.

Un citoyen incarne un adulte disponible via **Mon personnage**. Le logement et le métier sont ceux de cet habitant. Les commandes de construction et les décisions du village restent réservées au fondateur. Le personnage est réservé à son citoyen même hors connexion. À son décès, un autre adulte disponible peut lui être attribué. Fermer l’accueil bloque les nouvelles arrivées sans exclure les citoyens déjà inscrits.

### Chat en ligne

![Conversation sur le serveur de test](Chat.png)

Le bouton **Chat** reste disponible en mode civilisation et personnage. **Mon île** regroupe les joueurs de l’île d’origine, même pendant une visite. **Monde** rassemble les serveurs Foedus actifs. Hors fédération, ce canal est propre au serveur. Les messages du monde portent les huit premiers caractères de l’identifiant du serveur. Un envoi en transit peut attendre une ou deux synchronisations de dix secondes.

Chaque fil conserve les 50 derniers messages en mémoire. Un redémarrage peut effacer cet historique. Les visiteurs peuvent lire. Les autres joueurs peuvent envoyer cinq messages de 240 caractères au maximum en dix secondes et retirer leurs propres messages. Les modérateurs et administrateurs peuvent retirer ceux de leur serveur, et ceux du coordinateur peuvent modérer le canal fédéré entier. Le chat ne fait pas partie des sauvegardes.

## Persona 0.23.0 · Incarner un habitant

![Lison dans sa maison](Persona.png)

Clique sur un adulte de ton île, ou ouvre **Habitants** et choisis sa fiche. Clique sur **Incarner**. Le personnage garde son métier, sa famille, son argent et son sac de 12 unités. Le reste du village poursuit sa vie pendant que tu le diriges.

| Action | Commandes |
|---|---|
| Marcher | Clique ou touche le sol, ou utilise les flèches, ZQSD ou WASD. |
| Travailler | Choisis un champ, une forêt ou un rocher. **Récolter** cherche un site disponible. À l’arrivée, appuie sur **Travailler**. Le sac reçoit jusqu’à deux unités et le surplus rejoint le village. |
| Rentrer | **Chez moi** ouvre la maison à l’arrivée. Tu peux te reposer ou déposer le contenu du sac dans les réserves. Une nuitée à l’auberge coûte deux pièces. |
| Manger | Utilise **Manger** quand le sac contient des vivres et que ton personnage a faim ou manque d’énergie. |
| Commercer | Dans un village avec marché, entre pour acheter ou vendre une unité au prix du jour. Le trésor finance les achats du village. Les réserves minimales restent protégées. |
| Discuter | Clique sur un autre habitant ou choisis **Parler**. Demande-lui des nouvelles de sa journée, de son travail ou du village. Une rencontre par jour peut modifier vos liens. |
| Quitter | **Civilisation** rend le personnage autonome. Échap ferme d’abord la conversation ou l’intérieur, puis ramène au village. |

Le mode fonctionne en solo, en coopération et sur ton île en ligne. En solo, entrer dans ce mode relance une partie en pause. Le serveur conserve la maîtrise du temps en ligne. Les visiteurs restent en observation. Un habitant ne peut avoir qu’un joueur aux commandes. La déconnexion, cinq secondes sans synchronisation ou le départ vers une autre île libèrent le personnage. Le sac persiste dans les sauvegardes. Lors d’une migration vers un autre serveur, son contenu rejoint les réserves de l’île de départ.

## Concordia 0.22.0 · Les îles de la fédération

![Carte de deux serveurs en environnement de test](Concordia.png)

Dans la partie en ligne, ouvre **Archipel → Concordia**. Choisis une île locale pour naviguer ou clique sur une île distante pour voir ses relations. Le port public reste visible même quand le serveur n’a encore aucun joueur. Les huit premiers caractères de l’identifiant distinguent les serveurs de même nom.

**Observer le village** affiche un aperçu en lecture seule. La carte montre le relief, une sélection de bâtiments et jusqu’à 20 habitants anonymes. Le membre transmet son port et jusqu’à trois autres îles toutes les dix secondes. Les grands archipels apparaissent progressivement. La carte regroupe les destinations par serveur, sans reproduire les distances.

- **Délégation** — Avec la diplomatie active sur les deux serveurs, 3 pièces passent du trésor de départ au trésor du port ou d’une île avec auberge. Le retour améliore le moral de 1 point. Une visite refusée est remboursée.
- **Traité** — Deux îles de joueurs disposant d’une ambassade peuvent signer un accord réciproque. Chaque île choisit un seul partenaire. Tant que les signatures sont actives, chaque trésor reçoit 2 pièces par échange confirmé. Chacun peut retirer sa signature.
- **Commerce et migrations** — Les règles locales restent prioritaires. Active le commerce automatique des deux côtés et construis un chantier naval par île. Les départs volontaires restent soumis à l’accueil, au logement et aux réserves de la destination.

Dans **Monde → Foedus**, consulte les ventes, l’épargne et le patrimoine des serveurs en ligne. Les ventes additionnent les derniers jours de jeu locaux, dont la durée peut varier. Les courbes Foedus incluent aussi le pas moyen de simulation le plus lent. La répartition automatique des invitations exclut les serveurs dont le pas moyen dépasse 50 ms ou qui disposent de moins de 512 Mio libres.

### Sauvegardes entre serveurs

Les deux sens se configurent séparément dans **Nexus → Foedus** sur des machines de confiance. Pour recevoir une copie du coordinateur, voir Custos. Pour le sens inverse, le coordinateur doit choisir **Autoriser les dépôts** pour le membre, puis le membre doit cocher **Envoyer une copie** et appliquer ses préférences. Ces transferts sont désactivés par défaut.

Le coordinateur vérifie la copie du membre avant de remplacer la précédente dans le dossier des données sous le nom `custos-member-<UUID>.gz`. Le dépôt est fractionné, avec un intervalle minimal de cinq minutes entre deux sauvegardes complètes. Limites de 6 Mio compressés et 48 Mio décompressés. Les copies incluent les propriétaires et la simulation, sans comptes d’accès, mots de passe ni clés. Pour extraire une copie dans un fichier neuf, exécuter `node deploy/recover.cjs copie.gz UUID_DU_MEMBRE sortie.json`. La reprise d’un membre est manuelle.

## Mercatura 0.21.0 · L’économie du village

![Prix, commerces et évolution des ventes](Mercatura.png)

Clique sur le nom de ton île en haut à gauche, puis sur **Mercatura**. Chaque commerce ouvre son plan dans les âges. Le marché, la boulangerie et la boutique deviennent accessibles au Bourg. Le pain utilise les vivres excédentaires et complète les repas habituels. Les vêtements améliorent le moral. L’entrepôt limite les pertes. La taverne accueille les habitants le soir. L’auberge estime la fréquentation à partir du port et des importations. Le comptoir rapporte des pièces sur les exportations.

Le salaire dépend du métier, des besoins, du savoir-faire et du service en commerce. L’impôt suit la loi de Civitas. La fiche de chaque habitant indique ses avoirs, dont la part épargnée à la banque. Les intérêts viennent de la caisse commerciale. Avec un marché et au moins 45 pièces, un adulte peut acheter son foyer libre pour 40 pièces. Les enfants se partagent les pièces héritées, le premier reçoit le titre de propriété. À défaut, le conjoint hérite puis, sans héritier, les pièces reviennent au trésor.

La première clôture a lieu au prochain jour de jeu, sans modifier l’horloge des parties existantes. Le graphique conserve 30 jours. Les menus des courbes de l’administration proposent les indicateurs économiques des îles hébergées sur le serveur. Les flux maritimes y correspondent au dernier jour clôturé.

Dans **Monde** ou **Nexus**, ouvre **Foedus · Fédération**. Le compteur indique les serveurs en ligne, y compris le serveur local. Les huit premiers caractères de chaque identifiant permettent de distinguer deux serveurs de même nom. Un membre autorisé en attente n’a pas encore établi la liaison.

## Custos 0.20.0 · Exploitation de la fédération

Dans **Nexus → Configurer un nœud**, l’assistant suit l’activation de Foedus, l’autorisation du membre et son premier signal. La carte est interactive. Sélectionnez un serveur pour afficher sa latence, sa charge et ses derniers échanges ou migrations. Les alertes couvrent notamment les interruptions de connexion, les versions inconnues ou incompatibles, les erreurs de sauvegarde et le manque de place. Le journal conserve les 80 dernières opérations et alertes.

**Placement des îles.** Le membre doit accepter les demandes d’invitations et le coordinateur activer la répartition. Pour chaque invitation de joueur créée dans l’administration du coordinateur, Custos compare les places disponibles, le temps de simulation, le CPU, la population et le nombre d’îles. La réponse du serveur retenu peut demander jusqu’à 18 secondes. L’invitation est créée, utilisée et révocable sur ce serveur. Les invitations de visiteurs et les codes personnels restent locaux. La maintenance écarte un nœud des placements automatiques. Elle ne déconnecte personne.

**Secours.** Le coordinateur choisit les membres de confiance dans Nexus. Chaque membre doit accepter la conservation des copies. Le monde du coordinateur est alors transmis en HTTPS environ toutes les cinq minutes (limites de 6 Mio compressés et 48 Mio décompressés). La copie contient la simulation, les identifiants des propriétaires et les passages, sans la base des comptes, les mots de passe ou les clés. Après plus de 35 secondes sans signal, un membre de secours démarre une simulation isolée à partir du dernier état vérifié. Les îles en pause le restent. Le membre sauvegarde cette branche toutes les 30 secondes et l’arrête au retour du coordinateur. Aucune fusion automatique ne remplace le monde actif. Les serveurs membres conservent leurs propres sauvegardes locales.

**Mises à jour.** Nexus annonce la version cible et compare les versions déclarées. La commande de déploiement est réservée au poste SSH de l’opérateur. Les opérations Linux et la récupération sont détaillées dans [le guide de déploiement](deploy/README.md).

## Foedus 0.19.0 · Fédération sur invitation

![Deux serveurs sur le réseau de test](Foedus.png)

Un monde fédéré réunit un coordinateur et jusqu’à seize serveurs membres. Son identifiant est celui du coordinateur. Chaque serveur Internet conserve ses îles et ses comptes. Les nouvelles îles sont hébergées par le serveur où le joueur crée son compte. Les autres membres reçoivent les noms des îles, les effectifs, les options d’échange et les mesures de latence et de simulation. Les sauvegardes et les comptes demeurent locaux. Atlas reste facultatif.

### Ajouter un serveur

1. Installer la version 0.19.0 en mode Internet derrière HTTPS sur les deux machines. Autoriser les requêtes POST vers /foedus sur le coordinateur. Le proxy fourni le fait déjà. Les membres initient les connexions. Les modes public et privé sont compatibles.
2. Sur les deux serveurs, ouvrir **/monde → Foedus → Activer la fédération**. Un monde neuf reste isolé par défaut.
3. Copier l’identifiant **Ce serveur** du membre. Dans **/nexus → Foedus** sur le coordinateur, saisir cet identifiant et cliquer sur **Autoriser un membre**.
4. Transmettre le lien secret à l’administrateur du membre par un canal privé. Le coller dans le Nexus du membre, vérifier l’adresse du coordinateur puis cliquer sur **Rejoindre le monde**. Comparer les identifiants de monde et la carte des connexions.
5. Pour suspendre un membre, utiliser **Suspendre** dans le Nexus du coordinateur. **Nouveau lien** invalide le précédent. Sur le membre, utiliser **Renouveler la connexion** avec ce nouveau lien. Conserver foedus.json et les sauvegardes système hors du répertoire servi publiquement.

### Jouer entre serveurs

Dans **Archipel → Carte**, autoriser le commerce automatique ou les migrations. Dans **Archipel → Foedus**, choisir le serveur et son île puis le lot à échanger ou le départ d’un volontaire. Les deux îles doivent autoriser cette activité. Le commerce exige deux chantiers navals et des réserves suffisantes. Un adulte volontaire sans conjoint ni enfant mineur peut partir depuis une île de plus de douze habitants. Il conserve son nom, son âge, sa santé, son métier, ses compétences, ses pièces, ses traits et son rêve. Il commence un nouveau carnet et une nouvelle lignée à destination.

Les serveurs échangent un signal toutes les dix secondes. Après 35 secondes sans nouvelles, un membre apparaît hors ligne. Les îles continuent leur simulation locale si le coordinateur tombe en panne. Les passages attendent une confirmation, à raison d’un envoi en attente par serveur destinataire. Une réponse perdue peut être redemandée sans seconde livraison. Un refus restitue les ressources ou le voyageur. Une archive antérieure à un transfert ne peut pas être restaurée isolément depuis l’interface. Pour une reprise complète, coordonner les sauvegardes système des membres concernés.

Les membres doivent être de confiance. Ils font autorité sur leur propre économie. Les courbes **Foedus** cumulent les serveurs actifs et les indicateurs locaux restent distincts. La version 0.19.0 ne déplace pas automatiquement les îles entre machines et ne réplique pas une île en cas de panne.

## Tempus 0.18.0 · Vie quotidienne et statistiques

En mode **24 heures**, le soleil, les lumières et les occupations des habitants suivent l’heure du fuseau choisi dans **/monde → Mundus**. Le fuseau initial est Europe/Paris. Les habitants ont des horaires légèrement décalés. Ils rentrent pour les repas, travaillent, jouent ou retrouvent des proches avant de dormir. Leur fiche indique la période et l’activité en cours. Les déplacements et les animations restent visibles sans accélérer le calendrier. Les rations sont toujours comptées au changement de jour de simulation. Une pause fige la simulation. À la reprise, l’éclairage retrouve l’heure locale.

![Tableau de bord Nexus sur un serveur de test](Pulse.png)

Dans **/nexus**, consultez les connexions, le CPU du processus (100 % par cœur), sa mémoire résidente, le volume du dossier de données et la place libre sur son disque. Les annuaires configurés affichent l’état et le temps de réponse de la dernière annonce réussie. Dans **/monde**, la population inclut toutes les îles du monde local, colonies et civilisations autonomes comprises. La fréquence cible est de 20 pas par seconde. La durée d’un pas mesure le travail de simulation, hors attente.

Les deux courbes sont configurables sur 15 minutes, 1 heure ou 24 heures. Les relevés commencent à l’installation. Le serveur garde un point toutes les 5 secondes en mémoire pendant 15 minutes et un échantillon par minute pendant 24 heures dans metrics.json. Le stockage est mesuré chaque minute. Les interruptions prolongées laissent un espace vide.

Atlas référence des mondes distincts. Le compteur de serveurs inclut le nœud local et les serveurs ayant annoncé leur présence à cet annuaire depuis moins de 90 secondes. Leurs joueurs et habitants restent séparés des totaux locaux. Les nœuds 0.18.0 publient aussi la durée moyenne de simulation en millisecondes par pas à leurs annuaires configurés. Seuls les administrateurs de l’annuaire intégré voient cette donnée. Le CPU, la mémoire et le disque ne sont pas publiés.

## Imperium 0.17.0 · Territoires et ambitions

Dans le monde Internet, ouvrez **Archipel** depuis votre île. Les boutons **Imperium**, **Diplomatie** et **Histoire** regroupent les décisions territoriales, les négociations et les chroniques partagées.

![Négociations dans l’archipel](Imperium.png)

- **Colonie** — Terminez une expédition dans Maris. À partir de 24 habitants, une capitale possédant un chantier naval peut consacrer 30 bois, 8 pierres et 24 vivres à la fondation après avoir réservé deux rations par habitant. Une seule fondation par capitale. Huit nouveaux colons peuplent l’atoll. Le village se développe seul et peut contribuer deux bois tous les trois jours. Envoyez 16 vivres pour le soutenir. La carte relie les territoires dépendants à leur capitale.
- **Indépendance** — Une colonie peut la demander à partir du jour 15 si elle compte 24 habitants ou si son bonheur passe sous 55 %. Elle la réclame au plus tard au jour 35 et suspend sa contribution. La capitale décide de la reconnaître. Cette décision est définitive.
- **Diplomatie** — Sélectionnez une destination. Une ambassade permet de proposer un traité commercial (durée des trajets réduite de 25 %) ou un pacte de non-agression. Une seule signature ne suffit pas. Les civilisations autonomes répondent au changement de jour. La réputation correspond à la moyenne des opinions bilatérales.
- **Défense** — Chaque garde conserve son métier et apporte un point de défense. Une caserne accueille jusqu’à six adultes de 18 à 64 ans. La formation coûte cinq vivres. Tour et fortifications apportent deux et quatre points. Les bâtiments sont placés automatiquement. Si la piraterie est active, trois points cumulés aux deux extrémités d’une route protègent le convoi.
- **Administration** — Dans **/monde → Imperium**, sept options règlent la colonisation, l’indépendance, les traités, la défense, la piraterie, les raids et les chroniques. Piraterie et raids sont désactivés par défaut. Les raids sont limités aux civilisations autonomes rivales. Ils coûtent au plus quatre bois au défenseur. Les chroniques montrent les 40 derniers événements enregistrés avec le jour local de leur île d’origine.

## Mundus 0.16.0 · L’archipel vivant

Cliquez sur le nom du village **☰** pour accéder à la population, aux recherches, au conseil, à Maris, à Terra et à l’aide. Dans **Archipel**, sélectionnez une destination pour consulter sa culture et ses relations avec votre île. Un clic sur une île lance une visite en observation. Les pointillés dorés indiquent les alliances et les traits blancs suivent les convois en mer.

Le commerce automatique et les migrations sont désactivés par défaut pour chaque joueur. Le commerce nécessite un chantier naval. Les offres manuelles restent possibles. Pour une migration, les deux îles doivent l’autoriser. Un adulte sans conjoint ni enfant mineur peut partir une fois en cas de crise ou de surpopulation si une île possède des vivres et un logement. Il emporte ses compétences, ses pièces et ses souvenirs.

Dans **/monde → Mundus**, un administrateur du monde peut fonder une civilisation à la fois (plafond initial de 5, réglable jusqu’à 20), consulter le classement et le journal diplomatique, ou modifier le temps pour toutes les îles. Le réglage classique conserve les vitesses existantes et un an de vie par jour de jeu. Sur le serveur Internet, un jour classique dure 50 secondes à ×1 et 30 minutes quand le propriétaire est absent. Une durée fixe de 1 h ou 24 h s’applique aussi hors connexion tant que le serveur persistant tourne. La pause reste prioritaire. Le vieillissement se règle séparément, à raison d’un an tous les 1, 7, 30 ou 365 jours de jeu.

## Civitas 0.15.0 · L’assemblée du village

Le bouton **Civitas** ouvre le résultat des élections, le budget et les pétitions. Les habitants de 18 ans et plus élisent un chef et deux conseillers dès le jour 3, avec au moins trois adultes. Sur une ancienne sauvegarde, le premier scrutin se tient au prochain changement de jour, au plus tôt le jour 3. Le mandat dure dix jours. Les trois candidatures sont retenues selon les compétences, les traits, le bonheur et les amitiés. Les voix dépendent des programmes, des besoins et des relations. À égalité, le mérite puis l’ordre d’arrivée départagent les candidats.

Une seule loi s’applique à la fois. Trois jours après le dernier vote, un joueur peut soumettre une pétition qui sera votée le lendemain. Sans pétition, le conseil propose une loi après cinq jours ou lors de l’élection. Il faut une majorité absolue. Un compte visiteur ou en déplacement peut consulter les résultats.

Les adultes gagnent entre 3 et 6 pièces par jour selon leur expérience et versent de 0 à 2 pièces selon la loi. Le trésor finance le service adopté et, si nécessaire, des vivres de secours. La fortune de chaque personne apparaît dans Anima. Les manifestations peuvent provoquer des élections anticipées et un foyer de hameau durablement mécontent peut obtenir son autonomie fiscale. Ces règles concernent les habitants simulés. Les mandats ne confèrent aucun droit d’administration.

**Affichage** · Cliquer sur le compteur de population puis choisir 15, 40, 80 ou tous les habitants. Le plafond de 40 par défaut reste local au navigateur. Les habitants hors affichage continuent de travailler, de vivre et de voter. La fiche de la personne suivie et le chef ont priorité sur la carte.

![Assemblée du village et lois](Civitas.png)

## Orbis 0.14.0 · Installation, administrations et invitations

**Solo** · Ouvrir index.html dans un navigateur. Aucun compte requis.

**Windows x64** · Extraire tout le paquet portable, puis ouvrir Jouer-ensemble.cmd. Node.js est inclus dans ce paquet. Avec les sources Git uniquement, installer Node.js 22 ou plus récent. Sous Linux ou macOS, lancer `node launcher.cjs`. Choisir son PC ou son réseau local. Au premier lancement, ouvrir le lien d’inscription affiché dans le terminal. Ce lien crée un joueur et expire après une heure. Les deux liens d’administration sont personnels et changent au redémarrage. Pour mettre à jour le paquet, arrêter le serveur, sauvegarder .orbis, puis extraire les nouveaux fichiers au même endroit en conservant .orbis.

**Serveur Internet** · Consulter le [guide Linux et Nginx](deploy/README.md). Le serveur héberge actuellement un seul monde, avec plusieurs îles en mode Internet.

| Espace | Autorisations |
|---|---|
| /nexus · Serveur | Réglages techniques, réseau, Atlas, mises à jour et archives |
| /monde · Monde | Temps, génération, restauration, gestion des joueurs et modération |

Les clés sont distinctes. Les deux espaces permettent de créer des invitations sans plafond de création via **Communauté et accès**. La clé du monde permet de déléguer l’administration à un compte via le rôle **Admin du monde**. Ce rôle n’accorde aucun accès à la gestion du serveur. L’isolation est applicative, une personne disposant d’un accès système complet peut lire les deux clés.

Une invitation est obligatoire pour toute inscription, y compris en mode public. Les comptes existants peuvent se connecter sans code. Dans **Coop → Mon profil · Invitations**, chaque joueur ou modérateur trouve un code personnel permanent et son solde. Il permet dix inscriptions réussies au total sur ce serveur. Les visiteurs ne parrainent pas de joueurs. Les codes administratifs sont à usage unique. Les limites de capacité des comptes et des connexions restent distinctes des invitations.

## Anima 0.13.0

Clique sur un habitant, puis sur **Anima · Carnet de vie**. Les flèches permettent de passer d’une personne à l’autre. **Suivre** centre la caméra sur l’habitant. On peut aussi passer par le compteur de population pour retrouver quelqu’un.

Chaque habitant possède trois traits, un métier préféré et un rêve. Un enfant hérite d’au moins un trait d’un de ses parents. Les habitants peuvent rendre visite à un ami, aider un proche malade, se reconvertir ou rejoindre un hameau disposant de places libres. Une pénurie peut susciter une récolte ou une coupe de bois collective. Le réglage des installations dans Natura permet de suspendre les déménagements spontanés vers les hameaux.

Le carnet conserve jusqu’à douze souvenirs par habitant vivant. Sur une partie antérieure à Anima, il commence à la mise à jour. Les liens de famille et les métiers existants sont conservés. Les pensées sont des phrases choisies d’après l’état de l’habitant. Les décisions sont simulées dans le navigateur en solo et sur le serveur en multijoueur, sans appel à un service externe.

![Le carnet de Marin dans Anima](Anima.png)

## Natura 0.12.0

Clique sur **Natura** en haut à droite pour consulter la saison et les événements de l’île. Chaque saison dure six jours de jeu. Le printemps et l’automne favorisent les récoltes, l’été favorise la pêche. En hiver, les habitants consomment une ration supplémentaire par groupe de quatre. Un puits réduit les effets des incendies et protège les champs de la sécheresse. Un aqueduc écourte les crues.

- Clique sur un troupeau pour repérer un cerf, un mouflon sauvage ou un animal domestiqué. Les petits naissent au printemps dans la nature.
- Au stade Village, construis une **bergerie** pour 16 bois et 2 pierres. Le berger domestique deux mouflons et récolte du lait. Dès le Bourg, la **pépinière** coûte 14 bois et 2 pierres. Le forestier aide les arbres à repousser. Après cinq coupes ou dix extractions, les ressources se renouvellent plus lentement.
- Dès le jour 12, tous les six jours, une famille peut construire une maison en lisière de forêt pour 12 bois si elle trouve une parcelle. Il faut 15 habitants, 60 bois en réserve et 70 % de bonheur. Le hameau peut atteindre trois maisons. Les installations sont activées par défaut et peuvent être suspendues dans Natura.
- Sur une île visitée, les commandes d’aménagement et d’installation sont désactivées. Le contrôle du temps multijoueur reste réservé à l’administration du monde.

![Le carnet Natura en automne](Natura.png)

## Aetas 0.11.0

Ouvre **Aetas** pour consulter les six âges. Les deux conditions sont cumulatives. Une baisse de population ne retire jamais un âge acquis. La capacité de chaque maison augmente automatiquement, dans la limite du plafond de l’île (360 par défaut).

| Âge | Habitants | Jour minimum | Places par maison | Nouveaux plans |
|---|---:|---:|---:|---|
| Fondation | 8 | 1 | 4 | Maison, champ |
| Village | 15 | 7 | 6 | Grenier, puits, ferme |
| Bourg | 30 | 14 | 10 | Forge, marché, école |
| Cité | 60 | 21 | 16 | Murailles, caserne, bibliothèque |
| Royaume | 120 | 32 | 28 | Château, ambassade, académie |
| Empire | 250 | 48 | 36 | Université, aqueduc |

Construis une quatrième maison pour dépasser 12 habitants. Chaque onglet d’Aetas affiche uniquement les recherches de l’âge sélectionné. Les premières apparaissent au Village. Reviens à cet onglet pour acquérir les prérequis des recherches du Bourg avec tes points de savoir. Une affinité liée aux cultures, à la carte ou à la spécialité de l’île réduit le coût d’une première découverte. La ferme puis l’irrigation permettent de nourrir une grande population.

Les enfants peuvent reprendre à 16 ans le métier et une partie de l’expérience d’un parent. L’académie double cet héritage. Belle-Rive gère ses constructions et ses recherches de manière autonome dans l’archipel public. Chaque joueur garde la main sur ses propres décisions.

![Panneau des âges et des recherches](Aetas.png)

## Maris 0.10.0

Dans **Maris**, consulte les plans et les stocks, puis choisis **Placer**. Les zones vertes indiquent les emplacements possibles. La population et le jour du village doivent tous les deux atteindre le seuil. Chaque plan obtenu reste disponible, même après un décès. Si tu reprends une ancienne partie, le jeu vérifie ces critères au chargement. Les habitations et les champs restent disponibles dès le début.

| Plan | Population | Jour | Coût | Emplacement et effet |
|---|---:|---:|---|---|
| Port | 10 | 3 | 14 bois | Plage reliée au village, face à la mer. La barque rapporte 3 poissons par jour. |
| Chantier naval | 12 | 5 | 20 bois, 3 pierres | Terrain libre à 110 unités au plus du port. Ouvre les expéditions, le commerce et la production de spécialités. |
| Phare | 16 | 9 | 18 bois, 6 pierres | Côte, après le chantier naval. Divise la durée des voyages par deux et double la production de spécialités. |

Pour passer de 12 à 16 habitants, construis une quatrième maison et garde assez de vivres pour les naissances.

![Panneau Maris pendant une partie de test](Maris.png)

Chaque île produit de l’ambre, des perles ou du corail dès la construction du chantier. Une expédition coûte 5 vivres et 3 bois. La goélette rapporte une autre spécialité après 40 secondes de simulation, ou 20 avec le phare. Dans l’archipel en ligne, la première expédition révèle l’Atoll des Brumes, une île sauvage que l’on peut visiter.

Sur le serveur Internet, les deux partenaires doivent avoir un chantier naval pour commercer. Une offre ne réserve aucun stock. À l’acceptation, le serveur vérifie les quantités et la disponibilité des bateaux, débite les deux lots et enregistre les cargaisons en transit. La livraison suit l’horloge de chaque île. Une alliance acceptée réduit de moitié la durée des trajets commerciaux. Le village autonome de Belle-Rive échange directement ses surplus et peut construire des maisons ou des champs selon ses besoins.


## Archipelago 0.9.0

Sur le serveur Internet, chaque compte dispose d’une île avec son propre terrain, ses habitants, ses ressources et son horloge. Le rôle dépend du code utilisé. Une invitation en lecture seule ou un déclassement en visiteur désactive la construction et le contrôle du temps. Le mode réseau local classique conserve le village coopératif partagé.

![Carte de trois îles sur le serveur de test](Archipelago.png)

- Dans **Archipel**, clique sur une île ou choisis une destination puis **Naviguer**. Dézoomer au-delà du niveau minimum ouvre également la carte. Les boutons + et − changent son échelle. **Mon île** te ramène chez toi.
- Les îles sont visitables en lecture seule par les membres du serveur. Le bateau représente la traversée entre deux destinations. Les lieux restent fixes sur la carte commune. Les visites sont distinctes des voyages marchands de Maris.
- À la première migration, le village existant devient le port de Belle-Rive. Les anciens comptes visiteurs issus des inscriptions libres, hors liste blanche et non bannis, deviennent joueurs sur leur île. Les comptes invités conservent leur rôle. Limite de 64 comptes par archipel pour cette version, avec 16 connexions simultanées par défaut.
- Dans /monde, choisir le territoire pour le surveiller, le mettre en pause ou le régénérer. La régénération demande que personne ne soit sur cette île. Une restauration concerne tout l’archipel et demande que tout le monde soit déconnecté. Une archive antérieure à la création d’une île laisse cette dernière intacte.
- Le serveur utilise le protocole 4 et le format de sauvegarde 3. Les anciens formats 1 et 2 restent lisibles. Recharger les pages et se reconnecter après la migration.


## Installation du serveur

**Orbis Online 0.8.0** ajoute un accueil avec les compteurs du monde, le jeu partagé, un annuaire Atlas intégré et une administration protégée par clé. Consulter le [guide Linux et Nginx](deploy/README.md) pour installer le service ou appliquer une mise à jour depuis GitHub.

![Accueil du serveur Internet](Online.png)

En mode Internet, ouvrir /solo pour retrouver la partie locale du même domaine, /coop pour le village partagé, /atlas pour les mondes et /nexus pour administrer le serveur. L’image de l’accueil est une illustration. Les compteurs sont actualisés toutes les 15 secondes.

Quand son propriétaire est absent, chaque territoire Internet persistant avance d’un jour en 30 minutes. Une pause explicite reste prioritaire. Au retour du propriétaire, la vitesse choisie reprend. Quand les familles du village ne peuvent plus former de couple, un nouvel adulte peut s’installer dans un logement libre.

## Installation et mise à jour du site solo

Pour jouer hors ligne, ouvrir **index.html**. Pour un hébergement web statique, copier ce seul fichier à la racine publique du site. Il embarque le jeu solo et ne nécessite ni PHP, ni Node.js, ni accès au dépôt. Ne pas publier le dossier de travail, les archives ou les données du serveur.

**Belle-Rive.html** reste une copie identique pour les parties locales existantes. Continuer à ouvrir ce fichier à son emplacement d’origine pour conserver les sauvegardes locales. Sur le web, garder le même domaine et le même protocole.

1. Prendre le fichier index.html à la racine de la version choisie. Après modification des sources, exécuter `node publication.cjs` pour reconstruire les deux fichiers et afficher le SHA-256.
2. Sauvegarder la page actuelle hors du répertoire public. Transférer le nouveau fichier sans conversion de fins de ligne et remplacer index.html par renommage sur le même système de fichiers.
3. Vérifier la page et ouvrir la fiche d’un habitant. Pour orbis.cloudfr.net, exécuter `node publication.cjs --check` pour comparer le SHA-256 du site au fichier local. Restaurer la sauvegarde en cas d’erreur de publication.

Le serveur coopératif s’installe séparément avec Nexus.

## Orbis Vitae 0.7.0

![Les besoins et les proches de Lison](Vitae.png)

- Cliquer sur le compteur des habitants pour choisir une personne, suivre ses déplacements et explorer sa famille. La fiche montre la faim, l’énergie, la santé, le bonheur, les amis et les rivaux. Les liens de parenté sont enregistrés pour les naissances à partir de cette version.
- Les agriculteurs, bûcherons, mineurs, pêcheurs et artisans travaillent selon leurs spécialités et les besoins du village. Le compteur des vivres ouvre le grenier. Au moulin, deux bois et une pierre donnent deux outils pour améliorer les récoltes de bois et de granit.
- Construire une maison accessible à au moins 125 unités du centre pour permettre à un couple de fonder un hameau. Quand il dispose d’un adulte et que le village a un outil, le hameau échange trois vivres contre cet outil une fois par jour. Les hameaux font partie du même monde et partagent les réserves.


## Orbis Terra 0.6.0

Dans **Terra**, choisissez une petite île, une grande île, un archipel, un continent ou Magna pour davantage de terres. Essayez **Archipel** avec la graine **Opale-3187**. Vous pouvez prévisualiser le monde avant de confirmer. Une même graine avec le même relief et le même générateur reproduit le terrain et les ressources de départ. Les cinq reliefs utilisent une carte de 640 × 360 unités et le même village central.

![Choix du monde et aperçu de l’archipel](Terra.png)

- **En solo**, le menu Belle-Rive permet de revenir au monde précédent. Une seule partie précédente est conservée par navigateur et par adresse.
- **Sur un serveur**, l’administrateur du monde choisit **Créer un monde** dans /monde après déconnexion des joueurs. Une archive est créée avant le changement. Les comptes et les réglages sont conservés. Les joueurs peuvent consulter la graine dans Terra.
- **Observer** indique la fertilité du sol. Un champ donne de 2 à 4 vivres par récolte. La pluie raccourcit le délai de repousse. La neige et les collines ralentissent les habitants. Les sommets sont infranchissables. Cliquez sur l’heure pour consulter la météo du lendemain.
- **Retirer** sur un rocher rapporte trois pierres. **Terre** en consomme une en eau profonde. Reliez les îlots au village pour y construire. Utilisez la molette ou pincez la carte sur écran tactile pour zoomer.

### Migration vers Terra

Avant la mise à jour, sauvegardez le dossier de données du serveur à l’arrêt. Cette version lit les anciennes parties et préserve leur carte classique. Les nouvelles sauvegardes serveur utilisent le format 2. Le protocole réseau passe à 3. Mettez à jour le serveur et rechargez les onglets des joueurs. Pour revenir à une ancienne version, utilisez la copie des données effectuée avant la migration.

## Jouer

Cliquez sur un personnage puis sur Suivre. Pour arrêter le suivi, appuyez sur Échap. Le menu Belle-Rive explique les règles. Le journal indique le prochain objectif. Pour dépasser 12 habitants, construisez une quatrième maison. Si les vivres diminuent, ajoutez des champs. Les habitants empruntent des trajectoires simples et peuvent traverser les bâtiments.

Le fichier conserve son nom d’origine pour que les joueurs puissent rouvrir leur partie locale au même emplacement.

## Coopération sur réseau local

Deux personnes peuvent gérer le même village. Chacune dispose de sa caméra et voit le curseur de l’autre. Les matériaux et les constructions sont partagés. En multijoueur, seul l’administrateur règle la vitesse et la pause dans /monde, y compris sur les îles personnelles.

### Sous Windows

1. Sur le PC qui héberge, lancer **Jouer-ensemble.cmd** avec Node.js 22 ou plus récent. Le lanceur peut aussi utiliser la version de Node fournie avec Codex.
2. Choisir **1** pour tester avec deux navigateurs sur ce PC, ou sélectionner l’adresse du réseau local commun aux joueurs.
3. Ouvrir le lien **Orbis Nexus** sur le PC hôte. Dans **Communauté et accès**, créer une invitation par personne, y compris pour soi-même. Ouvrir son propre lien et envoyer uniquement le lien de l’autre joueur à ce dernier.
4. Choisir un pseudo et un mot de passe dédié de 12 à 128 caractères, puis **Créer mon compte**. Pour revenir, ouvrir le lien de connexion au village (`/coop`) et choisir **Se connecter**.
5. Garder la fenêtre du serveur ouverte. Utiliser **Ctrl+C** pour arrêter le serveur. Au prochain lancement, le village et les comptes seront restaurés. Le lien administrateur change à chaque démarrage.

### En ligne de commande

Dans le dossier du jeu, exécuter `node launcher.cjs` pour choisir l’interface ou `node server.cjs` pour écouter sur 127.0.0.1:8787. Les variables ORBIS_HOST et ORBIS_PORT permettent de préciser l’adresse et le port de server.cjs.

Le serveur tourne sans dépendance externe. Il conserve un monde dans `.orbis/village.json`, indépendamment des sauvegardes solo. Il enregistre après chaque commande et toutes les cinq secondes. Par défaut, quand aucun navigateur ne donne signe de vie pendant cinq secondes, la simulation se met en pause.

**Réseau et confidentialité.** Par défaut le serveur local utilise HTTP en clair. Réserver ce mode aux essais sur un ordinateur ou sur un réseau de confiance, avec des mots de passe dédiés. Pour utiliser HTTPS, renseigner les chemins des fichiers PEM dans `ORBIS_TLS_CERT` (chaîne de certificats) et `ORBIS_TLS_KEY` (clé privée conservée hors dépôt), avant le lancement. Le certificat doit couvrir l’adresse choisie et être reconnu par les appareils. Aucun port Internet n’est ouvert automatiquement. Ne pas exposer ce mode local directement sur Internet ni placer un proxy local devant Nexus, car le contrôle de proximité repose sur l’adresse du pair TCP.

## Orbis Atlas 0.6.0

![Liste des mondes Atlas pendant un essai local](Atlas.png)

Depuis **Jouer-ensemble.cmd**, ouvrir l’adresse Atlas affichée au démarrage ou le bouton **Atlas** dans Nexus. Le serveur du village fournit cette page sur `/atlas`. Aucun annuaire distant n’est imposé.

### Rejoindre un monde

- **Mes serveurs** enregistre l’adresse de jeu d’un serveur privé ou public. Ajouter l’adresse de base ou le lien de connexion `/coop`, sans code d’invitation. Pour créer un compte privé, utiliser d’abord son invitation dans le navigateur.
- **Annuaires** accepte jusqu’à six adresses de consultation. Les résultats sont regroupés par adresse de serveur. Une étoile conserve le monde dans les favoris.
- Les adresses personnelles et les favoris sont enregistrés dans le navigateur, pour cette origine Atlas. Ils ne sont jamais ajoutés aux annonces. Le navigateur interroge directement les mondes enregistrés ainsi que les annuaires choisis. Pour les autres annonces, le bouton **Tester** vérifie la réponse du serveur.
- **Rejoindre** ouvre le monde dans un autre onglet. Un protocole incompatible, un serveur complet ou un échec du test empêchent de rejoindre depuis la fiche. Une annonce seule ne garantit ni l’identité ni la disponibilité du serveur. Vérifier son adresse. Un navigateur peut bloquer les requêtes vers une adresse locale ou HTTP depuis un site HTTPS.

### Héberger un annuaire de communauté

1. Lancer **Lancer-Atlas.cmd** et choisir l’interface réseau. Autre possibilité, exécuter `node atlas.cjs` (par défaut sur `127.0.0.1:8790`, variables `ATLAS_HOST` et `ATLAS_PORT`). Pour HTTPS, fournir `ATLAS_TLS_CERT` et `ATLAS_TLS_KEY`. Utiliser HTTP uniquement sur un réseau de confiance.
2. Partager l’adresse de consultation avec les joueurs. Le second lien contient une clé de publication commune à l’annuaire. Le réserver aux hébergeurs de confiance. La clé est dans `.orbis-atlas/publication.key`. Les annonces actives sont en mémoire et reviennent après redémarrage lors de la prochaine actualisation.
3. Dans **Nexus → Communauté et accès**, passer en mode public pour permettre la publication. La publication est un choix distinct. Renseigner une adresse de jeu accessible aux joueurs et le lien de publication Atlas. Répéter pour chaque annuaire souhaité (six maximum). Les adresses de bouclage ne fonctionnent que sur le même PC. Les secrets des annonces sont stockés dans `.orbis/atlas.json`. Protéger ces deux dossiers.
4. Le serveur envoie une annonce toutes les 30 secondes. Elle contient uniquement le nom, l’adresse, la version, le protocole, l’identifiant du nœud et les compteurs. Après 90 secondes sans nouvelles, Atlas marque le monde hors ligne. Après trois minutes, il l’oublie.
5. Pour arrêter le partage, retirer chaque annonce ou choisir le mode privé ou autonome. Nexus demande alors le retrait aux annuaires. Si un annuaire reste injoignable, la fiche expire. Repasser en public ne réactive pas les anciennes annonces supprimées.

Atlas permet de découvrir des mondes indépendants. Les comptes, ressources et habitants restent propres à chaque serveur. Aucun transport entre mondes, aucun annuaire Internet officiel et aucune ouverture de port automatique ne sont activés.

## Orbis Nexus 0.6.0

### Communauté et accès

![Comptes et invitations dans Nexus](Communaute.png)

Le serveur démarre en **privé** lors de la première utilisation ou de la migration depuis la 0.3. Lors de cette migration, les invitations partagées de la 0.3 cessent de fonctionner.

| Mode | Accès |
| --- | --- |
| Autonome | Comptes de la liste blanche sur la machine hôte uniquement |
| Privé | Comptes de la liste blanche sur le réseau choisi |
| Public | Inscription sur invitation. Les comptes existants non bannis gardent leur rôle, même hors liste blanche. |

Le mode public seul ne référence pas le serveur dans un annuaire. Les modes règlent l’admission au village et ne changent pas l’interface réseau choisie au lancement.

Chaque invitation administrative donne un rôle de joueur ou de visiteur et ajoute le nouveau compte à la liste blanche. Le lien est à usage unique et reste valable 1 heure, 24 heures ou 7 jours. Il est révocable avant utilisation. Après inscription, gérer le compte lui-même. Retirer un compte de la liste blanche le prive des modes privé et autonome. Bannir un compte ferme sa session dans tous les modes. Le bannissement porte sur le compte, pas sur la personne.

| Rôle | Droits |
| --- | --- |
| Visiteur | Observer et suivre les habitants |
| Joueur | Construire, retirer, lancer des recherches |
| Modérateur | Droits du joueur et gestion des bannissements des joueurs et visiteurs |
| Administrateur | Droits du modérateur et gestion des rôles, de la liste blanche et des bannissements des comptes de rang inférieur |

Le menu **Coop** donne accès à la déconnexion et à la modération selon le rôle. Seule la clé du monde peut nommer des administrateurs du monde.

![Création d’un compte](Connexion.png)

Les comptes sont propres à ce serveur. Une nouvelle connexion au même compte remplace la précédente. Les sessions expirent après 12 heures ou au redémarrage. Le serveur stocke l’identité du nœud, les comptes, les empreintes des invitations et les 200 dernières entrées du journal dans `.orbis/accounts.json`. Protéger ce fichier et sauvegarder le dossier de données complet. Restaurer une archive du village ne modifie ni les droits ni les comptes. La récupération de mot de passe et la fédération ne sont pas incluses.

### Vue d’ensemble

![Tableau de bord local](Nexus.png)


- La carte se rafraîchit toutes les trois secondes. Le bouton Jouer ouvre une session dans un autre onglet.
- Définir le nom du serveur, sa capacité de 1 à 16 joueurs et le fonctionnement en l’absence de joueurs. Les réglages sont conservés dans `.orbis/nexus.json`. Activer **Continuer sans joueurs** permet aux habitants de vieillir même lorsque tout le monde est déconnecté. Une partie mise en pause reste arrêtée.
- Les archives de `.orbis/archives/` complètent la sauvegarde courante. L’intervalle par défaut est de 30 minutes. Les 24 dernières archives automatiques sont conservées. Les archives manuelles et les copies précédant une restauration ne sont pas purgées automatiquement.
- Pour restaurer, fermer les onglets de jeu, attendre cinq secondes puis choisir une archive. Le serveur préserve une copie de la partie remplacée. Les réglages du serveur restent inchangés. Pour se protéger contre la perte du disque, copier aussi le dossier `.orbis` sur un autre support après arrêt du serveur.
- **Vérifier la version** compare `version.json` à celui de la branche main. Git doit être installé et connecté au dépôt privé. La vérification récupère la branche dans une référence Git locale distincte, sans changer les fichiers de travail. Elle compare les numéros de version publiés, pas les commits individuels.
- Pour mettre à jour une copie Git propre de main, créer une archive, arrêter le serveur, conserver une copie du dossier de données et lire les notes de migration. Exécuter `git pull --ff-only origin main` puis relancer le serveur. Il n’y a pas d’installation automatique.

## Développement

Le moteur commun se trouve dans `engine.js`. Le rendu et les commandes utilisent `art.js` avec `render.js` et `game.js`. Le client coopératif `online.js` envoie ses actions au serveur qui applique les règles et renvoie le nouvel état.

- Ouvrir `game.template.html` pour tester les sources en solo.
- Exécuter `node build.cjs` pour régénérer `index.html` et `Belle-Rive.html` après toute modification du client ou du moteur, avant de relancer le serveur.
- Exécuter `node --test simulation.test.cjs nexus.test.cjs access.test.cjs atlas.test.cjs terra.test.cjs vitae.test.cjs internet.test.cjs archipelago.test.cjs maris.test.cjs` pour vérifier la simulation, les conflits de construction et les sauvegardes.
- Avec Playwright et Microsoft Edge installés, exécuter `node check.cjs`, `node check-coop.cjs`, `node check-nexus.cjs`, `node check-atlas.cjs`, `node check-terra.cjs`, `node check-vitae.cjs` `node check-online.cjs` et `node check-maris.cjs` pour tester le jeu et les interfaces dans Edge.
