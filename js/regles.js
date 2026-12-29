// Les règles du jeu. Seul l'hôte fait tourner cette partie ; les autres reçoivent une « photo ».
import { CRIS, REPOS_CRI, RARETE } from './boutique.js';
import { EMOTES, PREMIERE, dureeDe } from './emotes.js';
import { PERSOS2 } from './persos2.js';
import { BOUT, PORTES, T, W, H, OBJETS, ZONES, cadrer, zoneDe, champ, bougerMeuble, prendreMeuble, peutPoser, caseDegagee, faireMonde, deplacer, marcher, libre, voit, ecart, hasard } from './monde.js';

export const CACHE = 12, CHASSE = 60, FIN = 13, PRET = 3, PRESENTE = 5, RECHARGE = 14, MAX_JOUEURS = 6;
// Le ralenti après une capture, le treizième coup (les rôles s'inversent), et minuit pour de vrai (la map est avalée).
// La remise des trophées : le premier sort au bout de tant de secondes.
export const CEREMONIE = 14.6;
export const RALENTI = 5, TREIZE = 13, SILENCE = 3.6;
// Le trou noir s'ouvre à chaque manche, à 30 secondes de la fin. Dans la map secrète : la cachette, puis 30 secondes de chasse. Dès la deuxième fois, le film va plus vite.
export const TROU = 30, ALERTE = 6;
// Le film du trou noir, en secondes : le noir et ses yeux, la map avalée pendant qu'il compte, il cherche un par un, il te trouve, plus rien, l'explosion, trois coups, la chute.
export const ACTES = { ouvre: 3, compte: 3.8, aspire: 4.8, yeux: 9.4, vide: 10.2, cherche: [10.7, 11.6, 12.5], trouve: 13.4, face: 14.4, noir: 17.6, implose: 18.5, coups: [19.8, 21.2, 22.6], chute: 23.4, pose: 27.9, fin: 28.5, bout: 29.6 };
// Les fois suivantes, chaque acte a sa vitesse : on garde le frisson, on raccourcit le reste.
const RYTHME = [[ACTES.ouvre, 1.7], [ACTES.vide, 1.9], [ACTES.face, 1.7], [ACTES.implose, 1.35], [ACTES.chute, 2], [ACTES.bout, 1.5]];
export const dureeFilm = n => { if (n < 2) return ACTES.bout; let a = 0, s = 0; for (const [b, v] of RYTHME) { s += (b - a) / v; a = b; } return s; };
export const instant = (e, n) => { if (n < 2) return e; let a = 0; for (const [b, v] of RYTHME) { const d = (b - a) / v; if (e <= d) return a + Math.max(0, e) * v; e -= d; a = b; } return ACTES.bout; };
// Dans la map secrète, la créature ouvre les yeux toutes les dix secondes. Pendant une seconde, le chasseur voit où est tout le monde, même ceux qui ne bougent pas.
export const GUETS = [25, 15, 5], VU = 1;
// Où en est son regard. avant : de 0 à 1, il se réveille. ouvert : il montre tout le monde.
export const guet = r => { for (const g of GUETS) { const u = g - r; if (u > -1.8 && u < VU + .5) return { avant: Math.min(1, (u + 1.8) / 1.8), ouvert: u >= 0 && u < VU, fin: Math.max(0, (u - VU) / .5) }; } return null; };
export const estMinuit = (d = new Date()) => d.getHours() % 12 === 0 && d.getMinutes() < 15; // À midi et à minuit, pendant un quart d'heure.
export const MANCHES = 6; // Une partie : six joueurs, six manches, chacun chasse une fois.
// Deux maps pour la semaine : la première du lundi au jeudi, la seconde du vendredi au dimanche.
export const secreteDuJour = (d = new Date()) => ZONES.findIndex(z => z.secrete === ([5, 6, 0].includes(d.getDay()) ? 'b' : 'a'));
// Après la chute, chacun commence la manche là où il est tombé.
export const atterrir = (i, n) => i * Math.PI * 2 / n + .4;
export function pointChute(m, i, n) { const a = atterrir(i, n), x = W / 2 * T + Math.cos(a) * 74, y = 12.6 * T + Math.sin(a) * 74; for (let r = 0; r < 400; r += 12) for (let q = 0; q < 6.28; q += .5) { const px = x + Math.cos(q) * r, py = y + Math.sin(q) * r; if (libre(m, px, py)) return [px, py, a]; } return [x, y, a]; }
const OUVERTES = ZONES.map((_, i) => i).filter(i => !ZONES[i].secrete), HORLOGES = ZONES.map((_, i) => i).filter(i => ZONES[i].bout);
// Les modes. Cache-cache et Horloge rapportent. Fun ne rapporte rien : c'est juste pour rire.
export const MODES = { cache: { nom: 'Cache-cache', texte: 'Tu te caches, il te cherche. Tiens une minute.' }, horloge: { nom: 'L’horloge te sauve', texte: 'Traverse la map et rentre dans l’horloge. Le chasseur la garde.' }, fun: { nom: 'Fun', texte: 'Le cache-cache avec des règles bizarres. Aucun gain, juste pour rire.' } };
export const FUNS = {
  bruit: ['Boucan', 'Tout le monde fait du bruit sans arrêt.'], mini: ['Mini', 'Tout le monde est minuscule.'], noir: ['Panne de courant', 'Noir total. Chacun a sa lampe.'], conta: ['Contagion', 'Un attrapé devient chasseur.'],
  glisse: ['Slime', 'Le sol est vert, et il glisse partout.'], turbo: ['Pouvoirs x3', 'Les pouvoirs reviennent trois fois plus vite.'], meme: ['Tous pareils', 'Tout le monde a le skin du chef.'] };
// Autour de l'horloge, le chasseur a trois secondes. Après, elle le repousse.
export const RONDE = 5 * T, GARDE = 3, DECOLLE = 8;
const laZone = (mode, funs) => mode === 'horloge' ? HORLOGES : mode === 'fun' && (funs.includes('noir') || funs.includes('glisse')) ? OUVERTES.filter(i => !['cahier', 'thermique'].includes(ZONES[i].style)) : OUVERTES;

export const PERSOS = [
  { nom: 'Filou', espece: 'raton laveur', mot: 'Vole tout, sauf la vedette.', proie: ['deguise', 'Déguisement', 'Tu deviens un objet pendant 10 secondes. Bouge doucement.', 10], chasse: ['flair', 'Flair', 'Tu vois les traces de pas pendant 5 secondes.', 5] },
  { nom: 'Réglisse', espece: 'chatte noire', mot: "N'est jamais là où tu regardes.", proie: ['invisible', 'Fondu au noir', 'Invisible 4 secondes. Tes pas s’entendent encore.', 4], chasse: ['bond', 'Bond', 'Tu fonces droit devant et tu attrapes au passage.', .28] },
  { nom: 'Hulotte', espece: 'chouette', mot: 'Voit tout, dit rien.', proie: ['envol', 'Envol', 'Tu sautes par-dessus les murs et les meubles.', 0], chasse: ['rayons', 'Œil perçant', 'Tu vois les cachés à travers les murs 3 secondes.', 3] },
  { nom: 'Gaston', espece: 'crapaud', mot: 'Lent ? Non. Mystérieux.', proie: ['leurre', 'Leurre', 'Un faux toi part en courant à ta place.', 1.2], chasse: ['sonar', 'Coassement', "L'écho montre où sont les cachés proches.", 0] },
  { nom: 'Ficelle', espece: 'souris', mot: 'Petite, mais elle fait du dégât.', proie: ['rikiki', 'Riquiqui', 'Tu deviens minuscule, rapide et silencieuse pendant 6 secondes.', 6], chasse: ['tapette', 'Tapette', 'Pose un piège. Celui qui marche dessus reste coincé.', 0] },
  { nom: 'Igor', espece: 'manchot', mot: 'Glisse mieux qu’il ne marche.', proie: ['glissade', 'Glissade', 'Tu files sur le ventre, très vite, tout droit.', .6], chasse: ['froid', 'Coup de froid', 'Les cachés proches marchent au ralenti 3 secondes.', 0] },
  { nom: 'Rosalie', espece: 'renarde', mot: "Tu l'as vue ? Trop tard.", proie: ['terrier', 'Terrier', 'Tu disparais et tu ressors loin du chasseur.', 0], chasse: ['lasso', 'Lasso', 'Vise un caché devant toi et tire-le jusqu’à toi.', 0] },
  { nom: 'Huguette', espece: 'tortue', mot: '142 ans. Ne perd jamais.', proie: ['carapace', 'Carapace', 'Rentre dans ta carapace 5 secondes. Celui qui te tape est sonné.', 5], chasse: ['seisme', 'Coup de canne', 'Tout tremble : les déguisés et les invisibles se dévoilent.', 0] },
  { nom: 'Octave', espece: 'pieuvre', mot: 'Huit bras, zéro excuse.', proie: ['encrier', 'Jet d’encre', 'Un nuage te cache et aveugle les adversaires tout proches.', 0], chasse: ['aspire', 'Tourbillon', 'Tous les cachés que tu vois de près sont tirés vers toi.', 0] },
  { nom: 'Biscotte', espece: 'lapine', mot: 'Toujours en retard. Toujours.', proie: ['galop', 'Grand galop', 'Tu cours presque deux fois plus vite pendant 2 secondes et demie.', 2.5], chasse: ['oreilles', 'Grandes oreilles', 'Pendant 4 secondes, tu entends où sont tous ceux qui bougent.', 4] },
  { nom: 'Moka', espece: 'paresseuse', mot: 'Elle arrive. Demain.', proie: ['flemme', 'Grosse flemme', 'Les adversaires proches marchent au ralenti pendant 3 secondes.', 0], chasse: ['bailler', 'Bâillement', 'Ceux que tu vois de près s’endorment une seconde.', 0] },
  { nom: 'Colette', espece: 'escargote', mot: 'Elle colle. Au sens propre.', proie: ['trainee', 'Traînée', 'Pendant 3 secondes, tu laisses de la colle derrière toi.', 3], chasse: ['crache', 'Gros crachat', 'De la colle tombe sous les pieds du caché le plus proche que tu vois.', 0] },
  { nom: 'Barnabé', espece: 'ours', mot: 'Gentil. Tant qu’on ne le réveille pas.', proie: ['grogne', 'Grognement', 'Les adversaires tout proches reculent et restent sonnés.', 0], chasse: ['charge', 'Charge', 'Pendant 3 secondes, tu cours un tiers plus vite.', 3] },
  // Du Pass des Nuits et de la boutique : des pouvoirs à eux, réglés avec RECHARGES, plus bas.
  { nom: 'Nox', espece: 'chauve-souris', mot: 'Dort le jour. Et la nuit aussi, un peu.', proie: ['feutre', 'Vol de nuit', 'Pendant 4 secondes, tu vas plus vite et sans aucun bruit.', 4], chasse: ['ultrasons', 'Ultrasons', 'Les cachés proches se dévoilent et ralentissent une seconde.', 0] },
  { nom: 'Lulu', espece: 'luciole', mot: 'Pour se cacher, c’est compliqué.', proie: ['eblouit', 'Plein phare', 'Les adversaires proches qui te voient sont éblouis 2 secondes.', 0], chasse: ['lueur', 'Lueur collante', 'Le caché le plus proche que tu vois brille : tu le suis à la trace 5 secondes.', 0] },
  { nom: 'Séléné', espece: 'louve de lune', mot: 'Elle ne hurle pas. Elle chante.', proie: ['retour', 'Demi-lune', 'Tu reviens d’un coup là où tu étais il y a 4 secondes, invisible un instant.', 0], chasse: ['chant', 'Chant de lune', 'Les cachés proches qui sont en train de courir s’arrêtent net.', 0] },
  { nom: 'Pépin', espece: 'hérisson', mot: 'Câlins interdits.', proie: ['semis', 'Pelures', 'Deux peaux glissantes tombent derrière toi, et tu files deux secondes.', 0], chasse: ['roule', 'Roulé-boulé', 'Tu roules très vite pendant une seconde et demie.', 1.5] },
  { nom: 'Bulle', espece: 'axolotl', mot: 'Sourit même quand elle perd.', proie: ['bouclier', 'Grosse bulle', 'Pendant 4 secondes, la première attaque éclate la bulle au lieu de t’attraper.', 0], chasse: ['savon', 'Eau savonneuse', 'Ceux que tu vois de près glissent et tombent.', 0] },
  // Les skins de la rotation : des paires inédites de pouvoirs déjà connus.
  { nom: 'Koda', espece: 'koala', mot: 'Réveillé quatre heures par jour. Pas celles-ci.', proie: ['rikiki', 'Petit roupillon', 'Tu deviens minuscule, rapide et silencieux pendant 6 secondes.', 6], chasse: ['bailler', 'Bâillement', 'Ceux que tu vois de près s’endorment une seconde.', 0] },
  { nom: 'Pâquerette', espece: 'vache', mot: 'Elle rumine sa vengeance.', proie: ['grogne', 'Gros meuh', 'Les adversaires tout proches reculent et restent sonnés.', 0], chasse: ['seisme', 'Coup de sabot', 'Tout tremble : les déguisés et les invisibles se dévoilent.', 0] },
  { nom: 'Zoé', espece: 'zèbre', mot: 'Blanche à rayures noires. Ou l’inverse.', proie: ['invisible', 'Illusion', 'Invisible 4 secondes. Tes pas s’entendent encore.', 4], chasse: ['charge', 'Grand trot', 'Pendant 3 secondes, tu cours un tiers plus vite.', 3] },
  { nom: 'Bao', espece: 'panda', mot: 'Ne partage pas son riz.', proie: ['flemme', 'Digestion', 'Les adversaires proches marchent au ralenti pendant 3 secondes.', 0], chasse: ['aspire', 'Gros câlin', 'Tous les cachés que tu vois de près sont tirés vers toi.', 0] },
  { nom: 'Tango', espece: 'toucan', mot: 'Un bec pareil, ça ne se cache pas.', proie: ['envol', 'Envol', 'Tu sautes par-dessus les murs et les meubles.', 0], chasse: ['oreilles', 'Radio perchoir', 'Pendant 4 secondes, tu entends où sont tous ceux qui bougent.', 4] },
  { nom: 'Marcel', espece: 'crocodile', mot: 'Sourit tout le temps. C’est ça, le problème.', proie: ['glissade', 'Glissade', 'Tu files sur le ventre, très vite, tout droit.', .6], chasse: ['lasso', 'Grande mâchoire', 'Vise un caché devant toi et tire-le jusqu’à toi.', 0] },
  { nom: 'Dentifrice', espece: 'requin', mot: 'Trois cents dents. Toutes brossées.', proie: ['terrier', 'Plongeon', 'Tu disparais et tu ressors loin du chasseur.', 0], chasse: ['flair', 'Nez de requin', 'Tu vois les traces de pas pendant 5 secondes.', 5] },
  { nom: 'Braise', espece: 'dragonne', mot: 'Interdite de barbecue.', proie: ['encrier', 'Rideau de fumée', 'Un nuage te cache et aveugle les adversaires tout proches.', 0], chasse: ['crache', 'Lave collante', 'De la lave froide tombe sous les pieds du caché le plus proche que tu vois.', 0] },
  // Les skins à Gongs. On les trouve aussi dans les packs surprise. Pouvoirs déjà connus, en paires inédites.
  { nom: 'Cadran', espece: 'coucou d’horloge', mot: 'Toujours à l’heure. Surtout la mauvaise.', proie: ['retour', 'Marche arrière', 'Tu reviens d’un coup là où tu étais il y a 4 secondes, invisible un instant.', 0], chasse: ['seisme', 'Douze coups', 'Tout tremble : les déguisés et les invisibles se dévoilent.', 0] },
  { nom: 'Éclipse', espece: 'panthère de midi', mot: 'Il fait nuit quand elle le décide.', proie: ['invisible', 'Éclipse totale', 'Invisible 4 secondes. Tes pas s’entendent encore.', 4], chasse: ['rayons', 'Grand jour', 'Tu vois les cachés à travers les murs 3 secondes.', 3] },
  { nom: 'Orage', espece: 'bélier', mot: 'Ne compte pas les moutons. Les défonce.', proie: ['grogne', 'Coup de tonnerre', 'Les adversaires tout proches reculent et restent sonnés.', 0], chasse: ['savon', 'Averse', 'Ceux que tu vois de près glissent et tombent.', 0] },
  { nom: 'Méline', espece: 'méduse', mot: 'Molle, mais rancunière.', proie: ['flemme', 'Mer calme', 'Les adversaires proches marchent au ralenti pendant 3 secondes.', 0], chasse: ['ultrasons', 'Grosse décharge', 'Les cachés proches se dévoilent et ralentissent une seconde.', 0] },
  { nom: 'Sirocco', espece: 'fennec', mot: 'T’a entendu ouvrir le jeu.', proie: ['galop', 'Coup de vent', 'Tu cours presque deux fois plus vite pendant 2 secondes et demie.', 2.5], chasse: ['flair', 'Pistes de sable', 'Tu vois les traces de pas pendant 5 secondes.', 5] },
  { nom: 'Potiron', espece: 'épouvantail', mot: 'Les corbeaux l’adorent. C’est vexant.', proie: ['deguise', 'Bon à rien', 'Tu deviens un objet pendant 10 secondes. Bouge doucement.', 10], chasse: ['lueur', 'Bougie collante', 'Le caché le plus proche que tu vois brille : tu le suis à la trace 5 secondes.', 0] },
  ...PERSOS2,
];

