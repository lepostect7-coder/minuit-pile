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
    cache: ['Cette fois l’horloge a intérêt à marcher.', 'La dernière seconde ? Quelle dernière seconde ?'],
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
