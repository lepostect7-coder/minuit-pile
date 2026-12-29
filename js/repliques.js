// Le caractère des personnages : ce qu'ils disent au début, quand on les attrape, et quand ils gagnent.
// Les huit premiers pour commencer. Pour en ajouter un : son numéro, puis quatre listes de phrases courtes.
export const REPLIQUES = {
  0: { // Filou, le tricheur.
    cache: ['J’ai déjà repéré trois cachettes. Avant le début. Par hasard.', 'On avait dit pas les yeux ouverts. Moi j’ai rien dit.'],
    chasse: ['J’ai pas regardé. Enfin, un peu.', 'Je compte dans ma tête. De deux en deux.'],
    pris: ['Ça compte pas, j’étais en train de refaire mon lacet.', 'On recommence ? J’avais un pied dehors.', 'Pouce ! J’avais dit pouce !'],
    gagne: ['Gagné. Et ne vérifiez pas mes poches.', 'Honnêtement ? Non, pas honnêtement.'] },
  1: { // Réglisse, la hautaine.
    cache: ['Je me cache. Vous pouvez aussi, si ça vous amuse.', 'Ne marchez pas sur mon ombre.'],
    chasse: ['Restez où vous êtes. Ce sera plus élégant.', 'Je vous laisse douze secondes. C’est généreux.'],
    pris: ['Je me suis laissé faire. Je m’ennuyais.', 'Tu as froissé mon écharpe.', 'Une chatte noire dans le noir, et tu as eu de la chance.'],
    gagne: ['Évidemment.', 'Vous pouvez applaudir. Doucement.'] },
  2: { // Hulotte, la madame je-sais-tout.
    cache: ['Statistiquement, vous êtes tous très mal cachés.', 'Il existe 41 cachettes ici. J’ai la meilleure.'],
    chasse: ['Je sais déjà où vous irez. Allez-y quand même.', 'Mes yeux font la moitié de ma tête. Bonne chance.'],
    pris: ['Impossible. J’avais fait un schéma.', 'Je note : ne plus jamais respirer.', 'C’est une erreur de calcul. La tienne.'],
    gagne: ['C’était dans le livre, page 12.', 'Je l’avais dit. Personne n’écoute.'] },
  3: { // Gaston, le mauvais perdant.
    cache: ['Cette fois l’horloge a intérêt à marcher.', 'Treize coups ? Moi, j’en ai compté douze.'],
    chasse: ['Si je perds, c’est la lampe.', 'Je vous préviens, je vais bouder.'],
    pris: ['L’horloge avance, c’est sûr.', 'Tu m’as à peine touché. J’appelle ma mère.', 'C’est la faute du sol.'],
    gagne: ['Enfin un résultat normal.', 'Voilà. On arrête là, sur ma victoire.'] },
  4: { // Ficelle, la trouillarde qui parle trop.
    cache: ['J’ai pas peur. J’ai pas peur. J’ai pas peur.', 'Je peux me cacher avec quelqu’un ? Non ? D’accord.'],
    chasse: ['Répondez si vous êtes là ! Non ? Bon.', 'C’est moi qui fais peur ? Moi ?'],
    pris: ['Aaah ! Oh, c’est toi. Aaah !', 'Mon cœur a déjà quitté la pièce.', 'Je l’ai dit que je claquais des dents.'],
    gagne: ['J’ai gagné ? J’avais les yeux fermés.', 'Je tremble encore, mais de joie.'] },
  5: { // Igor, le poli.
    cache: ['Après vous. Non, vraiment, après vous.', 'Pardon, je peux me mettre derrière ce meuble ?'],
    chasse: ['Je m’excuse d’avance.', 'Mesdames, messieurs, je vais devoir vous trouver.'],
    pris: ['Félicitations. Je suis glacé.', 'Très belle prise. Vous avez les mains chaudes.', 'J’aurais dû glisser à gauche.'],
    gagne: ['Je suis confus. Vous le méritiez aussi. Un peu moins.', 'Merci à la banquise, ma famille, mon nœud papillon.'] },
  6: { // Rosalie, la star.
    cache: ['Regardez-moi bien, c’est la dernière fois.', 'Mon public va me chercher toute la nuit.'],
    chasse: ['Silence, j’entre en scène.', 'Cachez-vous mieux, je dois rester belle.'],
    pris: ['Coupez ! On la refait.', 'Tu m’as reconnue à mon parfum, avoue.', 'Mon agent va t’écrire.'],
    gagne: ['Pas de photos. Bon, une.', 'Je dédie cette nuit à moi-même.'] },
  7: { // Huguette, 142 ans, et compétitive.
    cache: ['De mon temps, on se cachait trois semaines.', 'Aidez pas la vieille dame, elle va vous battre.'],
    chasse: ['Courez, les petits. Moi j’ai toute la vie.', 'J’ai trouvé des gens cachés depuis 1911.'],
    pris: ['Tu bouscules une dame de 142 ans. Bravo.', 'J’étais pas cachée, je faisais la sieste.', 'Attends que je retrouve ma canne.'],
    gagne: ['142 ans, zéro défaite. Enfin, je crois.', 'Au lit, les jeunes.'] },
};
// Tous les appareils choisissent la même phrase : elle dépend de la manche, pas du hasard.
export function replique(perso, quand, n) { const l = REPLIQUES[perso]?.[quand]; return l ? l[Math.abs(n | 0) % l.length] : ''; }
// Les robots parlent aussi selon leur caractère.
const TRAITS_DITS = {
  peureux: { cache: ['On est obligés de jouer dans le noir ?', 'J’ai entendu un bruit. C’était moi.'], chasse: ['Je cherche, mais je veux pas trouver.', 'Sortez doucement, s’il vous plaît.'], pris: ['Je le savais que ça finirait comme ça !', 'Mon cœur ! Il est où, mon cœur ?'], gagne: ['On peut rallumer, maintenant ?', 'J’ai gagné sans ouvrir les yeux.'] },
  farceur: { cache: ['Celui qui crie en premier a perdu. Bon, je crie.', 'J’ai mis un truc dans la lampe du chasseur.'], chasse: ['Coucou, c’est la pizza !', 'Je compte jusqu’à douze. Onze. Douze.'], pris: ['T’as attrapé ma doublure.', 'Attends, ton lacet. Ah non, raté.'], gagne: ['Le trophée est en chocolat ? Il l’était.', 'Applaudissez, sinon je recommence.'] },
  tetu: { cache: ['Je bouge pas. Même si ça brûle.', 'Cette cachette est parfaite. Fin de la discussion.'], chasse: ['Je fouille tout. Deux fois.', 'J’ai dit que je trouverais. Je trouverai.'], pris: ['Non. Je refuse.', 'Ma cachette était bonne. C’est toi le problème.'], gagne: ['J’avais raison. Comme d’habitude.', 'Je l’ai dit, je bouge pas.'] },
  flemmard: { cache: ['Je me cache où je suis. Voilà.', 'Réveillez-moi à la fin.'], chasse: ['Vous pourriez venir, plutôt ?', 'Une minute debout, c’est long.'], pris: ['Enfin assis.', 'Tu m’as réveillé.'], gagne: ['J’ai gagné en dormant. Littéralement.', 'Quelqu’un peut porter le trophée ?'] },
  curieux: { cache: ['Il y a quoi derrière cette porte ?', 'Je reviens, je vais juste regarder.'], chasse: ['C’était quoi, ce bruit ?', 'J’ouvre tout. Tout.'], pris: ['Je voulais juste voir ta lampe de près.', 'Ça valait le coup d’œil.'], gagne: ['Et là, il se passe quoi ?', 'Je peux démonter le trophée ?'] },
  cassecou: { cache: ['Je vais passer juste derrière lui. Regardez.', 'Se cacher, c’est pour les autres.'], chasse: ['Je fonce, on verra après.', 'Je freine jamais. Prévenus.'], pris: ['Ça passait. À un poil près.', 'On la refait plus vite ?'], gagne: ['Même pas une égratignure. Si, une.', 'Trop facile. Demain, les yeux bandés.'] } };
export const repliqueRobot = (trait, quand, n) => { const l = TRAITS_DITS[trait]?.[quand]; return l ? l[Math.abs(n | 0) % l.length] : ''; };