// Combien de secondes un pouvoir met à revenir. Réglé sur des milliers de manches entre robots : plus un pouvoir sauve (ou attrape) souvent, plus il met de temps.
// Comme ça, tous les pouvoirs se valent, et c'est la rareté du skin qui fait la petite différence : BONUS de plus par rang, donc un commun n'est jamais au-dessus d'un ultra nuit.
export const RECHARGES = {
  proie: { terrier: 22, deguise: 21, eblouit: 20, encrier: 20, invisible: 19, carapace: 18, envol: 14.5, trainee: 14, galop: 12.5, bouclier: 12, retour: 12, leurre: 11, grogne: 8, glissade: 10, semis: 9, flemme: 8.5, rikiki: 8.5, feutre: 8 },
  chasse: { lasso: 16, aspire: 16, bailler: 15.5, chant: 15, froid: 15, flair: 14, rayons: 14, oreilles: 14, sonar: 14, lueur: 14, seisme: 13, crache: 13, bond: 13, charge: 13, ultrasons: 12.5, roule: 12.5, savon: 12, tapette: 12 },
}, BONUS = .035;
export const recharge = (perso, chasse) => { const p = PERSOS[perso] || PERSOS[0], q = chasse ? 'chasse' : 'proie'; return Math.round((RECHARGES[q][p[q][0]] || RECHARGE) / (1 + BONUS * (RARETE[perso] || 0)) * 2) / 2; };

// Les gadgets se trouvent dans les boîtes. On en garde deux, d'une manche à l'autre. [nom, mode d'emploi court, règle]
export const GADGETS = {
  patins: ['Patins', 'cours très vite', 'Tu cours bien plus vite pendant 6 secondes.'],
  banane: ['Bananes', 'jette-les derrière toi', 'Trois peaux tombent derrière toi. Un adversaire marche dessus et glisse.'],
  fumee: ['Fumigène', 'disparais dans le nuage', 'Un gros nuage cache tout ce qu’il y a dedans.'],
  reveil: ['Réveil', 'lance-le devant toi', 'Il sonne plus loin, attire les oreilles et dévoile les adversaires autour de lui.'],
  gant: ['Gant', 'vise un adversaire', 'Envoie valser l’adversaire le plus proche devant toi.'],
  bulle: ['Bulle', 'tu es protégé', 'Pendant 8 secondes, la première attaque éclate la bulle au lieu de t’attraper.'],
  echange: ['Échangeur', 'change de place', 'Tu échanges ta place avec un autre caché, au hasard. Jamais avec le chasseur.'],
  flash: ['Flash', 'éblouis ceux d’en face', 'Les adversaires devant toi ne voient plus rien pendant 2 secondes.'],
  colle: ['Colle', 'pose une flaque', 'Une grande flaque collante. Les adversaires y marchent au ralenti.'],
  brouilleur: ['Brouilleur', 'coupe leurs pouvoirs', 'Les adversaires ne peuvent plus utiliser leur pouvoir pendant 8 secondes.'],
  radar: ['Radar', 'repère tes adversaires', 'Pendant 5 secondes, tu vois où sont les adversaires.'],
  ressort: ['Ressort', 'saute par-dessus tout', 'Tu bondis par-dessus un mur ou un meuble.'],
};
// Les tenues se portent avec n'importe quel personnage. Elles ne changent rien au jeu.
export const TENUES = ['Classique', 'Roi', 'Pirate', 'Sorcier', 'Astronaute', 'Fantôme', 'En or', 'Père Noël', 'Cuistot', 'Cow-boy', 'Vampire', 'Robot', 'Abeille', 'Détective', 'Chevalier', 'Pharaon', 'Ninja', 'Fée', 'Disco', 'Samouraï', 'Pompier', 'Licorne', 'Démon', 'Roi de minuit',
  'Lune rouge', 'Lune verte', 'Lune rose', 'Lune de feu', 'Lune noire', 'Lune citron', 'Lune océan', 'Lune lavande', 'Lune de cuivre', 'Lune dorée', // De 24 à 33 : les variantes de Séléné.
  'Horloger', 'Somnambule', 'Comète', 'DJ', 'Plongeur', 'Jardinier', 'Boxeur', 'Chef de gare', 'Momie', 'Viking', 'Facteur', 'Apiculteur', 'Skateur', 'Gladiateur', 'Dompteur', 'Alpiniste', 'Justicier', 'Clown', 'Peintre', 'Marchand de sable', 'Écolier', 'Footballeur', 'Touriste', 'Maçon', 'Baigneur', 'Pêcheur', 'Magicien', 'Mousquetaire', 'Rockeur', 'Explorateur', 'Pilote', 'Savant fou', 'Aviateur', 'Chef d’orchestre', 'Dinosaure', 'Ange', 'Faucheur', 'Druide', 'Roi des glaces', 'Homme-orchestre', 'Voie lactée', 'Maître de l’orage', 'Automate', 'Néon', 'Soleil levant', 'Lune de givre', 'Lune sucrée', 'Lune fleurie', 'Lune d’orage', 'Lune de corail', 'Lune de cristal', 'Lune d’automne', 'Lune fantôme', 'Lune étoilée', 'Pleine lune',
  'Boulanger', 'Livreur', 'Campeur', 'Tennis', 'Bibliothécaire', 'Archer', 'Karaté', 'Skieur', 'Photographe', 'Marchand de glaces', 'Espion', 'Cyborg', 'Alchimiste', 'Trappeur', 'Vedette', 'Empereur', 'Valkyrie', 'Dragonnier', 'Vapeur', 'Reine de cœur', 'Phénix', 'Gardien du temps', 'Supernova', 'Roi des abysses', 'Jardin suspendu', 'Éclats du temps']; // Données dès l'achat du Pass.
export const COURANT = 52, COMETE = 78;
const NOMS_GADGETS = Object.keys(GADGETS), BOITES = 7, FUMEE = 135, POCHES = 2;
// Une chose est-elle cachée par un nuage ? De tout près, on voit quand même.
export function enfume(choses, a, b) {
  if (Math.hypot(a.x - b.x, a.y - b.y) < 55) return false;
  return choses.some(c => c.t === 'fumee' && c.r > 0 && [a, b].some(q => Math.hypot(q.x - c.x, q.y - c.y) < FUMEE));
}

