// Les skins 32 à 106. Leurs modèles sont au même rang dans modeles2.js.
// Des pouvoirs déjà connus, en paires inédites : aucun n'est plus fort qu'un skin gratuit.
const PROIE = {
  deguise: ['Tu deviens un objet pendant 10 secondes. Bouge doucement.', 10], invisible: ['Invisible 4 secondes. Tes pas s’entendent encore.', 4], envol: ['Tu sautes par-dessus les murs et les meubles.', 0], leurre: ['Un faux toi part en courant à ta place.', 1.2],
  rikiki: ['Tu deviens minuscule, sans aucun bruit, pendant 6 secondes.', 6], glissade: ['Tu files sur le ventre, très vite, tout droit.', .6], terrier: ['Tu disparais et tu ressors loin du chasseur.', 0], carapace: ['Tu te protèges 5 secondes sans bouger. Celui qui te tape est sonné.', 5],
  encrier: ['Un nuage te cache et aveugle les adversaires tout proches.', 0], galop: ['Tu cours presque deux fois plus vite pendant 2 secondes et demie.', 2.5], flemme: ['Les adversaires proches marchent au ralenti pendant 3 secondes.', 0], trainee: ['Pendant 3 secondes, tu laisses de la colle derrière toi.', 3],
  grogne: ['Les adversaires tout proches reculent et restent sonnés.', 0], feutre: ['Pendant 4 secondes, tu vas un peu plus vite et sans aucun bruit.', 4], eblouit: ['Les adversaires proches qui te voient sont éblouis 2 secondes.', 0], retour: ['Tu reviens d’un coup là où tu étais il y a 4 secondes, invisible un instant.', 0],
  semis: ['Deux peaux glissantes tombent derrière toi, et tu files une seconde.', 0], bouclier: ['Pendant 4 secondes, la première attaque éclate la bulle au lieu de t’attraper.', 0] };
const CHASSE = {
  flair: ['Tu vois les traces de pas pendant 5 secondes.', 5], bond: ['Tu fonces droit devant et tu attrapes au passage.', .28], rayons: ['Tu vois les cachés à travers les murs 3 secondes.', 3], sonar: ['L’écho montre où sont les cachés proches.', 0],
  tapette: ['Pose un piège. Celui qui marche dessus reste coincé.', 0], froid: ['Les cachés proches marchent au ralenti 3 secondes.', 0], lasso: ['Vise un caché devant toi et tire-le jusqu’à toi.', 0], seisme: ['Tout tremble : les déguisés et les invisibles se dévoilent.', 0],
  aspire: ['Tous les cachés que tu vois de près sont tirés vers toi.', 0], oreilles: ['Pendant 4 secondes, tu entends où sont tous ceux qui bougent.', 4], bailler: ['Ceux que tu vois de près s’endorment une seconde.', 0], crache: ['De la colle tombe sous les pieds du caché le plus proche que tu vois.', 0],
  charge: ['Pendant 3 secondes, tu cours un tiers plus vite.', 3], ultrasons: ['Les cachés proches se dévoilent et ralentissent une seconde.', 0], lueur: ['Le caché le plus proche que tu vois brille : tu le suis à la trace 5 secondes.', 0], chant: ['Les cachés proches qui sont en train de courir s’arrêtent net.', 0],
  roule: ['Tu roules très vite pendant une seconde et demie.', 1.5], savon: ['Ceux que tu vois de près glissent et tombent.', 0] };
