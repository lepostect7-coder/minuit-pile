// Le guide du jeu : tout ce qu'il y a dans 12 heures pile, chapitre par chapitre. Les listes viennent des vraies règles : si une règle change, le guide suit.
import { ZONES } from './monde.js';
import { GADGETS, SURPRISES, FUNS, MODES, POINTS, MANCHES } from './regles.js';
import { RARETES, PRIX_TICKET } from './boutique.js';
import { XP, XP_PARTIE, NIVEAUX_MAX, VERSIONS, gongsDe } from './passe.js';
import { FAMILLES, DEFIS_PAR_JOUR, BONUS_DEFIS } from './defis.js';
import { RECOMPENSES, SERIE_BOUCLIER, BOUCLIERS_MAX } from './quotidien.js';
import { ROUE } from './roue.js';

// Un bloc : une phrase, { t: sous-titre }, { n: étapes numérotées }, { l: [[nom, texte]] }, { astuce: phrase }, ou { pouvoirs: true } (dessiné par main.js avec le skin du joueur).
const maps = f => ZONES.filter(f).map(z => [z.nom, z.consigne]);
export const GUIDE = [
  { titre: 'Le but du jeu', blocs: [
    'Un joueur chasse avec une lampe. Les autres se cachent. Si tu tiens jusqu’au bout sans te faire attraper, tu marques des points.',
    `Une partie, c’est toujours 6 joueurs et ${MANCHES} manches : chacun chasse une fois. S’il manque du monde, des robots complètent.`,
    'Il n’y a pas d’équipe. Chacun joue pour soi, même entre cachés. À la fin, celui qui a le plus de points gagne la nuit.'] },
  { titre: 'Une manche, pas à pas', blocs: [
    { n: ['Le chasseur ferme les yeux 12 secondes. Cours te cacher !', 'Il ouvre les yeux. Il a 1 minute pour trouver tout le monde.', 'Attrapé ? Tu deviens un fantôme jusqu’à la fin de la manche.', 'Quand la minute est finie, ceux qui restent ont gagné leurs points.', 'On change de map et de chasseur.'] },
    { t: 'Le treizième coup' }, 'À la fin de la minute, l’horloge sonne douze coups. Parfois, treize. Alors tout s’inverse : les cachés prennent la lampe, et le chasseur a 13 secondes pour leur échapper.'] },
  { titre: 'Les commandes', blocs: [
    { l: [['Marcher', 'Ton pouce gauche, sur le rond en bas à gauche.'], ['Marcher sans bruit', 'Pousse le rond tout doucement. Personne n’entend tes pas.'], ['Regarder', 'Glisse ton doigt à droite de l’écran.'], ['Demi-tour', 'Tape deux fois à droite.'], ['Attraper', 'Le gros bouton rouge, seulement si tu chasses.'], ['Pouvoir', 'Le bouton jaune. Il se remplit, puis il est prêt.'], ['Gadget', 'Il apparaît quand tu ramasses un paquet rouge.'], ['Faire un bruit', 'Le bouton haut-parleur.'], ['Smileys', 'La bulle à droite, pour dire quelque chose sans parler.'], ['Zoom', 'Les boutons + et –.']] },
    'La vitesse de la caméra se règle dans le menu de la partie. Avec un clavier : les flèches, la souris, Espace pour attraper, E pour le pouvoir, F pour le demi-tour, R et T pour les gadgets, C pour crier.'] },
  { titre: 'Bien se cacher', blocs: [
    { l: [['Derrière un meuble', 'Le chasseur ne voit pas à travers. Tourne autour quand il tourne.'], ['Marche doucement', 'Tes pas s’entendent quand tu cours.'], ['Change de place', 'Une bonne cachette ne marche pas deux fois.'], ['Écoute le cœur', 'Plus il bat vite, plus le chasseur est près de toi.'], ['Une voix sursaute', 'Le chasseur passe à deux pas de toi. Lui, il n’entend rien.']] },
    { astuce: 'Fais un bruit pour gagner des points, puis pars tout de suite. Le chasseur va arriver.' }] },
  { titre: 'Bien chasser', blocs: [
    'Ta lampe éclaire là où tu regardes. Approche-toi tout près, tourne-toi vers le joueur, et touche « Attraper ».',
    { l: [['Ne tape pas au hasard', 'Si tu frappes un meuble, tu restes bloqué un instant.'], ['Méfie-toi des meubles', 'Certains skins savent se déguiser en meuble.'], ['Suis les bruits', 'Quand un joueur crie, tu vois d’où ça vient.']] }] },
  { titre: 'Le trou noir', fort: true, blocs: [
    { t: 'Quand il arrive' }, 'De midi à midi 15, et de minuit à minuit 15. Il vient à chaque manche, 30 secondes avant la fin.',
    { t: 'Ce qui se passe' }, { n: ['Un compte à rebours va de 6 à 1. La lumière baisse.', 'Tout devient noir. Deux yeux immenses s’ouvrent.', 'La créature compte jusqu’à douze. Le trou noir avale la map.', 'Elle cherche les joueurs un par un, puis tout explose.', 'Tu tombes dans une map secrète.'] },
    { t: 'Dans la map secrète' }, { n: ['Tu as 12 secondes pour te cacher à nouveau.', 'C’est le même chasseur, et il a 30 secondes.', 'Ceux qui étaient déjà attrapés restent fantômes.'] },
    { t: 'La créature te regarde' }, 'Toutes les 10 secondes, elle ouvre les yeux. Pendant 1 seconde, le chasseur voit où est tout le monde, même ceux qui ne bougent pas. Change vite de place !',
    { t: 'Les deux maps secrètes' }, { l: ZONES.filter(z => z.secrete && !z.bout).map(z => [z.nom + (z.secrete === 'a' ? ', du lundi au jeudi' : ', du vendredi au dimanche'), z.consigne]) },
    { astuce: 'Il n’y a pas de trou noir dans le mode L’horloge te sauve.' }] },
  { titre: 'Les fantômes', blocs: [
    'Attrapé, tu ne regardes pas juste les autres. Tu voles, tu traverses les murs, et seuls les autres fantômes te voient.',
    { n: ['Approche-toi d’un petit meuble et touche « Prendre ». Il disparaît pour tout le monde.', 'Vole où tu veux avec.', 'Touche « Poser » : il réapparaît là.'] },
    'On ne peut pas le poser sur un joueur, ni dans un passage. Tu peux aider un copain à se cacher, ou enlever sa cachette.'] },
  { titre: 'Les trois modes', blocs: [
    'Tu choisis le mode à gauche de « Jouer ». Avec des amis, c’est le chef du salon qui choisit.',
    { t: MODES.cache.nom }, 'Le mode normal : tiens une minute.',
    { t: MODES.horloge.nom }, 'L’horloge est tout au bout d’une très grande map. Tu as 1 minute 30 pour entrer par une de ses deux portes. Le chasseur la garde, mais il est repoussé s’il reste plus de 3 secondes dans le cercle rouge. À la fin, elle s’envole avec ceux qui sont dedans.', { l: maps(z => z.bout) },
    { t: MODES.fun.nom }, 'Tu allumes une ou plusieurs règles bizarres. On ne gagne rien : c’est juste pour rire.', { l: Object.values(FUNS) }] },
  { titre: 'Les maps', blocs: ['À chaque map, sa règle. Elle s’affiche au début de la manche.', { l: maps(z => !z.secrete) }] },
  { titre: 'Les surprises', blocs: ['Parfois, une règle en plus tombe sur la map sans prévenir.', { l: Object.values(SURPRISES).map(t => [t, '']) }] },
  { titre: 'Les pouvoirs', blocs: [
    'Chaque skin a deux pouvoirs : un quand il se cache, un quand il chasse. Plus un pouvoir est fort, plus il met de temps à revenir.', { pouvoirs: true },
    'Pour voir ceux des autres skins, touche-les dans ton casier. Un skin plus rare recharge un tout petit peu plus vite, mais bien jouer compte beaucoup plus.'] },
  { titre: 'Les gadgets', blocs: ['Passe sur un paquet rouge pour prendre un gadget au hasard. Tu peux en garder deux, même d’une manche à l’autre.', { l: Object.values(GADGETS).map(g => [g[0], g[2]]) }] },
  { titre: 'Les robots', blocs: ['Quand il manque des joueurs, des robots prennent leur place. Chacun a son caractère : apprends à les reconnaître.', { l: [['Le peureux', 'Il s’enfuit dès qu’il t’entend approcher.'], ['Le farceur', 'Il crie plus que les autres, puis il file ailleurs.'], ['Le têtu', 'Il garde sa cachette jusqu’au dernier moment. S’il chasse, il ne te lâche pas.'], ['Le flemmard', 'Il va un peu moins vite et bouge peu.'], ['Le curieux', 'Il change souvent de place. S’il chasse, il écoute tout.'], ['Le casse-cou', 'Il sort chercher les paquets rouges, même en plein danger.']] }, { astuce: 'Tu choisis leur niveau avant de jouer. Le caractère, lui, ne se choisit pas.' }] },
  { titre: 'Les points', blocs: [
    { l: [['Attraper un joueur', `${POINTS.prise} points`], ['Tenir jusqu’au bout', `${POINTS.tenu} points`], ['Entrer dans l’horloge', `${POINTS.tenu} points`], ['Gagner au treizième coup', `${POINTS.treize} points`], ['Faire un bruit', `${POINTS.bruit} points`], ['Un bruit près du chasseur, ou à la fin', `${POINTS.risque} points`]] },
    'Les points restent secrets jusqu’à la remise des trophées. Le gagnant danse devant tout le monde. S’il y a égalité, un seul est tiré au sort.', 'Après la partie, touche « Mon film » : le jeu monte une vidéo de tes meilleurs moments.'] },
  { titre: 'Pièces, Gongs, tickets', blocs: [
    { l: [['Les pièces', 'Tu en gagnes 40 par partie finie, plus celles des défis et des cadeaux du jour. Elles servent à la boutique.'], ['Les Gongs', `Une monnaie rare. Le Pass gratuit en donne ${gongsDe('gratuit', 25)} tous les 25 niveaux. Ils ne se vendent pas encore.`], ['Les tickets', `Un gratuit par jour. Ils servent aux roues. On peut aussi en acheter pour ${PRIX_TICKET} pièces.`]] },
    { astuce: 'Il faut aller jusqu’au classement final pour gagner tes pièces.' }] },
  { titre: 'La boutique', blocs: [
    'Les skins, les tenues, les surnoms et les packs changent tous les jours à minuit.',
    { l: [['Un skin', 'Un personnage, avec ses deux pouvoirs.'], ['Une tenue', 'Un costume. Elle ne change jamais ta force.'], ['Une bannière', 'Elle porte ton nom au début des parties.'], ['Une cinématique', 'La façon dont ta bannière arrive à l’écran.'], ['Un surnom', 'Tout le monde le lit sous ton nom.'], ['Une emote', 'Ta danse quand tu gagnes.'], ['Un pack', 'Plusieurs objets ensemble, à moitié prix.']] },
    { t: 'Les raretés' }, 'De la plus courante à la plus rare :', { l: RARETES.map(r => [r.nom, `Un skin : ${r.p} pièces ou ${r.g} Gongs`]) },
    { t: 'Les roues' }, `La roue de minuit coûte ${ROUE.prix} ticket. Les deux grandes roues donnent plusieurs cadeaux d’un coup. Les chances sont toujours affichées avant de tourner.`] },
  { titre: 'Le Pass des Nuits', blocs: [
    `Tu gagnes de l’XP en jouant. Chaque niveau donne un cadeau, jusqu’au niveau ${NIVEAUX_MAX}. Une saison dure deux mois.`,
    { l: [['Finir une partie', `${XP.partie} XP`], ['Jouer une manche', `${XP.manche} XP`], ['Tenir jusqu’au bout', `${XP.survie} XP`], ['Attraper quelqu’un', `${XP.prise} XP`]] },
    `Au plus ${XP_PARTIE} XP par partie. Le Pass normal coûte ${VERSIONS.normal.prix} Gongs, le premium ${VERSIONS.premium.prix}. Le premium donne 1,5 fois plus d’XP, sans limite.`, 'La rangée du bas est gratuite pour tout le monde.'] },
  { titre: 'Chaque jour', blocs: [
    { l: [['Les défis', `${DEFIS_PAR_JOUR} nouveaux par jour, tirés d’une réserve de plus de mille. Si tu les réussis tous, tu gagnes ${BONUS_DEFIS.p} pièces en plus.`], ['Les cadeaux du jour', `${RECOMPENSES.length} cadeaux, un par partie finie.`], ['Les flammes', `Allume le feu chaque jour : tu gagnes une flamme. Toutes les ${SERIE_BOUCLIER} flammes, tu gagnes un bouclier, ${BOUCLIERS_MAX} au plus. Il protège ton feu si tu rates un jour. Sans bouclier, tu repars de zéro.`], ['Le ticket', 'Un ticket gratuit pour la roue.']] }, { t: 'Les maps des défis' }, { l: [['En plein air', FAMILLES.dehors.join(', ')], ['Étranges', FAMILLES.etrange.join(', ')], ['À l’intérieur', FAMILLES.dedans.join(', ')]] }] },
  { titre: 'Les fragments', blocs: [
    'L’horloge est cassée en six cristaux violets. Un nouveau arrive chaque semaine.',
    { n: ['Joue en Cache-cache ou en Horloge.', 'Un cristal est caché dans une des six manches.', 'Passe dessus : il est à toi.'] },
    'Tu en as raté un ? Il reste à trouver les semaines suivantes. Avec les six, tu gagnes la tenue Éclats du temps, qui ne s’achète pas.'] },
  { titre: 'Jouer avec tes amis', blocs: [
    { n: ['Touche « Jouer », puis « Mes amis ».', 'Donne le code du salon à tes copains.', 'Ils touchent « J’ai un code » et l’écrivent.'] },
    'Dans « Mes amis », tu ajoutes quelqu’un avec son code d’ami. Il doit accepter. Tu peux ensuite lui offrir des cadeaux.', 'Il n’y a pas de messages écrits dans le jeu, seulement des smileys.', { astuce: 'Ne donne jamais ton vrai nom ou ton adresse comme nom de joueur.' }] },
  { titre: 'L’histoire', blocs: ['Un soir, Gaston a sonné un treizième coup de minuit. Ça a réveillé quelque chose, là-haut. Ça a faim, ça compte jusqu’à douze, et ça ne voit pas ceux qui se cachent. Alors on s’entraîne.', 'Tu peux revoir le film de l’histoire dans le menu aux trois traits.'] }];