// Sur la glace, on garde son élan. Ailleurs, on s'arrête net.
export function elan(o, vx, vy, dt, glace) {
  if (!glace) return [vx, vy]; const k = 1 - Math.exp(-dt * 1.7); return [(o.vx || 0) + (vx * 1.15 - (o.vx || 0)) * k, (o.vy || 0) + (vy * 1.15 - (o.vy || 0)) * k];
}
// Le rêve : une de ces règles, tirée au sort toutes les 20 secondes.
export const REVES = { glace: 'Le sol est en savon', envers: 'Le monde est à l’envers', nains: 'Vous êtes minuscules', geants: 'Vous êtes géants', turbo: 'Vos pouvoirs s’affolent' };
// Quand une zone revient, elle a une surprise en plus de sa règle.
export const SURPRISES = { glace: 'Le sol est gelé', gardien: 'Le gardien du muséum s’est échappé', mannequins: 'Les mannequins sont de sortie', satellite: 'Un satellite vous dénonce', turbo: 'Pouvoirs rechargés en 4 secondes', nains: 'Vous êtes minuscules', geants: 'Vous êtes géants', courant: 'Un vent violent vous pousse', portails: 'Des cadres magiques sont apparus' };
const CLES_REVES = Object.keys(REVES);

// Tous les cachés courent à la même vitesse. Le chasseur court 5 % plus vite.
const VITESSE = 176, AVANTAGE = 1.05;
export function vitesse(chasse, eff, force, allure = 1) {
  if (force < .08) return 0;
  return Math.min(1, force) * VITESSE * (chasse ? AVANTAGE : 1) * (eff === 'deguise' ? .42 : eff === 'carapace' ? 0 : 1) * allure;
}
// Un fantôme vole tout droit, à travers les murs, mais il reste dans la map.
export const VOL = 235;
export const flotter = (x, y, dx, dy) => [borne(x + dx, T * 1.5, (W - 1.5) * T), borne(y + dy, T * 1.5, (H - 1.5) * T)];
const borne = (v, a, b) => Math.max(a, Math.min(b, v));
const nombre = v => (typeof v === 'number' && isFinite(v) ? v : 0);

// Les points : un joueur attrapé, une minute sans être trouvé, un bruit, un bruit risqué.
export const POINTS = { prise: 10, tenu: 10, bruit: 2, risque: 4, treize: 20 };
// Le caractère d'un robot, tiré de son nom de code : tous les appareils trouvent le même, et cinq robots de suite sont tous différents.
export const TRAITS = ['peureux', 'farceur', 'tetu', 'flemmard', 'curieux', 'cassecou'], traitDe = id => TRAITS[[...String(id)].reduce((n, c) => n + c.charCodeAt(0), 0) % TRAITS.length];
const BAVARD = { peureux: .8, farceur: 1.55, tetu: 1.15, flemmard: .9, curieux: 1, cassecou: 1 };
export class Partie {
  constructor(graine = Date.now()) {
    this.r = hasard(graine); this.joueurs = []; this.manche = 0; this.tour = 0;
    this.phase = 'attente'; this.reste = 0; this.attend = 0; this.eqChasse = 0;
    this.ev = []; this.evId = 0; this.temps = 0; this.leurres = []; this.choses = []; this.choseId = 0; this.gardien = null; this.mannequins = []; this.bouges = []; this.special = 5; this.sac = []; this.passages = {}; this.surprise = ''; this.courant = 0; this.courantT = 0; this.suivante = null; this.choix = null; this.total = 0; this.reve = ''; this.frisson = 2; this.gagnant = -1; this.arret = 0; this.arretPour = []; this.treize = false; this.nuits = 0; this.minuitFait = false; this.apres = false; this.chutes = 0; this.prochain = null; this.heure = estMinuit; this.mode = 'cache'; this.funs = []; this.eclats = false; this.mancheEclat = 0;
    this.monde = faireMonde(1);
  }
  // Deux joueurs du même nom : le second devient « Filou 2 ».
  nomLibre(nom, id) { let n = nom, k = 2; while (this.joueurs.some(j => j.id !== id && j.nom === n)) n = nom + ' ' + k++; return n; }
  ajouter(id, nom, perso, bot = false, tenue = 0, ban = 0, cin = 0, emo = 0, sur = 0) {
    if (this.joueurs.length >= MAX_JOUEURS || this.joueurs.some(j => j.id === id)) return null;
    const j = { st: [0, 0, 0, 0], id, nom: this.nomLibre(nom, id), perso: borne(perso | 0, 0, PERSOS.length - 1), bot, x: 0, y: 0, dir: 0, mv: 0, eq: 1, vivant: this.phase === 'attente', score: 0, eff: '', effR: 0, cd: 0, coup: 0, fige: 0, pas: 0, dg: 0, gad: [], vite: 0, lent: 0, vx: 0, vy: 0, gain: 0, stop: 0, regard: 0, bulle: 0, tenue: borne(tenue | 0, 0, TENUES.length - 1), ban: ban & 127, cin: cin & 63, sur: bot ? 5 + 10 + Math.floor(Math.random() * 45) : sur & 255, emo: bot ? this.emoteBot() : emo & 31, vuF: null, vuP: null, vuG: null, vuH: null };
    this.joueurs.push(j); return j;
  }
  retirer(id) {
    const i = this.joueurs.findIndex(j => j.id === id);
    if (i < 0) return;
    this.joueurs.splice(i, 1);
    if (this.joueurs.length < 2) { this.phase = 'attente'; return; }
    if (this.phase === 'cache' || this.phase === 'chasse') {
      if (this.treize) { if (!this.joueurs.some(j => j.eq === 0 && j.vivant)) this.finir(1); else if (!this.joueurs.some(j => j.eq === 1 && j.vivant)) this.finir(-1); return; } if (this.monde.zone.bout && this.joueurs.some(j => j.sauve) && !this.joueurs.some(j => j.eq === 1 && j.vivant)) return this.terminer();
      const caches = this.joueurs.filter(j => j.eq === 1 && j.vivant), chasseur = this.joueurs.some(j => j.eq === 0);
      if (caches.length && chasseur) return;
      if (chasseur) this.finir(0); // Plus personne à trouver.
      else if (caches.length > 1) this.designer(); // Le chasseur est parti : un caché prend sa lampe.
      else this.nouvelleManche();
    }
  }
  chasse(j) { return j.eq === this.eqChasse; }
  // Ce que la créature de l'hôtel entend, et de combien loin.
  bruit(type, x, y, loin = { pas: 330, cri: 2000, coup: 420, attrape: 600, sonnerie: 900, pouf: 260 }[type]) { const g = this.gardien; if (g && loin && this.regle === 'oreille' && g.repos <= 0 && Math.hypot(x - g.x, y - g.y) < loin && !(g.colere > 0 && type === 'pas' && Math.hypot(g.but?.[0] - g.x, g.but?.[1] - g.y) < Math.hypot(x - g.x, y - g.y))) { if (g.colere <= 0) this.dire('entendu', g.x, g.y); g.colere = 3.5; g.but = [x, y]; g.pense = 0; } }
  dire(type, x, y, a = 0, b = 0) { this.bruit(type, x, y); this.ev.push([++this.evId, type, Math.round(x), Math.round(y), a, b, this.temps]); }