const S = (nom, espece, mot, p, np, c, nc) => ({ nom, espece, mot, proie: [p, np, ...PROIE[p]], chasse: [c, nc, ...CHASSE[c]] });
export const PERSOS2 = [
  // Communs
  S('Noisette', 'écureuil', 'A caché 400 noisettes. En a retrouvé 3.', 'terrier', 'Cachette à noisettes', 'oreilles', 'Qui grignote ?'),
  S('Truffe', 'cochon', 'Propre. C’est la chambre qui est sale.', 'glissade', 'Toboggan de boue', 'flair', 'Groin de compétition'),
  S('Coin', 'canard', 'Sa seule phrase est son prénom.', 'envol', 'Décollage raté', 'sonar', 'Grand COIN'),
  S('Émile', 'castor', 'Répare ce qui n’est pas cassé.', 'carapace', 'Petit barrage', 'crache', 'Colle à bois'),
  S('Suzette', 'poule', 'Pond quand elle a peur. Souvent.', 'semis', 'Œufs cassés', 'charge', 'Poule en colère'),
  S('Gribouille', 'chien', 'Très bon élève. En sieste.', 'grogne', 'Pas toucher', 'flair', 'Ça sent la triche'),
  S('Perle', 'phoque', 'Applaudit même quand elle perd.', 'glissade', 'Ventre à terre', 'savon', 'Sol mouillé'),
  S('Kiki', 'ouistiti', 'A mangé la règle du jeu.', 'semis', 'Goûter renversé', 'lasso', 'Liane'),
  S('Marguerite', 'chèvre', 'Elle a raison. Surtout quand elle a tort.', 'galop', 'Tête baissée', 'bond', 'Coup de cornes'),
  S('Ulysse', 'âne', 'Non.', 'flemme', 'Refus catégorique', 'seisme', 'Ruade'),
  // Épiques
  S('Bernard', 'bernard-l’ermite', 'Loue sa coquille à la semaine.', 'carapace', 'Fermé pour travaux', 'lasso', 'Pince à rallonge'),
  S('Caméo', 'caméléon', 'Tu regardes le mauvais côté.', 'deguise', 'Couleur locale', 'lasso', 'Langue express'),
  S('Frimas', 'renard polaire', 'Froid dehors, moqueur dedans.', 'feutre', 'Pas dans la neige', 'froid', 'Coup de blizzard'),
  S('Paillette', 'flamant rose', 'Tient debout. C’est déjà bien.', 'eblouit', 'Trop de paillettes', 'chant', 'Grand final'),
  S('Taupin', 'taupe', 'A perdu ses lunettes. Elles sont sur son nez.', 'terrier', 'Sortie de secours', 'seisme', 'Marteau-piqueur'),
  S('Piquette', 'cactus', 'Aime les câlins. Personne ne sait pourquoi elle est seule.', 'grogne', 'Ça pique', 'crache', 'Sève collante'),
  S('Morille', 'champignon', 'Pousse quand on ne regarde pas.', 'encrier', 'Nuage de spores', 'bailler', 'Poudre à dormir'),
  S('Pastille', 'coccinelle', 'Sept points, zéro permis.', 'envol', 'Demi-tour aérien', 'charge', 'Plein gaz'),
  S('Girouette', 'girafe', 'Se cache très bien. De la tête en bas.', 'leurre', 'Fausse piste', 'rayons', 'Vue du dessus'),
  S('Loulou', 'loutre', 'Garde un caillou au cas où.', 'glissade', 'Plongée plate', 'aspire', 'Main dans la main'),
  // Mythiques
  S('Boulon', 'robot ménager', 'Fait le café. Et des erreurs.', 'bouclier', 'Mode veille', 'sonar', 'Bip bip'),
  S('Granit', 'gargouille', 'Ne bouge pas depuis 1342. Presque.', 'deguise', 'Pause de 600 ans', 'bond', 'Chute libre'),
  S('Sucrette', 'sucette', 'Périmée depuis mardi.', 'trainee', 'Sirop par terre', 'savon', 'Sol caramélisé'),
  S('Ping', 'lanterne', 'S’allume quand elle ment.', 'eblouit', 'Coup de lumière', 'charge', 'Coup de vent chaud'),
  S('Cornélius', 'cerf', 'Les portes le détestent.', 'galop', 'Grand départ', 'lasso', 'Bois croisés'),
  S('Altier', 'griffon', 'Moitié aigle, moitié lion, zéro modestie.', 'envol', 'Coup d’aile', 'bond', 'Serres ouvertes'),
  S('Néron', 'paon', 'Regarde-le. Non, mieux que ça.', 'eblouit', 'La roue', 'rayons', 'Cent yeux'),
  S('Flocon', 'yéti', 'Existe. Merci de prévenir la presse.', 'invisible', 'Photo floue', 'froid', 'Boule de neige'),
  S('Mantra', 'mante religieuse', 'Prie pour toi.', 'feutre', 'Pas de feuille', 'bond', 'Coup de faux'),
  S('Abysse', 'baudroie', 'Suis la petite lumière. Allez.', 'encrier', 'Grand fond', 'lueur', 'Petite lumière'),
  // Légendaires
  S('Cendre', 'phénix', 'A déjà perdu 9 vies. Il en a d’autres.', 'retour', 'Renaissance', 'crache', 'Braises collantes'),
  S('Opale', 'licorne de cristal', 'Fragile. Elle, pas toi. Quoique.', 'bouclier', 'Éclat', 'lueur', 'Reflet'),
  S('Minos', 'minotaure', 'Connaît la sortie. Ne la dira pas.', 'grogne', 'Fureur', 'bond', 'Cornes en avant'),
  S('Basile', 'basilic', 'Ne le regarde pas. Trop tard.', 'eblouit', 'Regard noir', 'bailler', 'Regard lourd'),
  S('Trio', 'chien à trois têtes', 'Votent à main levée. Personne n’a de main.', 'leurre', 'C’est pas nous', 'flair', 'Trois nez'),
  S('Énigme', 'sphinx', 'Pose la question. Mange la réponse.', 'invisible', 'Devinette', 'chant', 'Bonne réponse'),
  S('Basalte', 'golem de lave', 'Le sol, c’est lui.', 'carapace', 'Retour au caillou', 'roule', 'Rocher qui roule'),
  S('Zéphyr', 'cheval ailé', 'N’a jamais pris le bus.', 'envol', 'Coup de vent', 'roule', 'Vent dans le dos'),
  S('Jade', 'dragon de jade', 'Mille ans, et toujours pas couché.', 'encrier', 'Brume du matin', 'ultrasons', 'Gong du temple'),
  S('Augure', 'corbeau', 'L’avait dit. Le redira.', 'leurre', 'Tour de magie', 'oreilles', 'Mauvais présage'),
  // Ultra nuits
  S('Nova', 'étoile', 'Brillait déjà avant ta naissance.', 'eblouit', 'Explosion', 'aspire', 'Étoile qui s’effondre'),
  S('Nébula', 'chat galaxie', 'Fait tomber des planètes de la table.', 'invisible', 'Fond de l’univers', 'aspire', 'Gravité'),
  S('Filante', 'renarde comète', 'Fais un vœu. Elle l’a déjà pris.', 'galop', 'Traînée d’étoiles', 'lueur', 'Poussière d’étoile'),
  S('Treize', 'fantôme d’horloge', 'Vient toujours après minuit.', 'retour', 'Treizième coup', 'froid', 'Frisson de minuit'),
  S('Aurore', 'biche boréale', 'Le ciel lui doit de l’argent.', 'feutre', 'Pas de lumière', 'chant', 'Chant du nord'),
  S('Saturne', 'planète', 'Ses anneaux ne sont pas à vendre.', 'bouclier', 'Champ de force', 'roule', 'Orbite'),
  S('Vortex', 'trou noir', 'A mangé la fin de cette phr', 'terrier', 'Ailleurs', 'aspire', 'Tout y passe'),
  S('Grain', 'sablier', 'Ton temps est compté. Par lui.', 'flemme', 'Temps qui coule', 'rayons', 'Dernière minute'),
  S('Porcelaine', 'poupée réparée', 'Cassée 12 fois. Revenue 13.', 'leurre', 'Copie presque parfaite', 'ultrasons', 'Son de tasse'),
  S('Songe', 'mangeur de rêves', 'Dors. Il a faim.', 'rikiki', 'Petit rêve', 'aspire', 'Grande inspiration'),
  // --- Troisième fournée (82 à 106) : cinq par rareté. Communs
  S('Boulette', 'hamster', 'A tout gardé pour plus tard. Toi aussi, sûrement.', 'rikiki', 'Dans la sciure', 'roule', 'Tour de roue'),
  S('Bouclette', 'mouton', 'Compte des humains pour s’endormir.', 'deguise', 'Gros coussin', 'bailler', 'Un mouton, deux moutons'),
  S('Raoul', 'pigeon', 'Cette place était à lui. Ce pain aussi.', 'envol', 'Trottoir d’en face', 'crache', 'Cadeau du ciel'),
  S('Globule', 'poisson rouge', 'A oublié la règle. Et la question.', 'bouclier', 'Double vitrage', 'aspire', 'Bocal qui tourne'),
  S('Pincette', 'crabe', 'Marche de travers. Pense pareil.', 'leurre', 'Pas de côté', 'lasso', 'Pince-moi'),
  // Épiques
  S('Victoria', 'ananas', 'Sur une pizza ? Elle ne veut pas en parler.', 'semis', 'Tranches au sol', 'savon', 'Jus renversé'),
  S('Castagne', 'kangourou', 'C’est le petit qui décide.', 'galop', 'Trois bonds', 'charge', 'Premier round'),
  S('Blindé', 'tatou', 'En boule, il ne répond plus.', 'carapace', 'Mode ballon', 'flair', 'Museau au sol'),
  S('Virgule', 'hippocampe', 'Nage debout. Question de classe.', 'encrier', 'Tempête de sable', 'chant', 'Appel du large'),
  S('Pelote', 'lama', 'Crache d’abord, discute ensuite.', 'feutre', 'Chaussons de laine', 'crache', 'Dernier avertissement'),
  // Mythiques
  S('Vinyle', 'gramophone', 'Bloqué sur la même chanson depuis 1927.', 'leurre', 'Face B', 'chant', 'Le refrain'),
  S('Camomille', 'théière', 'Bout très vite. Ne refroidit jamais.', 'trainee', 'Thé renversé', 'bailler', 'Tisane du soir'),
  S('Grimoire', 'livre de sorts', 'Page 13, c’est toi.', 'invisible', 'Encre effacée', 'oreilles', 'Chut, il écoute'),
  S('Hurlevent', 'loup-garou', 'Végétarien. Sauf un soir par mois.', 'grogne', 'Mauvaise lune', 'chant', 'Hurlement'),
  S('Facette', 'boule disco', 'Toute la piste tourne autour d’elle.', 'eblouit', 'Mille reflets', 'roule', 'Piste libre'),
  // Légendaires
  S('Archipel', 'tortue-île', 'Des gens habitent dessus. Ne pas secouer.', 'carapace', 'Marée basse', 'aspire', 'Marée haute'),
  S('Sakura', 'renarde à neuf queues', 'Neuf queues, zéro patience.', 'invisible', 'Pétale au vent', 'lueur', 'Feu follet'),
  S('Heaume', 'armure vide', 'Il n’y a personne dedans. On a vérifié.', 'bouclier', 'Bouclier levé', 'charge', 'Pour le roi'),
  S('Ritournelle', 'cheval de manège', 'Tourne en rond depuis cent ans. Adore ça.', 'galop', 'Tour gratuit', 'roule', 'Encore un tour'),
  S('Pharos', 'phare', 'Dit aux bateaux où aller. Ils obéissent.', 'eblouit', 'Plein phare', 'sonar', 'Corne de brume'),
  // Ultra nuits
  S('Zénith', 'soleil', 'Se couche quand il veut.', 'retour', 'Le jour d’avant', 'lueur', 'Coup de soleil'),
  S('Céleste', 'baleine des étoiles', 'A bu la mer. Trouve le ciel meilleur.', 'envol', 'Saut dans le ciel', 'aspire', 'Grande gorgée'),
  S('Décembre', 'boule à neige', 'Ne la secoue pas. Elle se souvient de tout.', 'bouclier', 'Sous verre', 'froid', 'Tu l’as secouée'),
  S('Kaléido', 'papillon cosmique', 'Un battement d’aile, et il pleut ailleurs.', 'feutre', 'Vol de velours', 'aspire', 'Petit ouragan'),
  S('Bogue', 'erreur du jeu', 'N’est pas censé être ici. Toi non plus.', 'invisible', 'Introuvable', 'seisme', 'Le jeu a planté'),
];
export const RARETE2 = [...[0, 1, 2, 3, 4].flatMap(r => Array(10).fill(r)), ...[0, 1, 2, 3, 4].flatMap(r => Array(5).fill(r))];