  // Une règle du mode Fun est-elle allumée ?
  f(k) { return this.mode === 'fun' && this.funs.includes(k); }
  get pool() { return laZone(this.mode, this.funs); }
  // total : nombre de manches choisi par les joueurs. 0 = sans fin.
  nouveauMatch(garder = false) { if (!garder) { this.minuitFait = false; this.nuits = 0; this.chutes = 0; this.prochain = null; } this.podium = null; this.joueurs.forEach(j => { if (!garder) { j.score = 0; j.st = [0, 0, 0, 0]; } j.stop = 0; }); if (garder) { if (this.total) this.total += this.manche; return this.nouvelleManche(); } this.tour = Math.floor(this.r() * this.joueurs.length); this.sac = this.sac.filter(i => this.pool.includes(i)); if (this.suivante !== null && !this.pool.includes(this.suivante)) this.suivante = null; if (!this.manche && this.mode === 'cache') { const i = ZONES.findIndex(z => z.nouvelle); if (i >= 0) { this.suivante = i; if (!this.sac.length) { this.tirer(); this.sac = OUVERTES.filter(k => k !== i).sort(() => this.r() - .5); } } } this.manche = 0; this.mancheEclat = 1 + Math.floor(this.r() * MANCHES); this.presente = !this.sansIntro; this.nouvelleManche(); }
  // On pioche les zones au hasard, sans remise. Quand toutes sont passées, on remélange et ça repart, sans fin.
  tirer() {
    if (!this.sac.length) { this.sac = [...this.pool]; for (let i = this.sac.length - 1; i > 0; i--) { const k = Math.floor(this.r() * (i + 1)); [this.sac[i], this.sac[k]] = [this.sac[k], this.sac[i]]; } if (this.sac.at(-1) === this.zone) this.sac.unshift(this.sac.pop()); }
    return this.sac.pop();
  }
  // Après le trou noir (neuf), c'est la même manche qui continue ailleurs : même chasseur, et les attrapés ne reviennent pas.
  nouvelleManche() {
    const neuf = this.prochain; this.prochain = null; this.apres = !!neuf; if (!neuf) { this.manche++; this.tour++; this.minuitFait = false; } this.arret = 0; this.treize = false; this.zone = this.nuits > 0 ? this.secrete : this.force ?? this.choix ?? this.suivante ?? this.tirer(); if (this.nuits > 0) this.nuits--; this.suivante = null; this.reve = CLES_REVES[Math.floor(this.r() * CLES_REVES.length)];
    const z = ZONES[this.zone], passe = this.choix !== null ? 1 : this.passages[this.zone] = (this.passages[this.zone] || 0) + 1, sur = z.bout ? [] : Object.keys(SURPRISES).filter(k => k !== z.regle && !(z.style === 'cahier' && ['gardien', 'mannequins'].includes(k)) && !(z.regle === 'reve' && REVES[k])); this.surprise = this.choix !== null ? (sur.includes(this.surpriseVoulue) ? this.surpriseVoulue : '') : passe > 1 ? sur[Math.floor(this.r() * sur.length)] : '';
    this.monde = neuf || faireMonde((1 + Math.floor(this.r() * 1e8)) * ZONES.length + this.zone); cadrer(this.monde.zone);
    this.phase = 'cache'; this.attend = PRET + (this.presente ? PRESENTE : 0); this.reste = z.cache || CACHE; this.eqChasse = 0; this.leurres = []; this.choses = []; this.gardien = null; this.mannequins = []; this.bouges = []; this.special = 5; this.gagnant = -1;
    if (this.chefVoulu !== undefined) { this.tour = this.joueurs.length + this.chefVoulu; delete this.chefVoulu; } const chef = this.tour % this.joueurs.length;
    // Tous pareils : le skin et la tenue du chef, le temps de la partie.
    for (const j of this.joueurs) { if (this.f('meme')) { j.vrai ??= [j.perso, j.tenue]; [j.perso, j.tenue] = this.joueurs[0].vrai || [j.perso, j.tenue]; } else if (j.vrai) { [j.perso, j.tenue] = j.vrai; j.vrai = null; } }
    this.joueurs.forEach((j, i) => {
      Object.assign(j, { sauve: false, garde: 0, tapage: 0, eq: neuf ? j.eq : i === chef ? 0 : 1, vivant: neuf ? j.vivant : true, eff: '', effR: 0, cd: 0, coup: 0, fige: 0, mv: 0, vite: 0, lent: 0, vx: 0, vy: 0, gain: neuf ? j.gain : 0, bulle: 0, radar: 0, criR: 0, marque: 0, chemin: [], tient: -1, repos: 0, vers: null });
      const a = i === chef ? Math.PI / 2 : -Math.PI / 2 + (i - this.joueurs.length / 2) * .5;
      if (neuf) { [j.x, j.y, j.dir] = pointChute(this.monde, i, this.joueurs.length); return; } if (this.monde.zone.bout) { const k = this.joueurs.filter((q, n) => n !== chef).indexOf(j); [j.x, j.y] = i === chef ? this.placeLibre(45 * T, 12 * T) : this.placeLibre((5.6 + k % 2) * T, (9.8 + k * 1.1) * T); j.dir = i === chef ? Math.PI : 0; return; }
      [j.x, j.y] = this.placeLibre(W / 2 * T + Math.cos(a) * 74, 12.6 * T + Math.sin(a) * 74);
      j.dir = a;
    });
    for (let k = 0; k < BOITES * W / 36; k++) this.boite();
    // Un morceau d'horloge, caché dans une seule manche de la partie. Chaque joueur peut le ramasser une fois.
    if (!neuf && this.eclats && this.mode !== 'fun' && this.manche === this.mancheEclat) { const [x, y] = this.caseLoin(this.joueurs, 420); this.poser('eclat', x, y, 9999); this.choses.at(-1).pris = []; }
    if (this.a('portails')) for (let k = 0; k < 6; k++) { const c = this.choses.filter(q => q.t === 'portail'), [x, y] = this.caseLoin(c, 240); this.poser('portail', x, y, 9999, k >> 1); }
    if (!this.presente) this.dire('debut', 0, 0, neuf ? 1 : 0); this.presente = false;
  }
  // Rester sur une seule map (choix), ou revenir au hasard (null). Sans surprise : on la joue telle quelle.
  choisir(i, surprise = '') { this.choix = ZONES[i] ? i : null; this.surpriseVoulue = surprise; this.suivante = null; }
  caseLoin(de, mini) {
    for (let e = 0; ; e++) { const x = (1 + Math.floor(this.r() * (W - 2)) + .5) * T, y = (1 + Math.floor(this.r() * (H - 2)) + .5) * T; if (libre(this.monde, x, y) && (e > 80 || de.every(q => Math.hypot(q.x - x, q.y - y) > mini))) return [x, y]; }
  }
  // de : celui qui a posé le piège. Chacun pour soi : il marche sur tout le monde, sauf sur lui.
  poser(t, x, y, r, eq = -1, de = '') { this.choses.push({ id: ++this.choseId, t, x, y, r, eq, de, bip: 0 }); }
  boite() { const [x, y] = this.caseLoin(this.choses, 260); this.poser('boite', x, y, 999); }
  // Ce qui traîne par terre : boîtes, pièges, peaux de banane, nuages et réveils.
  gererChoses(dt) {
    for (const c of [...this.choses]) {
      if ((c.r -= dt) <= 0) { this.choses = this.choses.filter(q => q !== c); if (c.t === 'comete') this.impact(c); if (c.t === 'attente') this.boite(); continue; }
      if (c.t === 'reveil') { c.bip -= dt; if (c.r < 5 && c.bip <= 0) { c.bip = .45; this.dire('sonnerie', c.x, c.y); if (!c.vu) { c.vu = 1; for (const q of this.joueurs) if (q.vivant && q.eq !== c.eq && Math.hypot(q.x - c.x, q.y - c.y) < 300) this.dire('echo', q.x, q.y, c.eq); } } continue; }
      if (c.t === 'fumee' || c.t === 'attente' || c.t === 'comete') continue;
      if (c.t === 'eclat') { for (const j of this.joueurs) if (j.vivant && !j.bot && !c.pris.includes(j.id) && Math.hypot(j.x - c.x, j.y - c.y) < 40) { c.pris.push(j.id); this.dire('eclat', c.x, c.y, j.id); } continue; }
      if (c.t === 'portail') {
        for (const j of this.joueurs) if (j.vivant && !(j.portail > this.temps) && Math.hypot(j.x - c.x, j.y - c.y) < 24) { const s = this.choses.find(q => q !== c && q.t === 'portail' && q.eq === c.eq); if (!s) continue; this.dire('portail', c.x, c.y, j.id); [j.x, j.y] = this.placeLibre(s.x, s.y); this.dire('portail', j.x, j.y, j.id); j.portail = this.temps + 1.8; }
        continue;
      }
      for (const j of this.joueurs) {
        if (!j.vivant || Math.hypot(j.x - c.x, j.y - c.y) > (c.t === 'boite' ? 46 : c.t === 'colle' ? 48 : 30)) continue;
        if (c.t === 'boite') { if (j.gad.length >= POCHES || (this.phase === 'cache' && this.chasse(j))) continue; const l = NOMS_GADGETS.filter(k => !j.gad.includes(k) && (k !== 'echange' || (this.joueurs.length > 2 && !this.chasse(j)))), g = l[Math.floor(this.r() * l.length)]; j.gad.push(g); this.dire('trouve', c.x, c.y, j.id, g); c.t = 'attente'; c.r = 10; break; }
        if ((c.de ? j.id === c.de : j.eq === c.eq) || j.eff === 'carapace') continue;
        if (c.t === 'colle') { if (j.lent < .3) this.dire('zip', j.x, j.y, j.id); j.lent = Math.max(j.lent, 1); continue; }
        if (c.t === 'tapette') { j.fige = 2; j.eff = ''; j.effR = 0; this.dire('clac', c.x, c.y, j.id); this.dire('echo', c.x, c.y, c.eq); } else { j.eff = 'glisse'; j.effR = .5; this.dire('zip', c.x, c.y, j.id); }
        this.choses = this.choses.filter(q => q !== c); break;
      }
    }
  }
  // Les mannequins du bal : figés dès qu'un joueur les a dans son champ de vision, rapides dès qu'on se retourne.
  bougerMannequins(dt) {
    const m = this.monde, vivants = this.joueurs.filter(j => j.vivant), proies = vivants.filter(j => !['deguise', 'carapace', 'invisible'].includes(j.eff) && j.fige <= 0 && !(j.tranquille > this.temps)); this.carteT = (this.carteT || 0) - dt;
    if (this.carteT <= 0) { this.carteT = .35; for (const j of proies) { const cx = Math.floor(j.x / T), cy = Math.floor(j.y / T); let i = cy * W + cx; if (m.occ[i]) i = [i - 1, i + 1, i - W, i + W].find(k => !m.occ[k]) ?? -1; j.carte = i < 0 ? null : champ(m, i % W, Math.floor(i / W)); } }
    for (const g of this.mannequins) {
      g.bouge = 0; if ((g.repos -= dt) > 0) continue;
      if (vivants.some(j => Math.hypot(g.x - j.x, g.y - j.y) < 460 && ecart(Math.atan2(g.y - j.y, g.x - j.x), j.regard) < .66 && voit(m, j.x, j.y, g.x, g.y))) continue;
      const cx = Math.floor(g.x / T), cy = Math.floor(g.y / T); let c = null, dc = 1e9;
      for (const j of proies) { const d = j.carte ? j.carte[cy * W + cx] : -1, v = d < 0 ? Math.hypot(j.x - g.x, j.y - g.y) / T + 3 : d; if (v < dc) { dc = v; c = j; } } if (!c) continue;
      let but = [c.x, c.y]; if (dc > 1.5 && c.carte) { let md = 1e9; for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const d = c.carte[(cy + b) * W + cx + a]; if (d >= 0 && d < md) { md = d; but = [(cx + a + .5) * T, (cy + b + .5) * T]; } } }
      const a = Math.atan2(but[1] - g.y, but[0] - g.x); g.dir = Math.atan2(c.y - g.y, c.x - g.x); g.bouge = 1; [g.x, g.y] = marcher(m, g.x, g.y, Math.cos(a) * 104 * dt, Math.sin(a) * 104 * dt);
      if ((g.pas -= dt) <= 0) { g.pas = .5; this.dire('grince', g.x, g.y); }
      if (Math.hypot(c.x - g.x, c.y - g.y) < 31) { this.dire('bouh', c.x, c.y, c.id); c.eff = ''; c.effR = 0; c.vx = c.vy = 0; [c.x, c.y] = this.caseLoin([...this.mannequins, ...vivants.filter(q => q.eq !== c.eq)], 260); c.fige = 1.2; c.tranquille = this.temps + 7; g.repos = 8; }
    }
  }
  // La main géante de la maison de poupée : elle range un meuble, ou un joueur qui se prend pour un meuble.
  mainGeante() {
    const c = caseDegagee(this.monde, () => this.r()); if (!c) return; const [cx, cy] = c, d = this.joueurs.filter(j => j.vivant && j.eff === 'deguise'), cible = d.length && this.r() < .5 ? d[Math.floor(this.r() * d.length)] : null;
    if (cible) { this.dire('main', cible.x, cible.y, -1, cy * W + cx); cible.x = (cx + .5) * T; cible.y = (cy + .5) * T; cible.vx = cible.vy = 0; return; }
    const l = this.monde.objets.map((o, i) => i).filter(i => !this.monde.objets[i].haut && !this.monde.objets[i].pris), i = l[Math.floor(this.r() * l.length)], o = this.monde.objets[i]; if (this.joueurs.some(j => j.vivant && Math.hypot(j.x - (cx + .5) * T, j.y - (cy + .5) * T) < 50)) return;
    this.dire('main', o.x, o.y, i, cy * W + cx); bougerMeuble(this.monde, i, cx, cy); this.bouges.push([i, cy * W + cx]);
  }
  // Le gardien du muséum. Il s'en prend à tout le monde, chasseur compris : il n'élimine pas, il jette dehors.
  bougerGardien(dt) {
    const g = this.gardien, m = this.monde; g.repos = Math.max(0, g.repos - dt); g.colere = Math.max(0, g.colere - dt); if (g.repos > 0) return;
    if ((g.pense -= dt) <= 0) {
      g.pense = .3;
      const vus = this.regle === 'oreille' ? [] : this.joueurs.filter(j => j.vivant && !['invisible', 'deguise', 'carapace'].includes(j.eff)).map(j => [j, Math.hypot(j.x - g.x, j.y - g.y)]).filter(([j, d]) => d < 270 && (d < 70 || ecart(Math.atan2(j.y - g.y, j.x - g.x), g.dir) < 1.1) && voit(m, g.x, g.y, j.x, j.y) && !enfume(this.choses, g, j)).sort((a, b) => a[1] - b[1]);
      if (vus.length) { if (g.colere <= 0) this.dire('gardien', g.x, g.y); g.colere = 3; g.but = [vus[0][0].x, vus[0][0].y]; }
      else if (!g.but || Math.hypot(g.but[0] - g.x, g.but[1] - g.y) < 24) g.but = this.caseLoin([g], 200);
      const cx = Math.floor(g.but[0] / T), cy = Math.floor(g.but[1] / T); let i = cy * W + cx;
      if (m.occ[i]) i = [i - 1, i + 1, i - W, i + W].find(k => !m.occ[k]) ?? -1;
      if (i < 0) g.but = null; else g.carte = champ(m, i % W, Math.floor(i / W));
    }
    if (!g.but || !g.carte) return;
    const cx = Math.floor(g.x / T), cy = Math.floor(g.y / T); let mi = null, md = 1e9;
    for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const d = g.carte[(cy + dy) * W + cx + dx]; if (d >= 0 && d < md) { md = d; mi = [(cx + dx + .5) * T, (cy + dy + .5) * T]; } }
    if (!mi) { g.but = null; return; } if (md === 0) mi = g.but;
    const a = Math.atan2(mi[1] - g.y, mi[0] - g.x), v = g.colere > 0 ? 152 : 66; g.dir += Math.atan2(Math.sin(a - g.dir), Math.cos(a - g.dir)) * Math.min(1, dt * 6);
    [g.x, g.y] = marcher(m, g.x, g.y, Math.cos(a) * v * dt, Math.sin(a) * v * dt);
    if ((g.pas -= dt) <= 0) { g.pas = g.colere > 0 ? .32 : .75; this.dire('cles', g.x, g.y); }
    for (const j of this.joueurs) if (j.vivant && j.eff !== 'carapace' && Math.hypot(j.x - g.x, j.y - g.y) < 32) {
      this.dire('bouh', j.x, j.y, j.id); j.eff = ''; j.effR = 0; j.vx = j.vy = 0; [j.x, j.y] = this.caseLoin([g, ...this.joueurs.filter(q => q.eq !== j.eq)], 330); j.fige = 1.2; g.repos = 4; g.colere = 0; g.but = null; break;
    }
  }
  gadget(j, poche) {
    const g = j.gad[poche]; if (!g) return;
    if (g === 'gant') {
      const q = this.cible(j, 130, 1, true); if (!q) { this.dire('vide', j.x, j.y, j.id); return; } // Personne devant : on le garde.
      const a = Math.atan2(q.y - j.y, q.x - j.x); q.dir = a; if (!q.leurre) { if (q.eff === 'carapace') { q.eff = ''; } q.eff = 'glisse'; q.effR = .75; } this.dire('paf', q.x, q.y, j.id);
    }
    if (g === 'ressort') { let ok = 0; for (let d = 240; d > 50; d -= 8) { const x = j.x + Math.cos(j.dir) * d, y = j.y + Math.sin(j.dir) * d; if (libre(this.monde, x, y)) { this.dire('pouf', j.x, j.y); j.x = x; j.y = y; ok = 1; break; } } if (!ok) return; }
    const autres = this.joueurs.filter(q => q !== j && q.vivant);
    if (g === 'echange') { const caches = this.chasse(j) ? [] : autres.filter(q => !this.chasse(q)), q = caches[Math.floor(this.r() * caches.length)]; if (!q || this.phase === 'cache') { this.dire('vide', j.x, j.y, j.id); return; } this.dire('pouf', j.x, j.y); this.dire('pouf', q.x, q.y); [j.x, j.y, q.x, q.y] = [q.x, q.y, j.x, j.y]; j.vx = j.vy = q.vx = q.vy = 0; j.eff = q.eff = ''; j.effR = q.effR = 0; j.fige = q.fige = .5; this.dire('troc', q.x, q.y, j.id, q.id); }
    if (g === 'flash') for (const q of autres) if (Math.hypot(q.x - j.x, q.y - j.y) < 380 && ecart(Math.atan2(q.y - j.y, q.x - j.x), j.dir) < 1.1 && voit(this.monde, j.x, j.y, q.x, q.y)) { q.fige = Math.max(q.fige, .7); q.aveugle = this.temps + 2; this.dire('aveugle', q.x, q.y, q.id); }
    if (g === 'bulle') j.bulle = 8;
    if (g === 'radar') { j.radar = 5; j.echoT = 0; }
    if (g === 'brouilleur') for (const q of autres) { q.cd = Math.max(q.cd, 8); this.dire('brouille', q.x, q.y, q.id); }
    if (g === 'colle') this.poser('colle', j.x, j.y, 25, j.eq, j.id);
    j.gad.splice(poche, 1);
    if (g === 'patins') j.vite = 6;
    else if (g === 'banane') for (const e of [-.7, 0, .7]) { const x = j.x - Math.cos(j.dir + e) * 44, y = j.y - Math.sin(j.dir + e) * 44, ok = libre(this.monde, x, y); if (ok || !e) this.poser('banane', ok ? x : j.x, ok ? y : j.y, 60, j.eq, j.id); }
    else if (g === 'fumee') this.poser('fumee', j.x, j.y, 7);
    else if (g === 'reveil') { let x = j.x, y = j.y; for (let d = 230; d > 20; d -= 12) { const a = j.x + Math.cos(j.dir) * d, b = j.y + Math.sin(j.dir) * d; if (libre(this.monde, a, b)) { x = a; y = b; break; } } this.poser('reveil', x, y, 6, j.eq, j.id); }
    this.dire('pouvoir', j.x, j.y, g, j.id);
  }
  // La comète touche le sol : ceux qui sont restés dans le cercle valsent, et leurs adversaires les voient.
  impact(c) { this.dire('impact', c.x, c.y); for (const j of this.joueurs) if (j.vivant && Math.hypot(j.x - c.x, j.y - c.y) < COMETE) { if (j.eff === 'carapace') continue; if (j.bulle > 0) { j.bulle = 0; this.dire('plop', j.x, j.y, j.id, j.id); continue; } j.dir = Math.atan2(j.y - c.y, j.x - c.x); j.eff = 'glisse'; j.effR = .5; this.dire('echo', j.x, j.y, 1 - j.eq); } }
  // La grande aiguille : elle part de l'horloge, fait un tour en 14 secondes, et sa lumière s'arrête aux murs.
  tournerAiguille(dt) {
    this.courant = (this.courant + dt * Math.PI * 2 / 14) % (Math.PI * 2); const cx = W / 2 * T, cy = 12.5 * T, a = this.courant, X = cx + Math.cos(a) * 58, Y = cy + Math.sin(a) * 58;
    for (const j of this.joueurs) if (j.vivant && !(j.aiguille > this.temps) && !['deguise', 'carapace', 'invisible'].includes(j.eff)) { const d = Math.hypot(j.x - cx, j.y - cy); if (d > 60 && ecart(Math.atan2(j.y - cy, j.x - cx), a) < Math.max(.035, 16 / d) && voit(this.monde, X, Y, j.x, j.y)) { j.aiguille = this.temps + 2; this.dire('aiguille', j.x, j.y, j.id); this.dire('echo', j.x, j.y, 1 - j.eq); } }
  }
  placeLibre(x, y) {
    for (let r = 0; r < 400; r += 12) for (let a = 0; a < 6.28; a += .5) {
      const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
      if (libre(this.monde, px, py)) return [px, py];
    }
    return [x, y];
  }

  avancer(dt, entrees) {
    cadrer(this.monde.zone);
    this.temps += dt;
    this.ev = this.ev.filter(e => this.temps - e[6] < .9);
    if (this.phase === 'match') return this.gererEmotes(entrees);
    if (this.phase === 'attente') return;
    this.voter(entrees); if (this.phase === 'match') return;
    // Tout s'arrête : le ralenti d'une capture, ou le silence avant le treizième coup. Le temps des pouvoirs s'arrête aussi.
    if (this.arret > 0) { this.arret -= dt; this.temps -= dt; if (this.arretPour.length) this.reagir(entrees); if (this.arret <= 0) { this.arret = 0; if (this.f('conta')) this.contaminer(this.arretPour[1]); if (!this.joueurs.some(j => !this.chasse(j) && j.vivant)) this.terminer(); } return; }
    if (this.phase === 'minuit') { if ((this.reste -= dt) <= 0) this.nouvelleManche(); return; }
    if (this.phase === 'decolle') { if ((this.reste -= dt) <= 0) this.finir(-1); return; }
    // Trois, deux, un : personne ne bouge, puis le chasseur commence à compter.
    if (this.phase === 'cache' && this.attend > 0) { const a = this.attend; this.attend = Math.max(0, a - dt); if (a > PRET && this.attend <= PRET) this.dire('debut', 0, 0); if (!this.attend) this.dire('partez', 0, 0); return; }
    this.reste -= dt; if (this.apres && this.phase === 'chasse' && GUETS.some(g => this.reste <= g && this.reste + dt > g)) this.dire('guet', 0, 0);
    if (this.phase === 'fin') {
      this.gererEmotes(entrees);
      if (this.reste <= 0) {
        if (this.total && this.manche >= this.total) this.arreter(); else this.nouvelleManche();
      }
      return;
    }
    if (this.reste <= 0) {
      if (this.phase === 'cache') { this.phase = 'chasse'; this.reste = this.apres ? TROU : this.presse || this.monde.zone.duree || CHASSE; if (this.a('gardien') || this.a('oreille')) { const [x, y] = this.caseLoin(this.joueurs, 380); this.gardien = { x, y, dir: 0, repos: 2, colere: 0, pense: 0, but: null, pas: 0 }; } if (this.a('mannequins')) for (let i = 0; i < 4; i++) { const [x, y] = this.caseLoin([...this.joueurs, ...this.mannequins], 220); this.mannequins.push({ x, y, dir: this.r() * 6, repos: 4 + i * 3, pas: 0, bouge: 0 }); } this.dire('ouverture', 0, 0); }
      else if (!this.treize && this.tireTreize()) return this.sonnerTreize();
      else if (this.mode === 'horloge') return this.terminer();
      else return this.finir(-1); // Minuit pile : la minute est passée.
    }
    for (const j of this.joueurs) if (j.vivant) this.bouger(j, entrees.get(j.id), dt); else if (!j.sauve && !this.f('conta')) this.hanter(j, entrees.get(j.id), dt);
    this.gererChoses(dt); if (this.phase === 'chasse' && this.monde.zone.bout) this.garderHorloge(dt); if (this.phase === 'chasse' && this.f('bruit')) this.tapage(dt);
    if (this.regle === 'aiguille') { if (this.phase === 'chasse') this.tournerAiguille(dt); } else if ((this.courantT -= dt) <= 0) { this.courantT = 5 + this.r() * 4; this.courant = Math.round(this.r() * 628) / 100; if (this.a('courant')) this.dire('courant', 0, 0, this.courant); }
    if (this.regle === 'frisson' && (this.frisson -= dt) <= 0) { this.frisson = 1 + this.r() * 2.6; const p = this.monde.objets.filter(o => !o.haut && !o.pris), o = p[Math.floor(this.r() * p.length)]; this.dire('frisson', o.x, o.y); }
    if (this.phase !== 'chasse') return;
    if (!this.monde.zone.bout && !this.minuitFait && !this.treize && !this.arret && this.reste > 8 && this.reste <= TROU && this.heure()) return this.sonnerMinuit();
    if (this.monde.zone.regle === 'reve' && Math.ceil(this.reste / 20) !== Math.ceil((this.reste + dt) / 20) && this.reste < CHASSE - 1) { const l = CLES_REVES.filter(k => k !== this.reve); this.reve = l[Math.floor(this.r() * l.length)]; this.dire('reve', 0, 0, this.reve); }
    if (this.regle === 'main' && (this.special -= dt) <= 0) { this.special = 2.6 + this.r() * 2; this.mainGeante(); }
    if (this.regle === 'cometes' && (this.special -= dt) <= 0) { this.special = 1.1 + this.r() * 1.3; const l = this.joueurs.filter(j => j.vivant), q = l[Math.floor(this.r() * l.length)]; let [x, y] = this.r() < .45 && q ? [q.x + (this.r() - .5) * 150, q.y + (this.r() - .5) * 150] : this.caseLoin([], 0); x = borne(x, 2 * T, (W - 2) * T); y = borne(y, 2 * T, (H - 2) * T); this.poser('comete', x, y, 1.9); this.dire('comete', x, y); }
    if (this.a('satellite') && (this.special -= dt) <= 0) { this.special = 9; this.dire('satellite', W / 2 * T, 12 * T); for (const q of this.joueurs) if (q.vivant && q.eff !== 'carapace') this.dire('echo', q.x, q.y, 1 - q.eq); }
    if (this.gardien) this.bougerGardien(dt); if (this.mannequins.length) this.bougerMannequins(dt);
    for (const l of this.leurres) {
      const [x, y] = deplacer(this.monde, l.x, l.y, Math.cos(l.dir) * 160 * dt, Math.sin(l.dir) * 160 * dt);
      if (Math.hypot(x - l.x, y - l.y) < 60 * dt) l.dir += 1.7;
      l.x = x; l.y = y; l.r -= dt; l.pas -= dt;
      if (l.pas <= 0) { l.pas = .3; this.dire('pas', x, y, l.id); }
    }
    this.leurres = this.leurres.filter(l => l.r > 0);
    const proies = this.joueurs.filter(j => !this.chasse(j) && j.vivant);
    if (!proies.length && !this.arret) this.terminer();
  }
  // Plus personne à attraper. Dans le mode Horloge, si quelqu'un est rentré, elle s'envole.
  terminer() { if (this.monde.zone.bout && this.joueurs.some(j => j.sauve)) { this.phase = 'decolle'; this.reste = DECOLLE; this.leurres = []; this.dire('decolle', 0, 0); } else this.finir(this.eqChasse); }
  // Contagion : l'attrapé prend une lampe et chasse avec les autres.
  contaminer(id) { const c = this.joueurs.find(j => j.id === id); if (!c || c.vivant) return; c.vivant = true; c.eq = this.eqChasse; c.fige = 2.2; c.cd = 0; c.tient = -1; this.dire('conta', c.x, c.y, c.id); }
  // Boucan : chacun fait un bruit toutes les trois ou quatre secondes, chasseur compris.
  tapage(dt) { for (const j of this.joueurs) if (j.vivant && (j.tapage -= dt) <= 0) { j.tapage = 2.6 + this.r() * 1.6; this.dire('cri', j.x, j.y, j.id, Math.floor(this.r() * CRIS.length)); } }
  // Les portes de l'horloge : un caché qui en touche une est à l'abri. Le chasseur, lui, ne peut pas camper devant.
  garderHorloge(dt) {
    for (const j of this.joueurs) if (j.vivant) {
      if (!this.chasse(j)) { if (j.fige <= 0 && PORTES.some(([x, y]) => Math.hypot(j.x - x, j.y - y) < 40)) { j.vivant = false; j.sauve = true; j.eff = ''; j.effR = 0; j.mv = 0; j.st[2]++; this.marquer(j, POINTS.tenu); this.dire('sauve', j.x, j.y, j.id); } continue; }
      const dx = j.x - BOUT[0], dy = j.y - BOUT[1], d = Math.hypot(dx, dy); j.garde = Math.max(0, (j.garde || 0) + (d < RONDE ? dt : -dt * .7));
      if (j.garde >= GARDE) { j.garde = 1.4; j.dir = dx > 0 && Math.abs(dy) < 120 ? (dy < 0 ? -1 : 1) * Math.PI * .56 : Math.atan2(dy, dx); j.eff = 'glisse'; j.effR = .8; this.dire('ouste', j.x, j.y, j.id); }
    }
  }
  // Les smileys pendant le ralenti. Les robots en envoient aussi : le chasseur nargue, celui qui est pris râle.
  reagir(entrees) {
    for (const j of this.joueurs) {
      if (j.bot) { if (j.smiley > 0 && this.arret < j.smiley) { j.smiley = -1; const l = j.id === this.arretPour[1] ? [2, 3, 3] : j.id === this.arretPour[0] ? [0, 1, 4] : [0, 0, 1, 5]; this.dire('smiley', 0, 0, j.id, l[Math.floor(this.r() * l.length)]); } continue; }
      const v = nombre(entrees.get(j.id)?.r); if (j.vuR === undefined) j.vuR = v < 16 ? 0 : v - 16; if (v > j.vuR) { j.vuR = v; if (v % 16 < 6) this.dire('smiley', 0, 0, j.id, v % 16); }
    }
  }
  // Le treizième coup : rare, et jamais deux fois de suite. Les cachés qui restent chassent le chasseur pendant 13 secondes.
  tireTreize() { if (this.sansFilm || this.monde.zone.bout || this.mode === 'fun' || !this.joueurs.some(j => j.eq === 0)) return false; if (this.forceTreize) return true; return this.manche - (this.dernierTreize ?? -9) > 2 && this.r() < 1 / 7; }
  sonnerTreize() {
    this.dernierTreize = this.manche; this.treize = true; this.eqChasse = 1; this.reste = TREIZE; this.arret = SILENCE; this.arretPour = []; this.leurres = [];
    // Ils ont tenu la minute : leurs points sont gagnés, quoi qu'il arrive ensuite.
    for (const j of this.joueurs) { j.eff = ''; j.effR = 0; j.cd = 0; j.fige = 0; j.lent = 0; j.vx = j.vy = 0; if (j.eq === 1 && j.vivant) { this.marquer(j, POINTS.tenu); j.st[2]++; j.fige = 1.4; } }
    this.dire('treize', 0, 0);
  }
  // Minuit pour de vrai : un trou noir avale la map, puis on tombe dans une map qui n'existe qu'à cette heure-là.
  sonnerMinuit() {
    this.minuitFait = true; this.phase = 'minuit'; this.reste = dureeFilm(this.chutes + 1); this.leurres = []; this.gardien = null; this.mannequins = []; this.nuits = 1; this.chutes++; this.secrete = secreteDuJour();
    for (const j of this.joueurs) { j.eff = ''; j.effR = 0; j.mv = 0; }
    this.prochain = faireMonde((1 + Math.floor(this.r() * 1e8)) * ZONES.length + this.secrete); cadrer(this.monde.zone); this.dire('minuit', 0, 0);
  }
  // La zone a-t-elle cette règle, d'origine ou en surprise ?
  a(k) { return this.regle === k || this.surprise === k || (k === 'glace' && this.f('glisse')) || (k === 'nains' && this.f('mini')); }
  get regle() { const r = this.monde.zone.regle; return r === 'reve' ? this.reve : r; }
  // Chacun pour soi : le chasseur gagne s'il a trouvé tout le monde, sinon seuls ceux qui n'ont pas été trouvés gagnent.
  aGagne(j) { return this.phase === 'fin' && ((this.gagnant >= 0 ? j.eq === this.eqChasse && j.vivant : j.eq !== this.eqChasse && (this.monde.zone.bout ? j.sauve : j.vivant))); }
  // Les robots n'ont jamais Choqué, elle est trop rare.
  emoteBot() { const l = EMOTES.map((e, i) => i).filter(i => !EMOTES[i].premier); return l[Math.floor(this.r() * l.length)]; }
  // Après une manche, un gagnant au hasard passe devant et fait son emote, une seule fois. S'il est seul à avoir gagné, il recommence autant qu'il veut.
  choisirDevant() {
    this.devant = ''; const g = this.joueurs.filter(j => this.aGagne(j)), j = g[Math.floor(this.r() * g.length)]; this.devant = j ? j.id : ''; this.seul = g.length === 1; this.choisi = false; this.devantT = j ? this.temps + (j.bot ? 1.5 : 5) : 1e9; // Un vrai joueur a le temps de choisir son emote. Sinon, celle de son casier part toute seule.
  }
  gererEmotes(entrees) {
    const d = this.joueurs.find(q => q.id === this.devant), libre = this.phase === 'match' || this.seul, danser = (j, e) => { j.emoteT = this.temps + .6; j.emoteBot = this.temps + dureeDe(e) + 1 + this.r() * 2; this.dire('emote', 0, 0, j.id, e); };
    if (d && this.temps >= this.devantT) { this.devantT = 1e9; const e = d.bot ? this.emoteBot() : d.emo & 15; danser(d, EMOTES[e] ? e : 0); }
    else if (d?.bot && libre && this.devantT === 1e9 && this.temps > d.emoteBot) danser(d, this.emoteBot());
    for (const j of this.joueurs) if (!j.bot) { const v = nombre(entrees.get(j.id)?.e); if (v > (j.vuE ?? 0) && j === d && (libre || !this.choisi) && this.temps > j.emoteT && EMOTES[v % 16]) { this.devantT = 1e9; this.choisi = true; danser(j, v % 16); } j.vuE = Math.max(j.vuE ?? 0, v); }
  }
  // La partie s'arrête quand les joueurs le décident, à la majorité.
  arreter() { this.phase = 'match'; this.arret = 0; for (const j of this.joueurs) j.sort = this.r(); this.podium = [...this.joueurs].sort((a, b) => b.score - a.score || (this.mode === 'fun' ? b.st[0] + b.st[2] - a.st[0] - a.st[2] : 0) || b.st[0] - a.st[0] || a.st[1] - b.st[1] || a.sort - b.sort).map(j => j.id); this.devant = this.podium[0]; this.devantT = this.temps + CEREMONIE; this.leurres = []; this.choses = []; this.gardien = null; this.joueurs.forEach(j => { j.stop = 0; j.eff = ''; }); this.dire('victoire', 0, 0); }
  get votes() { const h = this.joueurs.filter(j => !j.bot); return [h.filter(j => j.stop).length, Math.floor(h.length / 2) + 1]; }
  voter(entrees) { for (const j of this.joueurs) if (!j.bot) j.stop = entrees.get(j.id)?.s ? 1 : 0; const [a, b] = this.votes; if (a >= b) this.arreter(); }
  // Un seul chasseur par manche, à tour de rôle. S'il quitte la partie, un caché prend sa lampe.
  designer() {
    const c = this.joueurs.filter(j => j.eq === 1 && j.vivant), neuf = c[Math.floor(this.r() * c.length)]; if (!neuf) return;
    for (const j of this.joueurs) if (j.eq === 0) j.eq = 1; neuf.eq = 0; neuf.eff = ''; neuf.effR = 0; neuf.fige = 2;
  }
  finir(equipe) {
    this.phase = 'fin'; this.reste = FIN; this.arret = 0; this.suivante = this.nuits > 0 ? this.secrete : this.force ?? this.choix ?? this.tirer(); this.gagnant = equipe; this.leurres = [];
    // Des points par capture (voir attraper). Au bout de la minute, chaque joueur pas attrapé en gagne aussi.
    for (const j of this.joueurs) { j.eff = ''; if (equipe < 0 && !this.monde.zone.bout && j.vivant && !this.chasse(j) && (j.st[2]++, true)) this.marquer(j, this.treize ? POINTS.treize : POINTS.tenu); }
    for (const j of this.joueurs) { j.emoteT = 0; j.emoteBot = this.temps + 2.6 + this.r() * 4; } this.choisirDevant();
    this.dire('fin', 0, 0, equipe);
  }
  bouger(j, e, dt) {
    const chasse = this.chasse(j);
    j.cd = Math.max(0, j.cd - dt); j.coup = Math.max(0, j.coup - dt); j.fige = Math.max(0, j.fige - dt);
    j.bulle = Math.max(0, j.bulle - dt); this.ecouter(j, dt); this.crier(j, e, dt); j.vite = Math.max(0, j.vite - dt); j.lent = Math.max(0, j.lent - dt);
    if (j.effR > 0 && (j.effR -= dt) <= 0) { if (j.eff === 'glisse') j.fige = .6; if (['deguise', 'invisible', 'rikiki'].includes(j.eff)) this.dire('pouf', j.x, j.y); j.eff = ''; j.effR = 0; }
    let mx = borne(nombre(e?.mx), -1, 1), my = borne(nombre(e?.my), -1, 1), f = Math.hypot(mx, my);
    if (f > 1) { mx /= f; my /= f; f = 1; }
    // Les actions arrivent sous forme de compteurs : rien ne se perd si un message saute.
    const nf = nombre(e?.f), np = nombre(e?.p), ng = nombre(e?.g), nh = nombre(e?.h); j.regard = typeof e?.a === 'number' && isFinite(e.a) ? e.a : j.dir;
    const veutF = j.vuF !== null && nf > j.vuF, veutP = j.vuP !== null && np > j.vuP, veutG = j.vuG !== null && ng > j.vuG, veutH = j.vuH !== null && nh > j.vuH;
    if (e) { j.vuF = nf; j.vuP = np; j.vuG = ng; j.vuH = nh; }
    if (j.fige > 0 || (this.phase === 'cache' && chasse)) { j.mv = 0; j.vx = j.vy = 0; return; }
    if (j.eff === 'bond') {
      [j.x, j.y] = deplacer(this.monde, j.x, j.y, Math.cos(j.dir) * 640 * dt, Math.sin(j.dir) * 640 * dt); j.mv = 1;
      const c = this.cible(j, 34, 3.2); if (c) this.attraper(j, c);
      return;
    }
    if (j.eff === 'glissade' || j.eff === 'glisse') { const w = j.eff === 'glisse' ? 300 : 500; [j.x, j.y] = deplacer(this.monde, j.x, j.y, Math.cos(j.dir) * w * dt, Math.sin(j.dir) * w * dt); j.mv = 1; return; }
    // Le chasseur éclaire là où il regarde ; les autres se tournent vers où ils marchent.
    const vise = chasse && typeof e?.a === 'number' && isFinite(e.a); if (vise) j.dir = Math.atan2(Math.sin(e.a), Math.cos(e.a));
    const v = vitesse(chasse, j.eff, f, this.allure(j));
    if (v && !vise) j.dir = Math.atan2(my, mx);
    const glace = this.a('glace'), x0 = j.x, y0 = j.y; [j.vx, j.vy] = elan(j, v ? mx / f * v : 0, v ? my / f * v : 0, dt, glace);
    if (Math.hypot(j.vx, j.vy) > 3) { [j.x, j.y] = marcher(this.monde, j.x, j.y, j.vx * dt, j.vy * dt); if (glace) { j.vx = (j.x - x0) / dt; j.vy = (j.y - y0) / dt; } }
    if (v && this.a('courant') && !['deguise', 'carapace'].includes(j.eff)) [j.x, j.y] = deplacer(this.monde, j.x, j.y, Math.cos(this.courant) * COURANT * dt, Math.sin(this.courant) * COURANT * dt);
    j.mv = v ? f : 0;
    // Le couloir de l'école : y courir se remarque, sauf pendant la sonnerie.
    if (f > .62 && v && !chasse && this.phase === 'chasse' && !this.recre && this.a('couloir') && !['deguise', 'rikiki', 'invisible', 'feutre'].includes(j.eff) && !(j.cri > this.temps) && this.auCouloir(j)) { j.cri = this.temps + 1.6; this.dire('couloir', j.x, j.y, j.id); }
    if (f > .62 && v && !['deguise', 'rikiki', 'feutre'].includes(j.eff) && !this.recre) { j.pas -= dt; if (j.pas <= 0) { j.pas = .3; this.dire('pas', j.x, j.y, j.id); } } else j.pas = Math.min(j.pas, .12);
    if (veutG) this.gadget(j, 0); else if (veutH) this.gadget(j, 1);
    if (veutP) this.pouvoir(j, chasse);
    if (veutF && chasse && this.phase === 'chasse' && j.coup <= 0) this.frapper(j);
  }
  // Un attrapé devient un fantôme. Il traverse tout, personne de vivant ne le voit, et il déplace les petits meubles.
  hanter(j, e, dt) {
    if (j.bot) return this.hanterSeul(j, dt); j.repos = Math.max(0, (j.repos || 0) - dt);
    let mx = borne(nombre(e?.mx), -1, 1), my = borne(nombre(e?.my), -1, 1), f = Math.hypot(mx, my); if (f > 1) { mx /= f; my /= f; f = 1; }
    if (f > .08) { [j.x, j.y] = flotter(j.x, j.y, mx * VOL * dt, my * VOL * dt); j.dir = Math.atan2(my, mx); } j.mv = f > .08 ? f : 0;
    const nf = nombre(e?.f), veut = j.vuF !== null && nf > j.vuF; if (e) { j.vuF = nf; j.vuP = nombre(e.p); j.vuG = nombre(e.g); j.vuH = nombre(e.h); } if (veut) this.porter(j);
  }
  // Prendre le meuble le plus proche, ou reposer celui qu'on tient.
  porter(j) {
    const m = this.monde, non = () => this.dire('pasici', j.x, j.y, j.id);
    if (j.tient >= 0) {
      const cx = Math.floor(j.x / T), cy = Math.floor(j.y / T), x = (cx + .5) * T, y = (cy + .5) * T; if (this.joueurs.some(q => q.vivant && Math.hypot(q.x - x, q.y - y) < 44) || !peutPoser(m, cx, cy)) return non();
      bougerMeuble(m, j.tient, cx, cy); this.bouges.push([j.tient, cy * W + cx]); j.tient = -1; j.repos = 2; this.dire('hante', x, y, j.id, 1); return;
    }
    if (j.repos > 0 || this.bouges.length > 280) return non(); let i = -1, dm = 66; m.objets.forEach((o, k) => { const d = Math.hypot(o.x - j.x, o.y - j.y); if (!o.haut && !o.pris && d < dm) { dm = d; i = k; } }); if (i < 0) return non();
    const o = m.objets[i]; this.dire('hante', o.x, o.y, j.id, 0); prendreMeuble(m, i); this.bouges.push([i, -1]); j.tient = i;
  }
  // Les robots attrapés hantent aussi, sans se presser.
  hanterSeul(j, dt) {
    j.repos = Math.max(0, (j.repos || 0) - dt); if (!j.vers || Math.hypot(j.vers[0] - j.x, j.vers[1] - j.y) < 20) { if (j.vers && j.repos <= 0) { this.porter(j); if (j.tient < 0) j.repos = 5 + this.r() * 6; } const l = this.monde.objets.filter(o => !o.haut && !o.pris), o = j.tient >= 0 ? null : l[Math.floor(this.r() * l.length)], q = o ? [o.x, o.y] : this.caseLoin([], 0); j.vers = q; }
    const a = Math.atan2(j.vers[1] - j.y, j.vers[0] - j.x); [j.x, j.y] = flotter(j.x, j.y, Math.cos(a) * VOL * .45 * dt, Math.sin(a) * VOL * .45 * dt); j.dir = a; j.mv = .45;
  }
  // La cloche de l'école : les 7 dernières secondes de chaque demi-minute, tout le monde a le droit de courir.
  get recre() { return this.phase === 'chasse' && this.a('couloir') && this.reste % 30 < 7; }
  auCouloir(j) { const c = this.monde.zone.centre; return j.x > c.x * T && j.x < (c.x + c.w) * T && j.y > c.y * T && j.y < (c.y + c.h) * T; }
  // Radar et grandes oreilles : un écho régulier sur les adversaires.
  ecouter(j, dt) {
    // Le chemin des quatre dernières secondes, pour la Demi-lune de Séléné. Et la lueur de Lulu, qui trahit celui qui la porte.
    j.chemin ??= []; if (this.temps >= (j.cheminT || 0) || j.cheminT > this.temps + 1) { j.cheminT = this.temps + .5; j.chemin.push([j.x, j.y]); if (j.chemin.length > 8) j.chemin.shift(); }
    if (j.marque > 0) { j.marque -= dt; if ((j.marqueT -= dt) <= 0) { j.marqueT = .6; this.dire('echo', j.x, j.y, j.marquePar); } }
    if (j.eff === 'trainee' && this.temps > (j.bave || 0)) { j.bave = this.temps + .45; this.poser('colle', j.x, j.y, 5, j.eq, j.id); }
    j.radar = Math.max(0, (j.radar || 0) - dt); const o = j.eff === 'oreilles'; if (!j.radar && !o) { j.echoT = 0; return; } if ((j.echoT = (j.echoT || 0) - dt) > 0) return; j.echoT = o ? .6 : 1;
    for (const q of this.joueurs) if (q.vivant && q.eq !== j.eq && (!o || j.radar || q.mv > .2)) this.dire('echo', q.x, q.y, j.eq);
  }
  // Crier son son : tout le monde l'entend, donc tout le monde sait où tu es.
// Le bouton des bruits. Un caché y gagne des points, mais le chasseur voit d'où ça vient. Le double près de lui, ou dans les dix dernières secondes.
  crier(j, e, dt) {
    let v = nombre(e?.c); if (j.bot) { if (this.phase !== 'chasse' || this.chasse(j) || !j.vivant || j.criR > this.temps || this.r() > dt * .07 * BAVARD[traitDe(j.id)]) return; v = Math.floor(this.r() * CRIS.length); }
    else { if (j.vuC === undefined || j.vuC === null) { j.vuC = v; return; } if (v <= j.vuC) return; j.vuC = v; }
    if (!CRIS.length || this.phase !== 'chasse' || !j.vivant || j.criR > this.temps) return; j.criR = this.temps + REPOS_CRI; j.st[3]++; let p = 0;
    if (!this.chasse(j)) { const c = this.joueurs.find(q => this.chasse(q)); p = this.reste <= 10 || (c && Math.hypot(c.x - j.x, c.y - j.y) < 340) ? POINTS.risque : POINTS.bruit; if (this.mode === 'fun') p = 0; this.marquer(j, p); this.dire('echo', j.x, j.y, this.eqChasse); }
    this.dire('cri', j.x, j.y, j.id, borne(v % 16, 0, CRIS.length - 1) + p * 16);
  }
  allure(j) { return (j.eff === 'galop' ? 1.8 : j.eff === 'charge' ? 1.33 : j.eff === 'roule' ? 1.6 : j.eff === 'feutre' ? 1.5 : j.eff === 'rikiki' ? 1.25 : 1) * (this.recre ? 1.25 : 1) * (j.vite > 0 ? 1.45 : 1) * (j.lent > 0 ? .45 : 1); }
  cible(j, portee, angle, tous = false) {
    let mieux = null, dm = portee;
    for (const q of [...this.joueurs, ...this.leurres]) {
      if (q === j || (q.leurre ? false : (!tous && q.eq === j.eq) || !q.vivant)) continue;
      const d = Math.hypot(q.x - j.x, q.y - j.y) * (q.eff === 'rikiki' ? 1.7 : 1);
      if (d < dm && (d < 30 || ecart(Math.atan2(q.y - j.y, q.x - j.x), j.dir) < angle) && voit(this.monde, j.x, j.y, q.x, q.y)) { mieux = q; dm = d; }
    }
    return mieux;
  }
  marquer(j, n) { if (this.mode === 'fun') return; j.score += n; j.gain += n; }
  attraper(j, c) {
    if (c.leurre) { this.leurres = this.leurres.filter(l => l !== c); j.fige = 1.2; j.eff = ''; j.effR = 0; this.dire('pouf', c.x, c.y); this.dire('rate', j.x, j.y, j.id); return; }
    if (c.bulle > 0) { c.bulle = 0; j.fige = 1.2; j.eff = ''; j.effR = 0; this.dire('plop', c.x, c.y, j.id, c.id); return; }
    if (c.eff === 'carapace') { c.eff = ''; c.effR = 0; j.fige = 2; j.eff = ''; j.effR = 0; this.dire('toc', c.x, c.y, j.id, c.id); return; }
    c.vivant = false; c.eff = ''; c.effR = 0; c.mv = 0; c.tient = -1; c.repos = 1; c.vers = null; this.marquer(j, this.treize ? POINTS.treize : POINTS.prise); this.dire('attrape', c.x, c.y, j.id, c.id);
    j.st[0]++; c.st[1]++;
    if (!this.sansFilm && !this.arret) { this.arret = RALENTI; this.arretPour = [j.id, c.id]; for (const q of this.joueurs) if (q.bot) q.smiley = this.r() < (q === c || q === j ? .7 : .35) ? 1 + this.r() * 2.6 : -1; } else if (this.f('conta')) this.contaminer(c.id);
  }
  frapper(j) {
    j.coup = .7; this.dire('coup', j.x, j.y, j.id, +j.dir.toFixed(2));
    const c = this.cible(j, 56, 1.25);
    if (c) return this.attraper(j, c);
    // Secouer un vrai meuble coûte du temps : on ne frappe pas au hasard.
    if (this.monde.objets.some(o => !o.haut && Math.hypot(o.x - j.x, o.y - j.y) < 46 && ecart(Math.atan2(o.y - j.y, o.x - j.x), j.dir) < .9)) { j.fige = .8; this.dire('rate', j.x, j.y, j.id); }
  }
  pouvoir(j, chasse) {
    if (j.eff === 'deguise' || j.eff === 'carapace') { j.eff = ''; j.effR = 0; this.dire('pouf', j.x, j.y); return; }
    if (j.cd > 0 || (this.phase === 'cache' && chasse)) return;
    let [cle, , , duree] = PERSOS[j.perso][chasse ? 'chasse' : 'proie']; if (cle === 'rikiki' && this.f('mini')) cle = 'feutre'; // Déjà minuscule : il devient rapide et silencieux.
    j.cd = this.a('turbo') ? 4 : recharge(j.perso, chasse) / (this.f('turbo') ? 3 : 1);
    if (duree) { j.eff = cle; j.effR = duree; }
    if (cle === 'deguise') {
      let dm = 1e9;
      for (const o of this.monde.objets) { const d = Math.hypot(o.x - j.x, o.y - j.y); if (!o.haut && d < dm) { dm = d; j.dg = OBJETS.indexOf(o.t); } }
    }
    if (cle === 'envol') {
      this.dire('pouf', j.x, j.y);
      for (let d = 215; d > 30; d -= 8) { const x = j.x + Math.cos(j.dir) * d, y = j.y + Math.sin(j.dir) * d; if (libre(this.monde, x, y)) { j.x = x; j.y = y; break; } }
    }
    const face = this.joueurs.filter(q => q.eq !== j.eq && q.vivant), portee = 1 + .03 * (RARETE[j.perso] || 0), pres = d => face.filter(q => Math.hypot(q.x - j.x, q.y - j.y) < d * portee); // Un peu plus loin aussi, selon la rareté.
    if (cle === 'tapette') { const x = j.x + Math.cos(j.dir) * 24, y = j.y + Math.sin(j.dir) * 24, ok = libre(this.monde, x, y); this.poser('tapette', ok ? x : j.x, ok ? y : j.y, 60, j.eq, j.id); }
    if (cle === 'encrier') { this.poser('fumee', j.x, j.y, 5); for (const q of pres(210)) { q.aveugle = this.temps + 2; q.fige = Math.max(q.fige, .5); this.dire('aveugle', q.x, q.y, q.id); } }
    if (cle === 'aspire') for (const q of pres(270)) if (voit(this.monde, j.x, j.y, q.x, q.y)) { for (let k = 0; k < 16 && Math.hypot(q.x - j.x, q.y - j.y) > 60; k++) { const a = Math.atan2(j.y - q.y, j.x - q.x); [q.x, q.y] = marcher(this.monde, q.x, q.y, Math.cos(a) * 7, Math.sin(a) * 7); } q.fige = Math.max(q.fige, .35); }
    if (cle === 'ultrasons') for (const q of pres(400)) { this.dire('echo', q.x, q.y, j.eq); q.lent = Math.max(q.lent, 1); }
    if (cle === 'eblouit') for (const q of pres(280)) if (voit(this.monde, j.x, j.y, q.x, q.y)) { q.aveugle = this.temps + 2; q.fige = Math.max(q.fige, .5); this.dire('aveugle', q.x, q.y, q.id); }
    if (cle === 'lueur') { const q = pres(340).filter(q => voit(this.monde, j.x, j.y, q.x, q.y)).sort((a, b) => Math.hypot(a.x - j.x, a.y - j.y) - Math.hypot(b.x - j.x, b.y - j.y))[0]; if (q) Object.assign(q, { marque: 5, marqueT: 0, marquePar: j.eq }); else j.cd = 3; }
    if (cle === 'retour' && j.chemin?.length) { this.dire('pouf', j.x, j.y); [j.x, j.y] = j.chemin[0]; j.vx = j.vy = 0; j.chemin = []; j.eff = 'invisible'; j.effR = 2.6; this.dire('pouf', j.x, j.y); }
    if (cle === 'chant') for (const q of pres(330)) if (q.mv > .62) { q.fige = Math.max(q.fige, .9); this.dire('echo', q.x, q.y, j.eq); }
    if (cle === 'semis') j.vite = Math.max(j.vite, 2);
    if (cle === 'semis') for (const [d, c] of [[26, .5], [46, -.35]]) { const x = j.x - Math.cos(j.dir + c) * d, y = j.y - Math.sin(j.dir + c) * d, ok = libre(this.monde, x, y); this.poser('banane', ok ? x : j.x, ok ? y : j.y, 12, j.eq, j.id); }
    if (cle === 'bouclier') j.bulle = Math.max(j.bulle, 4);
    if (cle === 'savon') for (const q of pres(240)) if (voit(this.monde, j.x, j.y, q.x, q.y) && q.eff !== 'carapace') { q.eff = 'glisse'; q.effR = .5; this.dire('zip', q.x, q.y, q.id); }
    if (cle === 'flemme') for (const q of pres(400)) q.lent = 3;
    if (cle === 'bailler') for (const q of pres(230)) if (voit(this.monde, j.x, j.y, q.x, q.y)) q.fige = Math.max(q.fige, 1);
    if (cle === 'crache') { const q = pres(380).filter(q => voit(this.monde, j.x, j.y, q.x, q.y)).sort((a, b) => Math.hypot(a.x - j.x, a.y - j.y) - Math.hypot(b.x - j.x, b.y - j.y))[0]; if (q) this.poser('colle', q.x, q.y, 10, j.eq, j.id); else j.cd = 3; }
    if (cle === 'grogne') for (const q of pres(205)) { const a = Math.atan2(q.y - j.y, q.x - j.x); for (let k = 0; k < 13; k++) [q.x, q.y] = marcher(this.monde, q.x, q.y, Math.cos(a) * 7, Math.sin(a) * 7); q.fige = Math.max(q.fige, 1.4); this.dire('paf', q.x, q.y, j.id); }
    if (cle === 'froid') for (const q of pres(300)) q.lent = 3;
    if (cle === 'terrier') { this.dire('pouf', j.x, j.y); [j.x, j.y] = this.caseLoin(face, 320); this.dire('pouf', j.x, j.y); }
    if (cle === 'seisme') for (const q of pres(430)) if (['deguise', 'invisible', 'rikiki'].includes(q.eff)) { q.eff = ''; q.effR = 0; q.fige = .4; this.dire('pouf', q.x, q.y); this.dire('echo', q.x, q.y, j.eq); }
    if (cle === 'lasso') {
      const q = this.cible(j, 280, .4);
      if (!q) { j.cd = 3; this.dire('corde', j.x, j.y, +j.dir.toFixed(2), 200); } else {
        this.dire('corde', j.x, j.y, +Math.atan2(q.y - j.y, q.x - j.x).toFixed(2), Math.round(Math.hypot(q.x - j.x, q.y - j.y)));
        // On ramène la proie pas à pas : elle ne traverse jamais un mur.
        for (let k = 0; k < 40 && Math.hypot(q.x - j.x, q.y - j.y) > 48; k++) { const a = Math.atan2(j.y - q.y, j.x - q.x); [q.x, q.y] = marcher(this.monde, q.x, q.y, Math.cos(a) * 7, Math.sin(a) * 7); }
        if (!q.leurre) { q.fige = .45; if (q.eff !== 'carapace') { q.eff = ''; q.effR = 0; } }
      }
    }
    if (cle === 'leurre') { j.eff = 'invisible'; this.leurres.push({ leurre: true, id: j.id, perso: j.perso, x: j.x, y: j.y, dir: j.dir, r: 5, pas: 0 }); }
    if (cle === 'sonar') for (const q of this.joueurs) if (q.eq !== j.eq && q.vivant && Math.hypot(q.x - j.x, q.y - j.y) < 460) this.dire('echo', q.x, q.y, j.eq);
    this.dire('pouvoir', j.x, j.y, cle, j.id);
  }

  photo() {
    const a = v => Math.round(v * 10) / 10, c = v => Math.round(v * 100) / 100;
    return {
      ph: this.phase, re: c(this.reste), at: this.phase === 'cache' ? c(this.attend) : 0, ec: this.eqChasse, gr: this.monde.graine, ma: this.manche, ga: this.gagnant, dv: this.phase === 'fin' || this.phase === 'match' ? this.devant || '' : '', se: this.seul ? 1 : 0, pd: this.phase === 'match' && this.podium ? this.podium.flatMap(id => { const j = this.joueurs.find(q => q.id === id); return j ? [[id, ...j.st]] : []; }) : 0,
      jo: this.joueurs.map(j => [j.id, j.nom, j.perso, a(j.x), a(j.y), c(j.dir), c(j.mv), j.eq, j.vivant ? 1 : 0, j.score, j.eff, c(j.effR), c(j.cd), c(j.fige), j.dg, j.bot ? 1 : 0, j.gad, c(this.allure(j)), j.gain, j.stop, j.tenue, j.bulle > 0 ? 1 : 0, j.ban, j.cin, j.emo & 15, j.sur, j.vivant ? -1 : j.tient ?? -1, j.sauve ? 1 : 0, c(j.garde || 0)]),
      ar: this.arret > 0 ? [c(this.arret), ...this.arretPour] : 0, tz: this.treize ? 1 : 0, ap: this.apres ? 1 : 0, nc: this.chutes, al: this.phase === 'chasse' && !this.monde.zone.bout && !this.minuitFait && !this.treize && this.reste <= TROU + ALERTE && this.reste > 8 && this.heure() ? 1 : 0, mi: this.phase === 'minuit' ? this.prochain.graine : 0,
      mo: this.mode, fu: this.mode === 'fun' ? this.funs : [], dm: this.bouges,
      to: this.total, su: this.suivante ?? -1, rg: this.regle || '', sp: this.surprise, co: this.courant, vo: this.votes,
      gd: this.gardien && [a(this.gardien.x), a(this.gardien.y), c(this.gardien.dir), this.gardien.repos > 0 ? 0 : this.gardien.colere > 0 ? 2 : 1],
      mq: this.mannequins.map(q => [Math.round(q.x), Math.round(q.y), c(q.dir), q.bouge]),
      ch: this.choses.filter(c => c.t !== 'attente').map(q => [q.id, q.t, Math.round(q.x), Math.round(q.y), a(q.r), q.eq]),
      le: this.leurres.map(l => [l.id, l.perso, a(l.x), a(l.y), c(l.dir)]), ev: this.ev.map(e => e.slice(0, 6)),
    };
  }
}

// Relit une photo reçue. Elle vient d'un autre appareil : on ne lui fait pas confiance.
export function lire(p) {
  if (!p || !Array.isArray(p.jo)) return null;
  const n = nombre, s = (v, l) => String(v ?? '').slice(0, l); cadrer(zoneDe(n(p.gr)));
  return {
    phase: s(p.ph, 10), reste: n(p.re), attend: n(p.at), eqChasse: n(p.ec), graine: n(p.gr), manche: n(p.ma), gagnant: n(p.ga), devant: s(p.dv, 40), seul: !!p.se, podium: Array.isArray(p.pd) ? p.pd.slice(0, MAX_JOUEURS).map(q => ({ id: s(q[0], 40), prises: n(q[1]) | 0, pris: n(q[2]) | 0, tenus: n(q[3]) | 0, bruits: n(q[4]) | 0 })) : [], arret: Array.isArray(p.ar) && n(p.ar[0]) > 0 ? { r: n(p.ar[0]), qui: p.ar.slice(1, 3).map(v => s(v, 40)) } : null, treize: !!p.tz, apres: !!p.ap, chutes: n(p.nc) | 0, alerte: !!p.al, prochaine: n(p.mi),
    joueurs: p.jo.slice(0, MAX_JOUEURS).map(j => ({ id: s(j[0], 40), nom: s(j[1], 16), perso: borne(n(j[2]) | 0, 0, PERSOS.length - 1), x: borne(n(j[3]), T, (W - 1) * T), y: borne(n(j[4]), T, (H - 1) * T), dir: n(j[5]), mv: n(j[6]), eq: n(j[7]), vivant: !!j[8], score: n(j[9]), eff: s(j[10], 12), effR: n(j[11]), cd: n(j[12]), fige: n(j[13]), dg: borne(n(j[14]) | 0, 0, OBJETS.length - 1), bot: !!j[15], gad: (Array.isArray(j[16]) ? j[16] : []).filter(k => typeof k === 'string' && Object.hasOwn(GADGETS, k)).slice(0, POCHES), allure: borne(n(j[17]) || 1, .2, 2), gain: n(j[18]), stop: !!j[19], tenue: borne(n(j[20]) | 0, 0, TENUES.length - 1), bulle: !!j[21], ban: n(j[22]) & 127, cin: n(j[23]) & 63, emo: n(j[24]) & 15, sur: n(j[25]) & 255, tient: j[26] === undefined ? -1 : n(j[26]) | 0, sauve: !!j[27], garde: n(j[28]) })),
    mode: Object.hasOwn(MODES, p.mo) ? p.mo : 'cache', funs: (Array.isArray(p.fu) ? p.fu : []).filter(k => typeof k === 'string' && Object.hasOwn(FUNS, k)),
    bouges: (Array.isArray(p.dm) ? p.dm : []).slice(0, 300).map(q => [n(q[0]) | 0, n(q[1]) | 0]),
    total: n(p.to), suivante: ZONES[p.su] ? p.su : -1, regle: s(p.rg, 12), surprise: Object.hasOwn(SURPRISES, p.sp) ? p.sp : '', courant: n(p.co), votes: Array.isArray(p.vo) ? [n(p.vo[0]), n(p.vo[1])] : [0, 1],
    gardien: Array.isArray(p.gd) ? { x: borne(n(p.gd[0]), T, (W - 1) * T), y: borne(n(p.gd[1]), T, (H - 1) * T), dir: n(p.gd[2]), etat: n(p.gd[3]) } : null,
    mannequins: (Array.isArray(p.mq) ? p.mq : []).slice(0, 6).map(q => ({ x: borne(n(q[0]), T, (W - 1) * T), y: borne(n(q[1]), T, (H - 1) * T), dir: n(q[2]), bouge: !!q[3] })),
    choses: (p.ch || []).slice(0, 40).map(q => ({ id: n(q[0]), t: s(q[1], 10), x: borne(n(q[2]), T, (W - 1) * T), y: borne(n(q[3]), T, (H - 1) * T), r: n(q[4]), eq: n(q[5]) })),
    leurres: (p.le || []).slice(0, 8).map(l => ({ id: s(l[0], 40), perso: borne(n(l[1]) | 0, 0, PERSOS.length - 1), x: borne(n(l[2]), T, (W - 1) * T), y: borne(n(l[3]), T, (H - 1) * T), dir: n(l[4]) })),
    ev: (p.ev || []).slice(0, 80),
  };
}
