// La brocante : murs, meubles, collisions et lignes de vue.
export const T = 40, H = 24, HAUT = H * T;
// La largeur dépend de la zone (large). cadrer la règle avant de toucher à une carte ; tous les fichiers la voient changer.
export let W = 36, LARG = W * T;
export function cadrer(zone) { W = zone?.large || 36; LARG = W * T; }
// L'horloge du bout de la map et ses deux portes, dans le mode « L'horloge te sauve ».
export const BOUT = [49 * T, 12 * T], PORTES = [[47.4 * T, 12 * T], [50.6 * T, 12 * T]];
export const zoneDe = graine => ZONES[Math.abs(graine | 0) % ZONES.length];
export const OBJETS = ['chaise', 'lampe', 'plante', 'vase', 'caisse', 'gramophone', 'ours', 'parapluies',
  'cheval', 'ballons', 'popcorn', 'tonneau', 'buste', 'crane', 'vitrine', 'corde', 'bouee', 'ancre', 'casier', 'mouette',
  'conserves', 'caddie', 'cageot', 'theiere', 'poire',
  'drapeau', 'soucoupe', 'cactus', 'bobine', 'cube', 'reverbere', 'poubelle', 'valise',
  'corail', 'coquillage', 'anemone', 'champignon', 'souche', 'buisson', 'chevalet',
  'pupitre', 'globe', 'squelette', 'cartable', 'ballon', 'tambour',
  'chandelier', 'poupee', 'balai',
  'engrenage', 'sablier', 'clochette', 'remontoir', 'meteorite', 'telescope', 'lanterneau', 'transat'];

// Les zones. V et Z : murs verticaux et horizontaux, avec leurs passages. eau : on ne passe pas, mais on voit à travers.
// obj : numéros dans OBJETS. Pour ajouter une zone, copie un bloc et change les valeurs.
export const ZONES = [
  { nom: 'La brocante', style: 'dessin', regle: 'frisson', genre: 'Dessin animé', consigne: 'De vrais meubles bougent tout seuls. Ne te fais pas avoir.', nuit: 'rgba(8,32,36,.79)', mur: ['#d9c7a0', '#b05a48', '#4b2f33'], sol: ['#b99a72', '#a3825e'], hall: [0, 4, 2, 7], grands: ['armoire', 'biblio'],
    V: [[12, 1, 9, [4, 5]], [12, 14, 22, [18, 19]], [23, 1, 9, [6, 7]], [23, 14, 22, [16, 17]]],
    Z: [[9, 1, 11, [5, 6]], [9, 13, 22, [15, 16, 20]], [9, 24, 34, [30, 31]], [14, 1, 11, [3, 4]], [14, 24, 34, [28, 29]]],
    salles: [
      { nom: 'La vaisselle', x: 1, y: 1, w: 11, h: 8, sol: '#8a5a44', style: 'parquet', obj: [3, 4, 0] },
      { nom: 'Les jouets', x: 13, y: 1, w: 10, h: 8, sol: '#a0644a', style: 'parquet', obj: [6, 4, 5] },
      { nom: 'Les luminaires', x: 24, y: 1, w: 11, h: 8, sol: '#7a5548', style: 'parquet', obj: [1, 0, 5] },
      { nom: 'Le jardin', x: 1, y: 15, w: 11, h: 8, sol: '#6f7350', style: 'gravier', obj: [2, 3, 4] },
      { nom: 'Le vestiaire', x: 24, y: 15, w: 11, h: 8, sol: '#8c4f52', style: 'parquet', obj: [7, 0, 6] }],
    centre: { x: 13, y: 10, w: 10, h: 13 } },
  { nom: 'La fête foraine', style: 'dessin', genre: 'Dessin animé', consigne: 'Cache-toi entre les stands.', nuit: 'rgba(14,26,44,.76)', mur: ['#f2e3c2', '#d8463f', '#7c2f3d'], fete: true, sol: ['#6f9a58', '#6f9a58'], hall: [10, 11, 9, 4], grands: ['stand', 'roulotte'],
    V: [[9, 3, 8, []], [26, 3, 8, []], [9, 15, 20, []], [26, 15, 20, []]],
    Z: [[6, 13, 22, [17, 18]], [17, 13, 22, [17, 18]], [11, 1, 5, [3]], [11, 30, 34, [32]]],
    salles: [
      { nom: 'Le manège', x: 1, y: 1, w: 8, h: 10, sol: '#5f8f55', style: 'herbe', obj: [8, 8, 9] },
      { nom: 'Les gourmandises', x: 27, y: 1, w: 8, h: 10, sol: '#6b9650', style: 'herbe', obj: [10, 11, 9] },
      { nom: 'La pêche aux canards', x: 10, y: 1, w: 16, h: 5, sol: '#7ba05c', style: 'herbe', obj: [11, 4, 9] },
      { nom: 'Le grand huit', x: 1, y: 12, w: 8, h: 11, sol: '#6b9650', style: 'herbe', obj: [9, 4, 6] },
      { nom: 'Les coulisses', x: 27, y: 12, w: 8, h: 11, sol: '#5f8f55', style: 'herbe', obj: [8, 4, 11] },
      { nom: 'Le chapiteau', x: 10, y: 18, w: 16, h: 5, sol: '#b8574a', style: 'rayures', obj: [6, 9, 11] }],
    centre: { x: 10, y: 7, w: 16, h: 10, style: 'herbe' } },
  { nom: 'Le muséum', style: 'horreur', regle: 'gardien', genre: 'Horreur', consigne: 'Le gardien rôde. Il ne fait pas la différence entre vous.', nuit: 'rgba(16,28,48,.78)', mur: ['#e8e3d6', '#8f9aa3', '#39434f'], sol: ['#cfd3cf', '#aeb8ba'], hall: [12, 15, 3, 2], grands: ['colonnes', 'armures'],
    V: [[10, 1, 22, [5, 6, 13, 14, 17, 18]], [25, 1, 22, [3, 4, 10, 11, 19, 20]]],
    Z: [[11, 1, 9, [3, 4]], [12, 26, 34, [30, 31]], [7, 11, 24, [13, 14, 21, 22]], [17, 11, 24, [16, 17, 18, 19]]],
    salles: [
      { nom: 'Les fossiles', x: 1, y: 1, w: 9, h: 10, sol: '#9a8f7c', style: 'marbre', obj: [13, 14, 15] },
      { nom: 'Les antiquités', x: 11, y: 1, w: 14, h: 6, sol: '#b98f6a', style: 'marbre', obj: [3, 12, 14] },
      { nom: 'Les empereurs', x: 26, y: 1, w: 9, h: 11, sol: '#8d6670', style: 'marbre', obj: [12, 12, 15] },
      { nom: 'La réserve', x: 1, y: 12, w: 9, h: 11, sol: '#7f8790', style: 'dalles', obj: [4, 13, 3] },
      { nom: 'La boutique', x: 11, y: 18, w: 14, h: 5, sol: '#6f8f8a', style: 'marbre', obj: [6, 2, 7] },
      { nom: 'Les explorateurs', x: 26, y: 13, w: 9, h: 10, sol: '#a98a5c', style: 'marbre', obj: [14, 5, 11] }],
    centre: { x: 11, y: 8, w: 14, h: 9 } },
  { nom: 'Le vieux port', style: 'dessin', genre: 'Dessin animé', consigne: 'L’eau bloque le passage, pas la vue.', nuit: 'rgba(6,30,50,.76)', mur: ['#c9d3cf', '#3f7f96', '#2c4657'], sol: ['#a89a86', '#9b8d7a'], hall: [11, 16, 4, 19], grands: ['conteneur', 'barque'],
    V: [[23, 1, 6, [2, 3, 4, 5]], [12, 18, 22, [19, 20, 21]]], Z: [[12, 5, 7, []], [12, 28, 30, []]], densite: .68,
    eau: [{ x: 1, y: 7, w: 34, h: 2, ponts: [3, 4, 5, 9, 10, 11, 16, 17, 18, 19, 25, 26, 27, 31, 32, 33] }, { x: 1, y: 16, w: 34, h: 2, ponts: [2, 3, 4, 8, 9, 10, 16, 17, 18, 19, 24, 25, 26, 31, 32, 33] }],
    salles: [
      { nom: 'La criée', x: 1, y: 1, w: 22, h: 6, sol: '#8c7a68', style: 'planches', obj: [18, 4, 11, 19] },
      { nom: 'Les filets', x: 24, y: 1, w: 11, h: 6, sol: '#7c6e62', style: 'planches', obj: [18, 16, 19] },
      { nom: 'Le bistrot', x: 1, y: 18, w: 11, h: 5, sol: '#9a5f4a', style: 'planches', obj: [0, 11, 2] },
      { nom: 'Le chantier naval', x: 13, y: 18, w: 22, h: 5, sol: '#7f7468', style: 'planches', obj: [17, 4, 16, 18] }],
    centre: { x: 1, y: 9, w: 34, h: 7, style: 'dalles' } },
  { nom: 'La patinoire', style: 'neon', regle: 'glace', genre: 'Néon', consigne: 'Ça glisse. Freine avant le mur.', nuit: '', mur: ['#101a3a', '#2ad4c8', '#0a1024'], sol: ['#0a1230', '#0d1738'], hall: [11, 15, 9], grands: ['conteneur', 'stand'],
    V: [[8, 5, 9, [7]], [27, 5, 9, [7]], [8, 14, 18, [16]], [27, 14, 18, [16]]], Z: [[5, 9, 15, [12]], [5, 20, 26, [23]], [18, 9, 15, [12]], [18, 20, 26, [23]]],
    salles: [
      { nom: 'Les vestiaires', x: 1, y: 1, w: 34, h: 4, sol: '#0a1230', obj: [4, 7, 0] },
      { nom: 'La buvette', x: 1, y: 19, w: 34, h: 4, sol: '#0a1230', obj: [10, 11, 0] },
      { nom: 'Les gradins', x: 1, y: 5, w: 7, h: 14, sol: '#0a1230', obj: [0, 9, 4] },
      { nom: 'La sono', x: 28, y: 5, w: 7, h: 14, sol: '#0a1230', obj: [5, 1, 4] }],
    centre: { x: 9, y: 6, w: 18, h: 12 } },
  { nom: 'Le cahier', style: 'cahier', regle: 'encre', genre: 'Gribouillis', consigne: 'Tes pas laissent un trait d’encre. Efface-toi si tu peux.', nuit: '', mur: ['#fff', '#fff', '#fff'], sol: ['#fff', '#fff'], hall: [0, 4, 2], grands: ['armoire', 'biblio'],
    V: [[7, 1, 6, [3, 4]], [14, 5, 9, [7]], [22, 1, 7, [2, 3]], [29, 5, 10, [8]], [6, 12, 18, [15]], [13, 16, 22, [19, 20]], [24, 13, 19, [16]], [30, 16, 22, [18]]],
    Z: [[9, 1, 5, [3]], [6, 15, 21, [17]], [11, 25, 34, [27, 32]], [14, 8, 12, [10]], [18, 14, 23, [16, 21]], [13, 25, 28, []]],
    salles: [
      { nom: 'Mathématiques', x: 1, y: 1, w: 13, h: 9, sol: '#fff', obj: [0, 4, 3] },
      { nom: 'Récré', x: 15, y: 1, w: 14, h: 9, sol: '#fff', obj: [9, 2, 11] },
      { nom: 'Histoire', x: 1, y: 13, w: 12, h: 10, sol: '#fff', obj: [3, 11, 0] },
      { nom: 'Cantine', x: 24, y: 13, w: 11, h: 10, sol: '#fff', obj: [11, 4, 2] }],
    centre: { x: 14, y: 10, w: 9, h: 8 } },
  { nom: 'Le supermarché', style: 'surveillance', regle: 'cameras', genre: 'Vidéosurveillance', consigne: 'Tu joues sur l’écran du vigile. La caméra saute sans prévenir.', nuit: '', mur: ['#e4e8e4', '#d8463f', '#7d8a86'], sol: ['#e9ece6', '#cfd6cf'], hall: [20, 21, 22, 4], grands: ['rayon', 'frigo'],
    V: [[12, 1, 4, []], [24, 1, 4, []], [12, 19, 22, []], [24, 19, 22, []]], Z: [],
    salles: [
      { nom: 'Fruits', x: 1, y: 1, w: 11, h: 11, sol: '#9fb89a', style: 'dalles', obj: [22, 22, 2, 21] },
      { nom: 'Conserves', x: 13, y: 1, w: 11, h: 9, sol: '#b3aa98', style: 'dalles', obj: [20, 20, 4, 21] },
      { nom: 'Surgelés', x: 25, y: 1, w: 10, h: 11, sol: '#9db4bf', style: 'dalles', obj: [4, 21, 20] },
      { nom: 'Jouets', x: 1, y: 12, w: 11, h: 11, sol: '#bfa58e', style: 'dalles', obj: [6, 9, 4] },
      { nom: 'Jardinage', x: 25, y: 12, w: 10, h: 11, sol: '#a3ad8c', style: 'dalles', obj: [2, 2, 22, 1] }],
    centre: { x: 13, y: 10, w: 11, h: 13 } },
  { nom: 'Le rêve', style: 'reve', regle: 'reve', genre: 'Rêve', consigne: 'Toutes les 20 secondes, la règle du monde change.', nuit: '', mur: ['#f6c9b8', '#ef8f7e', '#fbe7d4'], sol: ['#f9d9c0', '#8fd0c4'], hall: [23, 24, 6, 7], grands: ['gateau', 'horlogette'],
    V: [[10, 3, 9, [6]], [25, 3, 9, [6]], [10, 14, 20, [17]], [25, 14, 20, [17]]], Z: [[4, 14, 21, [17, 18]], [19, 14, 21, [17, 18]], [12, 3, 6, []], [12, 29, 32, []]],
    salles: [
      { nom: 'Le goûter', x: 1, y: 1, w: 9, h: 11, sol: '#f3b7a4', obj: [23, 24, 0] },
      { nom: 'La sieste', x: 26, y: 1, w: 9, h: 11, sol: '#9fd6c8', obj: [6, 1, 24] },
      { nom: 'La chute', x: 1, y: 13, w: 9, h: 10, sol: '#f7dd9a', obj: [7, 8, 23] },
      { nom: 'Le retard', x: 26, y: 13, w: 9, h: 10, sol: '#f0a9a0', obj: [5, 8, 9] }],
    centre: { x: 11, y: 1, w: 14, h: 22 } },
  { nom: 'Le bal des mannequins', style: 'noir', regle: 'mannequins', genre: 'Film noir', consigne: 'Ils n’avancent que quand personne ne les regarde.', nuit: '', mur: ['#efeae0', '#a3161f', '#15131a'], sol: ['#e9e3d6', '#1d1a22'], hall: [12, 15, 3, 5], grands: ['colonnes', 'paravent'],
    V: [[9, 1, 7, [3, 4]], [26, 1, 7, [3, 4]], [9, 16, 22, [19, 20]], [26, 16, 22, [19, 20]]], Z: [[8, 1, 9, [5, 6]], [8, 26, 34, [29, 30]], [15, 1, 9, [5, 6]], [15, 26, 34, [29, 30]], [5, 14, 21, [17, 18]]],
    salles: [
      { nom: 'Les loges', x: 1, y: 1, w: 8, h: 7, sol: '#5c1016', style: 'parquet', obj: [12, 1, 0] },
      { nom: 'La scène', x: 14, y: 1, w: 8, h: 4, sol: '#8c1c22', style: 'planches', obj: [5, 12] },
      { nom: 'Le fumoir', x: 27, y: 1, w: 8, h: 7, sol: '#5c1016', style: 'parquet', obj: [5, 0, 3] },
      { nom: 'L’atelier', x: 1, y: 16, w: 8, h: 7, sol: '#5c1016', style: 'parquet', obj: [12, 12, 4] },
      { nom: 'Le vestiaire', x: 27, y: 16, w: 8, h: 7, sol: '#5c1016', style: 'parquet', obj: [7, 0, 12] }],
    centre: { x: 10, y: 6, w: 16, h: 17 } },
  { nom: 'La maison de poupée', style: 'argile', regle: 'main', genre: 'Pâte à modeler', consigne: 'Une main géante range les meubles. Même toi, si tu es déguisé.', nuit: '', mur: ['#f3dcc0', '#d98c7a', '#fff3e0'], sol: ['#e8c99a', '#dbb47f'], hall: [28, 29, 0, 6], grands: ['armoire', 'biblio'],
    V: [[12, 1, 10, [5, 6]], [23, 1, 10, [5, 6]], [12, 14, 22, [18, 19]], [23, 14, 22, [18, 19]]], Z: [[10, 1, 12, [6, 7]], [10, 23, 34, [28, 29]], [14, 1, 12, [6, 7]], [14, 23, 34, [28, 29]]],
    salles: [
      { nom: 'La cuisine', x: 1, y: 1, w: 11, h: 9, sol: '#a9cdb8', style: 'damier', obj: [23, 0, 3] },
      { nom: 'La chambre', x: 24, y: 1, w: 11, h: 9, sol: '#e6a99b', style: 'parquet', obj: [6, 1, 29] },
      { nom: 'Le grenier', x: 1, y: 15, w: 11, h: 8, sol: '#c99a6a', style: 'planches', obj: [28, 4, 29] },
      { nom: 'Le salon', x: 24, y: 15, w: 11, h: 8, sol: '#d8b25f', style: 'parquet', obj: [0, 5, 2] }],
    centre: { x: 13, y: 1, w: 10, h: 22 } },
  { nom: 'La petite planète', style: 'planete', regle: 'satellite', genre: 'Science-fiction', consigne: 'Le sol est rond, et un satellite vous dénonce tous régulièrement.', nuit: '', mur: ['#f0a35e', '#c4562f', '#ffd08a'], sol: ['#e29a5b', '#e29a5b'], hall: [25, 26, 27, 11], grands: ['fusee', 'rocher'],
    V: [[10, 3, 7, []], [25, 3, 7, []], [10, 16, 20, []], [25, 16, 20, []], [4, 9, 14, [11, 12]], [31, 9, 14, [11, 12]]], Z: [[5, 14, 21, [17, 18]], [18, 14, 21, [17, 18]]],
    salles: [
      { nom: 'Mer calme', x: 1, y: 1, w: 9, h: 8, sol: '#d8804a', style: 'gravier', obj: [27, 27, 26] },
      { nom: 'Base Nord', x: 26, y: 1, w: 9, h: 8, sol: '#c96f45', style: 'gravier', obj: [25, 11, 4] },
      { nom: 'Grand cratère', x: 1, y: 15, w: 9, h: 8, sol: '#c96f45', style: 'gravier', obj: [26, 27, 25] },
      { nom: 'Le parking', x: 26, y: 15, w: 9, h: 8, sol: '#d8804a', style: 'gravier', obj: [26, 26, 11] }],
    centre: { x: 5, y: 6, w: 26, h: 12, style: 'gravier' } },
  { nom: 'Le film muet', style: 'muet', regle: 'muet', genre: 'Cinéma, 1923', consigne: 'Aucun son. Les bruits s’écrivent à l’écran.', nuit: '', mur: ['#d8d2c4', '#6f685c', '#efe9dc'], sol: ['#b9b2a4', '#a8a193'], hall: [30, 31, 32, 11], grands: ['voiture', 'piano'],
    V: [[11, 1, 6, [3, 4]], [24, 1, 6, [3, 4]], [11, 17, 22, [19, 20]], [24, 17, 22, [19, 20]]], Z: [[7, 1, 8, [4, 5]], [7, 27, 34, [30, 31]], [16, 1, 8, [4, 5]], [16, 27, 34, [30, 31]]],
    salles: [
      { nom: 'La gare', x: 1, y: 1, w: 10, h: 6, sol: '#a39c8e', style: 'dalles', obj: [32, 32, 31] },
      { nom: 'Le théâtre', x: 25, y: 1, w: 10, h: 6, sol: '#8f887a', style: 'planches', obj: [5, 0, 7] },
      { nom: 'La boulangerie', x: 1, y: 17, w: 10, h: 6, sol: '#b0a898', style: 'damier', obj: [4, 11, 22] },
      { nom: 'La banque', x: 25, y: 17, w: 10, h: 6, sol: '#9a9384', style: 'dalles', obj: [32, 3, 12] }],
    centre: { x: 1, y: 8, w: 34, h: 8, style: 'dalles' } },
  { nom: 'Sous la mer', style: 'mer', regle: 'courant', genre: 'Plongée', consigne: 'Le courant dévie ceux qui nagent. Il tourne sans prévenir.', nuit: '', mur: ['#3f8f9a', '#e8836b', '#1c4f63'], sol: ['#d9c69a', '#d9c69a'], hall: [33, 34, 35, 18], grands: ['epave', 'rocher'],
    V: [[8, 2, 8, [5]], [27, 2, 8, [5]], [8, 15, 21, [18]], [27, 15, 21, [18]]], Z: [[6, 13, 22, [17, 18]], [17, 13, 22, [17, 18]], [11, 2, 6, []], [12, 29, 33, []]],
    salles: [
      { nom: 'Les abysses', x: 1, y: 1, w: 7, h: 10, sol: '#a89c80', style: 'gravier', obj: [33, 35, 34] },
      { nom: 'L’épave', x: 28, y: 1, w: 7, h: 11, sol: '#b8a67e', style: 'gravier', obj: [17, 11, 4] },
      { nom: 'Le récif', x: 1, y: 12, w: 7, h: 11, sol: '#c7b080', style: 'gravier', obj: [33, 33, 35] },
      { nom: 'Le jardin d’algues', x: 28, y: 13, w: 7, h: 10, sol: '#a8a880', style: 'gravier', obj: [35, 34, 18] }],
    centre: { x: 9, y: 1, w: 18, h: 22, style: 'gravier' } },
  { nom: 'La forêt thermique', style: 'thermique', regle: 'chaleur', genre: 'Vision thermique', consigne: 'Courir te fait chauffer. Reste immobile pour refroidir et disparaître.', nuit: '', mur: ['#5a6a4c', '#3c4a34', '#2c3828'], sol: ['#5f6e50', '#5f6e50'], hall: [36, 37, 38, 2], grands: ['arbre', 'rocher'],
    V: [[13, 2, 6, []], [22, 2, 6, []], [13, 17, 21, []], [22, 17, 21, []]], Z: [[8, 3, 8, []], [8, 27, 32, []], [15, 3, 8, []], [15, 27, 32, []]],
    salles: [
      { nom: 'Le ruisseau', x: 1, y: 1, w: 12, h: 7, sol: '#667a58', style: 'herbe', obj: [36, 38, 37] },
      { nom: 'La cabane', x: 23, y: 1, w: 12, h: 7, sol: '#5a6a4a', style: 'herbe', obj: [37, 4, 11] },
      { nom: 'Le marais', x: 1, y: 16, w: 12, h: 7, sol: '#56684a', style: 'herbe', obj: [38, 38, 36] },
      { nom: 'La clairière', x: 23, y: 16, w: 12, h: 7, sol: '#6b7d58', style: 'herbe', obj: [36, 37, 38] }],
    centre: { x: 1, y: 8, w: 34, h: 8, style: 'herbe' } },
  { nom: 'Le train de nuit', style: 'train', regle: 'tunnel', genre: 'Huis clos', consigne: 'Un couloir, des tunnels, et le noir complet dedans.', nuit: '', mur: ['#7a4a35', '#c9a04a', '#3a2620'], sol: ['#8c5a40', '#7d4e38'], hall: [32, 0, 1], grands: ['banquette', 'banquette'], densite: 1.05,
    plein: [[1, 1, 34, 6], [1, 17, 34, 6]], V: [[9, 7, 16, [9, 14]], [14, 7, 10, [8]], [21, 13, 16, [15]], [26, 7, 16, [9, 14]]], Z: [],
    salles: [
      { nom: 'Le bar', x: 1, y: 7, w: 8, h: 10, sol: '#5d2f33', style: 'damier', obj: [11, 0, 3] },
      { nom: 'Le fourgon', x: 27, y: 7, w: 8, h: 10, sol: '#6b5a48', style: 'planches', obj: [32, 4, 11] }],
    centre: { x: 10, y: 7, w: 16, h: 10, style: 'parquet' } },
  { nom: 'Dans le tableau', style: 'peinture', regle: 'portails', genre: 'Peinture à l’huile', consigne: 'Les cadres dorés communiquent. Entre dans l’un, sors par l’autre.', nuit: '', mur: ['#d8a94a', '#3f6f8f', '#7a4a2c'], sol: ['#c78a4a', '#a96b3c'], hall: [39, 3, 0, 2], grands: ['paravent', 'biblio'],
    V: [[9, 1, 9, [4]], [18, 1, 6, [3]], [26, 1, 9, [6]], [9, 14, 22, [19]], [18, 17, 22, [20]], [26, 14, 22, [17]]], Z: [[9, 1, 9, [5]], [9, 26, 34, [30]], [14, 1, 9, [4]], [14, 26, 34, [31]]],
    salles: [
      { nom: 'Les tournesols', x: 1, y: 1, w: 8, h: 8, sol: '#c98f2f', style: 'parquet', obj: [2, 3, 39] },
      { nom: 'La nuit', x: 27, y: 1, w: 8, h: 8, sol: '#3a5a86', style: 'parquet', obj: [1, 0, 39] },
      { nom: 'Le verger', x: 1, y: 15, w: 8, h: 8, sol: '#5f8a4c', style: 'herbe', obj: [22, 2, 24] },
      { nom: 'L’atelier', x: 27, y: 15, w: 8, h: 8, sol: '#a8553f', style: 'planches', obj: [39, 39, 12] }],
    centre: { x: 10, y: 1, w: 16, h: 22 } },
  { nom: 'L’heure de colle', style: 'ecole', regle: 'couloir', genre: 'École', large: 72, duree: 120, cache: 18, consigne: 'Deux minutes, et deux fois plus grand. Courir dans le couloir s’entend partout, sauf quand la cloche sonne.', nuit: '', mur: ['#f3e3bf', '#3f8f86', '#c9794a'], sol: ['#d8c39a', '#c4a878'], hall: [43, 31, 2, 43], grands: ['casiers', 'casiers'],
    // Un couloir de 70 cases, large de 6, onze salles, au moins deux sorties par salle.
    V: [[16, 1, 8, [3]], [28, 1, 8, [6]], [40, 1, 8, [2]], [52, 1, 8, [6]], [60, 1, 8, [3]], [20, 17, 22, [19]], [28, 17, 22, [17]], [39, 17, 22, [21]], [50, 17, 22, [18]]],
    Z: [[9, 1, 70, [4, 5, 13, 19, 26, 31, 38, 43, 50, 55, 58, 63, 69]], [16, 1, 70, [4, 5, 17, 23, 26, 31, 37, 42, 48, 54, 55, 67]]],
    fixes: [['casiers', 7, 10], ['casiers', 9, 10], ['casiers', 15, 10], ['casiers', 22, 10], ['casiers', 28, 10], ['casiers', 40, 10], ['casiers', 46, 10], ['casiers', 52, 10], ['casiers', 60, 10], ['casiers', 65, 10], ['casiers', 8, 15], ['casiers', 12, 15], ['casiers', 19, 15], ['casiers', 28, 15], ['casiers', 39, 15], ['casiers', 44, 15], ['casiers', 51, 15], ['casiers', 58, 15], ['casiers', 60, 15], ['casiers', 63, 15]],
    salles: [
      { nom: 'La cantine', x: 1, y: 1, w: 15, h: 8, sol: '#c98f6a', style: 'damier', obj: [0, 22, 0, 31], grands: ['comptoir', 'frigo'] },
      { nom: 'Maths', x: 17, y: 1, w: 11, h: 8, sol: '#a8744f', style: 'parquet', obj: [43, 41], rang: 'pupitre', grands: ['armoire', 'biblio'], ardoise: ['1 raton', '+ 1 armoire', '= 0 raton'] },
      { nom: 'Sciences', x: 29, y: 1, w: 11, h: 8, sol: '#7f9a92', style: 'dalles', obj: [42, 13, 2, 41], grands: ['paillasse', 'paillasse'], ardoise: ['Le caméléon', '(cherchez bien)'] },
      { nom: 'Musique', x: 41, y: 1, w: 11, h: 8, sol: '#9a5f5a', style: 'parquet', obj: [45, 5, 0, 45], grands: ['piano', 'armoire'], ardoise: ['Leçon du jour :', 'le silence'] },
      { nom: 'Le directeur', x: 53, y: 1, w: 7, h: 8, sol: '#6f4a3c', style: 'parquet', obj: [2, 41, 3], grands: ['biblio', 'armoire'] },
      { nom: 'Les profs', x: 61, y: 1, w: 10, h: 8, sol: '#8f7a5c', style: 'dalles', obj: [0, 23, 2], grands: ['frigo', 'armoire'] },
      { nom: 'Le gymnase', x: 1, y: 17, w: 19, h: 6, sol: '#c98a4a', style: 'gymnase', obj: [44, 44, 31], grands: ['casiers', 'casiers'], densite: .7, panier: true },
      { nom: 'Les vestiaires', x: 21, y: 17, w: 7, h: 6, sol: '#6f9a9a', style: 'dalles', obj: [43, 32, 7], grands: ['casiers', 'casiers'] },
      { nom: 'Histoire', x: 29, y: 17, w: 10, h: 6, sol: '#a8744f', style: 'parquet', obj: [41, 43], rang: 'pupitre', grands: ['armoire', 'biblio'], ardoise: ['1682 : cache-cache', 'à Versailles.', 'On cherche encore.'] },
      { nom: 'Dessin', x: 40, y: 17, w: 10, h: 6, sol: '#8f8a7a', style: 'planches', obj: [39, 39, 12, 3], grands: ['paravent', 'armoire'], ardoise: ['Dessinez ce que', 'vous ne voyez pas'] },
      { nom: 'La bibliothèque', x: 51, y: 17, w: 20, h: 6, sol: '#5f7f6f', style: 'parquet', obj: [0, 1, 41], grands: ['biblio', 'biblio'], nb: 9 }],
    centre: { x: 1, y: 10, w: 70, h: 6, style: 'dalles', nb: 0, densite: .3 } },
  { nom: 'L’hôtel Sans Retour', style: 'horreur', regle: 'oreille', genre: 'Horreur, première personne', consigne: 'Elle est aveugle, mais elle entend tout. Marche. Ne crie pas.', nuit: 'rgba(30,12,14,.8)', mur: ['#5a1f22', '#3a1a16', '#1c0f0e'], sol: ['#5a2a26', '#41201d'], hall: [32, 46, 2, 46], grands: ['armoire', 'baldaquin'], densite: .85,
    // Deux couloirs parallèles, un grand hall, et des chambres qui communiquent deux par deux.
    V: [[7, 1, 6, [4]], [14, 1, 6, []], [21, 1, 6, [3]], [28, 1, 6, [4]], [7, 18, 22, [20]], [14, 18, 22, [19]], [21, 18, 22, []], [28, 18, 22, [20]]],
    Z: [[7, 1, 34, [3, 10, 17, 19, 24, 31]], [17, 1, 34, [4, 10, 16, 19, 25, 31]]], plein: [[3, 11, 7, 3], [26, 11, 7, 3]],
    salles: [
      { nom: 'Chambre 11', x: 1, y: 1, w: 6, h: 6, sol: '#4f2a2a', style: 'parquet', obj: [47, 1, 0], nb: 2 },
      { nom: 'Chambre 12', x: 8, y: 1, w: 6, h: 6, sol: '#4a2c26', style: 'parquet', obj: [32, 5, 1], nb: 2 },
      { nom: 'La réception', x: 15, y: 1, w: 6, h: 6, sol: '#5a3626', style: 'parquet', obj: [32, 32, 48], nb: 1 },
      { nom: 'Chambre 14', x: 22, y: 1, w: 6, h: 6, sol: '#4f2a2a', style: 'parquet', obj: [47, 0, 3], nb: 2 },
      { nom: 'Chambre 13', x: 29, y: 1, w: 6, h: 6, sol: '#3a1a1a', style: 'parquet', obj: [47, 47, 13], nb: 2 },
      { nom: 'La cuisine', x: 1, y: 18, w: 6, h: 5, sol: '#4a4a42', style: 'damier', obj: [48, 11, 4], grands: ['armoire', 'frigo'], nb: 1 },
      { nom: 'La buanderie', x: 8, y: 18, w: 6, h: 5, sol: '#444840', style: 'dalles', obj: [48, 22, 4], grands: ['armoire', 'armoire'], nb: 1 },
      { nom: 'Le salon', x: 15, y: 18, w: 6, h: 5, sol: '#4a2c26', style: 'parquet', obj: [5, 0, 46], grands: ['piano', 'biblio'], nb: 1 },
      { nom: 'La nurserie', x: 22, y: 18, w: 6, h: 5, sol: '#4f3a3a', style: 'parquet', obj: [47, 6, 8], nb: 1 },
      { nom: 'La cave', x: 29, y: 18, w: 6, h: 5, sol: '#33302c', style: 'dalles', obj: [11, 13, 4], grands: ['armoire', 'armoire'], nb: 1 }],
    centre: { x: 1, y: 8, w: 34, h: 9, style: 'parquet', nb: 2, densite: .45 } },
  { nom: 'La borne', style: 'arcade', regle: 'turbo', genre: 'Jeu d’arcade', consigne: 'Pouvoirs rechargés en 4 secondes. Bon courage.', nuit: '', mur: ['#e8793a', '#7a2f1c', '#ffb45c'], sol: ['#233a2e', '#1b2d26'], hall: [11, 4, 2, 9], grands: ['borne', 'stand'],
    V: [[6, 3, 8, []], [11, 5, 10, [7]], [24, 5, 10, [7]], [29, 3, 8, []], [6, 15, 20, []], [11, 13, 18, [16]], [24, 13, 18, [16]], [29, 15, 20, []]],
    Z: [[3, 14, 21, [17, 18]], [20, 14, 21, [17, 18]], [7, 15, 20, []], [16, 15, 20, []]],
    salles: [
      { nom: 'Niveau 1', x: 1, y: 1, w: 9, h: 10, sol: '#2c2f52', obj: [4, 11, 2] },
      { nom: 'Niveau 2', x: 26, y: 1, w: 9, h: 10, sol: '#4a2b3a', obj: [11, 9, 3] },
      { nom: 'Niveau 3', x: 1, y: 13, w: 9, h: 10, sol: '#4a3a24', obj: [3, 4, 11] },
      { nom: 'Le boss', x: 26, y: 13, w: 9, h: 10, sol: '#38224a', obj: [2, 11, 4] }],
    centre: { x: 11, y: 1, w: 14, h: 22 } },
  { nom: 'Le labyrinthe', style: 'dessin', regle: 'portails', premiere: true, genre: 'Aventure, première personne', consigne: 'Des haies partout. Les cadres dorés sont des raccourcis.', nuit: '', mur: ['#4f9a4a', '#3b7f3e', '#6fb85a'], sol: ['#d9c48a', '#cdb678'], hall: [2, 30, 24, 9], grands: ['arbre', 'stand'], densite: .8,
    // Cinq allées, quinze coins, et toujours au moins deux sorties.
    V: [[7, 1, 22, [4, 11, 12, 19]], [13, 1, 8, [2, 6]], [13, 16, 22, [17, 21]], [22, 1, 8, [3, 7]], [22, 16, 22, [18, 21]], [28, 1, 22, [5, 11, 12, 20]]],
    Z: [[8, 1, 6, [3]], [8, 14, 21, [16, 17]], [8, 29, 34, [32]], [16, 1, 6, [4]], [16, 14, 21, [18, 19]], [16, 29, 34, [30]]],
    salles: [
      { nom: 'Le potager', x: 1, y: 1, w: 6, h: 7, sol: '#a9824f', style: 'herbe', obj: [2, 22, 24], nb: 2 },
      { nom: 'Les épouvantails', x: 8, y: 1, w: 5, h: 8, sol: '#c9a65c', style: 'herbe', obj: [11, 2, 22], nb: 2 },
      { nom: 'La roseraie', x: 14, y: 1, w: 8, h: 7, sol: '#d98f8f', style: 'gravier', obj: [2, 3, 2], nb: 2 },
      { nom: 'Le verger', x: 23, y: 1, w: 5, h: 8, sol: '#8fb85a', style: 'herbe', obj: [24, 22, 2], nb: 2 },
      { nom: 'Le bassin', x: 29, y: 1, w: 6, h: 7, sol: '#7fb0b8', style: 'gravier', obj: [16, 2, 3], nb: 2 },
      { nom: 'La cabane', x: 1, y: 17, w: 6, h: 6, sol: '#b08a5a', style: 'planches', obj: [4, 11, 0], nb: 2 },
      { nom: 'Les citrouilles', x: 8, y: 17, w: 5, h: 6, sol: '#c98a4a', style: 'herbe', obj: [22, 11, 4], nb: 2 },
      { nom: 'Le goûter', x: 14, y: 17, w: 8, h: 6, sol: '#e2b8a0', style: 'herbe', obj: [23, 0, 24], nb: 2 },
      { nom: 'Les ruches', x: 23, y: 17, w: 5, h: 6, sol: '#d8b04a', style: 'herbe', obj: [11, 2, 4], nb: 2 },
      { nom: 'Le bout du monde', x: 29, y: 17, w: 6, h: 6, sol: '#9fb86a', style: 'herbe', obj: [9, 2, 6], nb: 2 }],
    centre: { x: 8, y: 9, w: 20, h: 7, style: 'gravier', nb: 4 } },
  { nom: 'L’usine à bonbons', style: 'dessin', regle: 'turbo', genre: 'Gourmandise', consigne: 'Trop de sucre : les pouvoirs reviennent en 4 secondes.', nuit: '', mur: ['#ff9fc4', '#fff2e6', '#ff6f9f'], sol: ['#ffe3ec', '#ffd0df'], hall: [23, 24, 10, 9], grands: ['gateau', 'stand'],
    V: [[9, 1, 7, [4]], [26, 1, 7, [4]], [9, 16, 22, [19]], [26, 16, 22, [19]], [14, 9, 14, [11]], [21, 9, 14, [12]]],
    Z: [[7, 1, 9, [4, 5]], [7, 26, 34, [30, 31]], [16, 1, 9, [4, 5]], [16, 26, 34, [30, 31]], [7, 13, 22, [17, 18]], [16, 13, 22, [17, 18]]],
    salles: [
      { nom: 'Les guimauves', x: 1, y: 1, w: 8, h: 6, sol: '#ffc2d8', style: 'damier', obj: [23, 9, 24] },
      { nom: 'Le caramel', x: 10, y: 1, w: 16, h: 6, sol: '#e8b06a', style: 'dalles', obj: [11, 4, 10] },
      { nom: 'Les sucettes', x: 27, y: 1, w: 8, h: 6, sol: '#b8e0d0', style: 'damier', obj: [9, 24, 10] },
      { nom: 'La réglisse', x: 1, y: 17, w: 8, h: 6, sol: '#8f7fa8', style: 'damier', obj: [4, 11, 23] },
      { nom: 'L’emballage', x: 10, y: 17, w: 16, h: 6, sol: '#f2d27a', style: 'dalles', obj: [4, 32, 6] },
      { nom: 'La dégustation', x: 27, y: 17, w: 8, h: 6, sol: '#ffb8a0', style: 'damier', obj: [0, 23, 24] }],
    centre: { x: 1, y: 8, w: 34, h: 8, style: 'dalles' } },
  // Les maps secrètes : on n'y entre qu'à midi ou à minuit, avalé par le trou noir. a : du lundi au jeudi. b : du vendredi au dimanche.
  { nom: 'L’envers de l’horloge', secrete: 'a', style: 'rouages', regle: 'aiguille', genre: 'Map secrète', consigne: 'La grande aiguille tourne. Si sa lumière te touche, elle te dénonce. Mets un mur entre vous.', nuit: '', mur: ['#a8743c', '#6b3f22', '#f0c668'], sol: ['#8a5a34', '#7a4d2c'], hall: [49, 50, 52, 51], grands: ['rouage', 'balancier'],
    V: [[10, 1, 8, [4, 5]], [25, 1, 8, [4, 5]], [10, 15, 22, [18, 19]], [25, 15, 22, [18, 19]], [14, 9, 14, [11]], [21, 9, 14, [12]]],
    Z: [[8, 1, 10, [5, 6]], [8, 25, 34, [29, 30]], [15, 1, 10, [5, 6]], [15, 25, 34, [29, 30]], [5, 14, 21, [17, 18]], [18, 14, 21, [17, 18]]],
    salles: [
      { nom: 'Les ressorts', x: 1, y: 1, w: 9, h: 7, sol: '#5f3a26', style: 'planches', obj: [51, 49, 52] },
      { nom: 'Le coucou', x: 26, y: 1, w: 9, h: 7, sol: '#6f4a2a', style: 'parquet', obj: [52, 50, 49] },
      { nom: 'Les minutes perdues', x: 1, y: 16, w: 9, h: 7, sol: '#6b4a32', style: 'planches', obj: [50, 50, 51] },
      { nom: 'Le tic-tac', x: 26, y: 16, w: 9, h: 7, sol: '#5f3a26', style: 'parquet', obj: [49, 51, 52] }],
    centre: { x: 11, y: 1, w: 14, h: 22, style: 'dalles' } },
  { nom: 'La face cachée', secrete: 'b', style: 'lune', regle: 'cometes', vide: true, genre: 'Map secrète', consigne: 'Des comètes tombent. Un cercle prévient : sors-en vite, sinon tout le monde saura où tu es.', nuit: '', mur: ['#e9e4f2', '#6f6aa0', '#fff6d2'], sol: ['#cfc8dc', '#cfc8dc'], hall: [53, 55, 54, 53], grands: ['cristaux', 'croissant'], densite: .85,
    V: [[17, 1, 6, [3, 4]], [18, 17, 22, [19, 20]], [8, 10, 13, []], [27, 10, 13, []]], Z: [[4, 4, 8, []], [4, 27, 31, []], [19, 4, 8, []], [19, 27, 31, []]],
    eau: [{ x: 1, y: 7, w: 34, h: 2, ponts: [3, 4, 5, 12, 13, 14, 21, 22, 23, 30, 31, 32] }, { x: 1, y: 15, w: 34, h: 2, ponts: [3, 4, 5, 12, 13, 14, 21, 22, 23, 30, 31, 32] }],
    salles: [
      { nom: 'Les cratères', x: 1, y: 1, w: 16, h: 6, sol: '#bdb4d2', style: 'gravier', obj: [53, 53, 55] },
      { nom: 'L’observatoire', x: 18, y: 1, w: 17, h: 6, sol: '#c9c0da', style: 'gravier', obj: [54, 55, 53] },
      { nom: 'La plage sans mer', x: 1, y: 17, w: 17, h: 6, sol: '#d8cdb8', style: 'gravier', obj: [56, 56, 55] },
      { nom: 'Le champ de lampions', x: 19, y: 17, w: 16, h: 6, sol: '#b8b0d0', style: 'gravier', obj: [55, 55, 53] }],
    centre: { x: 1, y: 9, w: 34, h: 6, style: 'gravier' } },
  // Le mode « L'horloge te sauve ». L'horloge est au bout de la map (bout), avec une porte devant et une porte derrière.
  { nom: 'Le dernier quai', secrete: 'h', bout: true, style: 'dessin', genre: 'Gare de nuit', large: 54, duree: 90, cache: 5, consigne: 'Traverse la gare et rentre dans l’horloge avant le départ.', nuit: '', mur: ['#8a5a44', '#c9a04a', '#5a3a2c'], sol: ['#a99a84', '#8f8270'], hall: [32, 30, 4, 25], grands: ['casiers', 'roulotte'], densite: .9,
    V: [[9, 1, 22, [3, 4, 11, 12, 19, 20]], [17, 1, 22, [6, 7, 15, 16]], [25, 1, 22, [2, 3, 11, 12, 20, 21]], [33, 1, 22, [6, 7, 16, 17]], [41, 1, 22, [3, 4, 19, 20]]],
    Z: [[8, 1, 8, [4, 5]], [15, 1, 8, [3, 4]], [9, 10, 16, [12, 13]], [13, 18, 24, [20, 21]], [9, 26, 32, [29, 30]], [14, 34, 40, [36, 37]]],
    salles: [
      { nom: 'Les billets', x: 1, y: 1, w: 8, h: 7, sol: '#b08a6a', style: 'damier', obj: [0, 32, 1] },
      { nom: 'Les consignes', x: 1, y: 16, w: 8, h: 7, sol: '#9a7a5e', style: 'damier', obj: [32, 4, 32] },
      { nom: 'La salle d’attente', x: 10, y: 1, w: 7, h: 8, sol: '#a07858', style: 'parquet', obj: [0, 0, 2] },
      { nom: 'Les bagages perdus', x: 10, y: 10, w: 7, h: 13, sol: '#8f7a66', style: 'dalles', obj: [32, 6, 4] },
      { nom: 'Le quai numéro 12', x: 18, y: 1, w: 7, h: 12, sol: '#9c9284', style: 'dalles', obj: [30, 32, 11] },
      { nom: 'Le wagon-bar', x: 18, y: 14, w: 7, h: 9, sol: '#a5583f', style: 'parquet', obj: [0, 23, 5] },
      { nom: 'Les courants d’air', x: 26, y: 1, w: 7, h: 8, sol: '#8f8a80', style: 'dalles', obj: [7, 32, 4] },
      { nom: 'L’atelier', x: 26, y: 10, w: 7, h: 13, sol: '#7f7468', style: 'planches', obj: [11, 4, 1] },
      { nom: 'La passerelle', x: 34, y: 1, w: 7, h: 13, sol: '#a08a6c', style: 'planches', obj: [30, 25, 4] },
      { nom: 'Les objets trouvés', x: 34, y: 15, w: 7, h: 8, sol: '#a87a5a', style: 'parquet', obj: [7, 6, 13] }],
    centre: { x: 42, y: 1, w: 11, h: 22, style: 'damier' } },
  { nom: 'Le jardin des heures', secrete: 'h', bout: true, style: 'dessin', genre: 'Jardin de minuit', large: 54, duree: 90, cache: 5, consigne: 'Des haies partout. L’horloge est tout au fond.', nuit: '', mur: ['#3f8a42', '#2f6a3a', '#5aa850'], sol: ['#8fae62', '#7f9f56'], hall: [38, 30, 36, 2], grands: ['arbre', 'stand'], densite: .9,
    V: [[9, 1, 22, [5, 6, 16, 17]], [17, 1, 22, [2, 3, 11, 12, 20, 21]], [25, 1, 22, [6, 7, 17, 18]], [33, 1, 22, [3, 4, 11, 12, 20, 21]], [41, 1, 22, [5, 6, 17, 18]]],
    Z: [[11, 1, 8, [3, 4]], [7, 10, 16, [12, 13]], [16, 10, 16, [14, 15]], [12, 18, 24, [21, 22]], [8, 26, 32, [28, 29]], [15, 26, 32, [30, 31]], [11, 34, 40, [36, 37]]],
    salles: [
      { nom: 'La roseraie', x: 1, y: 1, w: 8, h: 10, sol: '#7fa85a', style: 'herbe', obj: [2, 38, 3] },
      { nom: 'Le potager', x: 1, y: 12, w: 8, h: 11, sol: '#8a7a4a', style: 'gravier', obj: [22, 2, 36] },
      { nom: 'Les nains', x: 10, y: 1, w: 7, h: 6, sol: '#86ad5e', style: 'herbe', obj: [36, 6, 38] },
      { nom: 'La serre', x: 10, y: 8, w: 7, h: 8, sol: '#9ab870', style: 'dalles', obj: [2, 2, 27] },
      { nom: 'La balançoire', x: 10, y: 17, w: 7, h: 6, sol: '#7fa85a', style: 'herbe', obj: [8, 38, 9] },
      { nom: 'Le kiosque', x: 18, y: 1, w: 7, h: 11, sol: '#c9a878', style: 'planches', obj: [5, 0, 30] },
      { nom: 'Le compost', x: 18, y: 13, w: 7, h: 10, sol: '#8a6f45', style: 'gravier', obj: [37, 4, 36] },
      { nom: 'Les papillons', x: 26, y: 1, w: 7, h: 7, sol: '#8cb266', style: 'herbe', obj: [2, 38, 2] },
      { nom: 'La mare', x: 26, y: 9, w: 7, h: 6, sol: '#7aa08a', style: 'gravier', obj: [2, 37, 19] },
      { nom: 'Les champignons', x: 26, y: 16, w: 7, h: 7, sol: '#6f9a55', style: 'herbe', obj: [36, 36, 37] },
      { nom: 'L’allée des bustes', x: 34, y: 1, w: 7, h: 10, sol: '#c4b48a', style: 'dalles', obj: [12, 30, 38] },
      { nom: 'Le verger', x: 34, y: 12, w: 7, h: 11, sol: '#86a856', style: 'herbe', obj: [22, 37, 38] }],
    centre: { x: 42, y: 1, w: 11, h: 22, style: 'herbe' } },
  { nom: 'Les toits de minuit', secrete: 'h', bout: true, style: 'dessin', genre: 'Toits de la ville', large: 54, duree: 90, cache: 5, consigne: 'Passe de toit en toit. L’horloge ferme ses portes à minuit.', nuit: '', mur: ['#5a4a72', '#e8a05a', '#3a2f52'], sol: ['#6f6488', '#625879'], hall: [31, 54, 2, 4], grands: ['armoire', 'colonnes'], densite: .9,
    V: [[9, 1, 22, [2, 3, 10, 11, 18, 19]], [17, 1, 22, [6, 7, 20, 21]], [25, 1, 22, [3, 4, 14, 15]], [33, 1, 22, [8, 9, 19, 20]], [41, 1, 22, [2, 3, 12, 13, 20, 21]]],
    Z: [[7, 1, 8, [5, 6]], [14, 1, 8, [2, 3]], [13, 10, 16, [14, 15]], [9, 18, 24, [19, 20]], [17, 18, 24, [22, 23]], [12, 26, 32, [30, 31]], [6, 34, 40, [38, 39]], [15, 34, 40, [35, 36]]],
    salles: [
      { nom: 'La lucarne', x: 1, y: 1, w: 8, h: 6, sol: '#7a6e96', style: 'planches', obj: [1, 4, 54] },
      { nom: 'Le pigeonnier', x: 1, y: 8, w: 8, h: 6, sol: '#84769c', style: 'planches', obj: [22, 4, 19] },
      { nom: 'La corde à linge', x: 1, y: 15, w: 8, h: 8, sol: '#6f6488', style: 'dalles', obj: [22, 7, 0] },
      { nom: 'Le toit en pente', x: 10, y: 1, w: 7, h: 12, sol: '#a8604a', style: 'rayures', obj: [2, 31, 4] },
      { nom: 'Les antennes', x: 10, y: 14, w: 7, h: 9, sol: '#6a5f84', style: 'dalles', obj: [54, 31, 28] },
      { nom: 'La terrasse', x: 18, y: 1, w: 7, h: 8, sol: '#b08a62', style: 'planches', obj: [56, 2, 0] },
      { nom: 'Le grenier', x: 18, y: 10, w: 7, h: 7, sol: '#8a6a5a', style: 'planches', obj: [4, 6, 5] },
      { nom: 'Les cheminées', x: 18, y: 18, w: 7, h: 5, sol: '#7a4f48', style: 'dalles', obj: [31, 11, 4] },
      { nom: 'Le jardin suspendu', x: 26, y: 1, w: 7, h: 11, sol: '#6f8f62', style: 'herbe', obj: [2, 38, 3] },
      { nom: 'La verrière', x: 26, y: 13, w: 7, h: 10, sol: '#6f86a0', style: 'damier', obj: [54, 2, 1] },
      { nom: 'Le nid', x: 34, y: 1, w: 7, h: 5, sol: '#8f7a5e', style: 'planches', obj: [22, 19, 4] },
      { nom: 'L’observatoire', x: 34, y: 7, w: 7, h: 8, sol: '#5f5a88', style: 'dalles', obj: [54, 41, 54] },
      { nom: 'Le dernier toit', x: 34, y: 16, w: 7, h: 7, sol: '#7f6e98', style: 'planches', obj: [31, 4, 2] }],
    centre: { x: 42, y: 1, w: 11, h: 22, style: 'planches' } },
];

export function hasard(graine) {
  let a = graine >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const idx = (x, y) => y * W + x;

// Une même zone existe en quatre versions : telle quelle, en miroir gauche-droite, haut-bas, ou les deux.
const miroirs = new Map();
function retourner(z, f) {
  if (!f) return z; const cle = z.nom + f; if (miroirs.has(cle)) return miroirs.get(cle);
  const fx = f & 1, fy = f & 2, X = v => fx ? W - 1 - v : v, Y = v => fy ? H - 1 - v : v, R = r => ({ ...r, x: fx ? W - r.x - r.w : r.x, y: fy ? H - r.y - r.h : r.y }), ord = (a, b) => a < b ? [a, b] : [b, a];
  const m = { ...z, V: z.V.map(([x, a, b, p]) => [X(x), ...ord(Y(a), Y(b)), p.map(Y)]), Z: z.Z.map(([y, a, b, p]) => [Y(y), ...ord(X(a), X(b)), p.map(X)]), salles: z.salles.map(R), centre: R(z.centre) };
  if (z.eau) m.eau = z.eau.map(e => ({ ...R(e), ponts: e.ponts.map(X) })); if (z.plein) m.plein = z.plein.map(([x, y, w, h]) => { const r = R({ x, y, w, h }); return [r.x, r.y, r.w, r.h]; });
  if (z.fixes) m.fixes = z.fixes.map(([t, x, y]) => [t, fx ? W - 2 - x : x, Y(y)]);
  miroirs.set(cle, m); return m;
}
function poserMurs(z) {
  const mur = new Uint8Array(W * H), porte = new Uint8Array(W * H), eau = new Uint8Array(W * H);
  for (let x = 0; x < W; x++) mur[idx(x, 0)] = mur[idx(x, H - 1)] = 1;
  for (let y = 0; y < H; y++) mur[idx(0, y)] = mur[idx(W - 1, y)] = 1;
  // Un passage fait toujours deux cases : on ne se coince plus dans une porte.
  const large = (p, a, b) => p.concat(p.filter(v => !p.includes(v - 1) && !p.includes(v + 1)).map(v => v + 1 < b ? v + 1 : v - 1 > a ? v - 1 : v));
  for (const [x, y1, y2, p0] of z.V) { const p = large(p0, y1, y2); for (let y = y1; y <= y2; y++) (p.includes(y) ? porte : mur)[idx(x, y)] = 1; }
  for (const [y, x1, x2, p0] of z.Z) { const p = large(p0, x1, x2); for (let x = x1; x <= x2; x++) (p.includes(x) ? porte : mur)[idx(x, y)] = 1; }
  for (const [x0, y0, w, h] of z.plein || []) for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) mur[idx(x, y)] = 1;
  for (const e of z.eau || []) for (let y = e.y; y < e.y + e.h; y++) for (let x = e.x; x < e.x + e.w; x++) (e.ponts.includes(x) ? porte : eau)[idx(x, y)] = 1;
  return { mur, porte, eau };
}

// graine : le même nombre donne la même carte sur tous les appareils. Le reste de la division choisit la zone.
export function faireMonde(graine) {
  cadrer(ZONES[graine % ZONES.length]); const C = W / 2;
  const zone = retourner(ZONES[graine % ZONES.length], Math.floor(graine / ZONES.length) % 4 & (ZONES[graine % ZONES.length].bout ? 2 : 3)), r = hasard(graine), { mur, porte, eau } = poserMurs(zone);
  const occ = mur.map((v, i) => v | eau[i]);
  // vue : arrête le regard. bloc : arrête les pieds. occ : évité par les robots.
  const m = { graine, zone, mur, eau, porte, vue: mur.slice(), bloc: occ.slice(), occ, petit: new Int16Array(W * H).fill(-1), objets: [] };
  // La grande horloge, au centre de chaque zone.
  const [hx, hy] = zone.bout ? BOUT : [C * T, 12.5 * T]; m.horloge = [hx, hy];
  for (const [x, y] of zone.bout ? [[48, 11], [49, 11], [48, 12], [49, 12]] : [[C - 1, 12], [C, 12]]) m.occ[idx(x, y)] = m.vue[idx(x, y)] = m.bloc[idx(x, y)] = 1;
  m.objets.push({ t: 'horloge', x: hx, y: hy + T / 2, haut: true });

  const presDunePorte = (x, y) => {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (porte[idx(x + dx, y + dy)]) return true;
    return false;
  };
  const relie = () => {
    const d = champ(m, ...(zone.bout ? [45, 12] : [C, 11])); let n = 0, libre = 0;
    for (let i = 0; i < W * H; i++) { if (!m.occ[i]) { libre++; if (d[i] >= 0) n++; } }
    return n === libre;
  };
  // Un meuble se colle à un mur ou laisse au moins deux cases : jamais de passage étroit entre deux obstacles.
  const serre = cases => cases.some(([x, y]) => {
    const pris = (a, b) => a < 0 || b < 0 || a >= W || b >= H || m.occ[idx(a, b)] === 1, meuble = (a, b) => pris(a, b) && !mur[idx(a, b)];
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!cases.some(([u, v]) => u === x + a && v === y + b) && !pris(x + a, y + b) && pris(x + 2 * a, y + 2 * b)) return true;
    return [[1, 1], [1, -1], [-1, 1], [-1, -1]].some(([a, b]) => meuble(x + a, y + b) && !cases.some(([u, v]) => Math.abs(u - x - a) + Math.abs(v - y - b) === 0));
  });
  const poser = (cases, objet, fixe) => {
    if (!fixe && serre(cases)) return false;
    if (cases.some(([x, y]) => m.occ[idx(x, y)] || presDunePorte(x, y) || (zone.bout ? (x > 43 && y > 6 && y < 17) || (x < 9 && y > 7 && y < 16) : y === 11 && x > C - 3 && x < C + 2))) return false;
    cases.forEach(([x, y]) => { m.occ[idx(x, y)] = 1; });
    if (!relie()) { cases.forEach(([x, y]) => { m.occ[idx(x, y)] = 0; }); return false; }
    if (objet.haut) cases.forEach(([x, y]) => { m.vue[idx(x, y)] = m.bloc[idx(x, y)] = 1; });
    else m.petit[idx(cases[0][0], cases[0][1])] = OBJETS.indexOf(objet.t);
    m.objets.push(objet); return true;
  };
  // Les meubles à place fixe, puis les rangées : le même objet tous les deux pas, tourné vers l'ardoise.
  for (const [t, x, y] of zone.fixes || []) if (r() < .6) poser([[x, y], [x + 1, y]], { t, x: (x + 1) * T, y: (y + 1) * T, haut: true }, true);
  for (const s of zone.salles) if (s.rang) { const nord = s.y < 12; for (let y = nord ? s.y + 2 : s.y + s.h - 3; nord ? y < s.y + s.h - 1 : y > s.y; y += nord ? 2 : -2) for (let x = s.x + 1; x < s.x + s.w - 1; x += 3) if (r() < .9) poser([[x, y]], { t: s.rang, x: (x + .5) * T, y: (y + .5) * T, tourne: nord ? 0 : Math.PI }, true); }
  for (const s of [...zone.salles, { ...zone.centre, obj: zone.hall }]) {
    const aire = s.w * s.h * (s.densite || zone.densite || 1), GR = s.grands || zone.grands; let grands = s.nb ?? (s.rang ? 1 : Math.round(aire / 32)), petits = s.rang ? 3 : Math.round(aire / 11.5);
    for (let e = 0; e < 60 && grands; e++) {
      const x = s.x + 1 + Math.floor(r() * (s.w - 3)), y = s.y + 1 + Math.floor(r() * (s.h - 2));
      if (poser([[x, y], [x + 1, y]], { t: GR[r() < .5 ? 0 : 1], x: (x + 1) * T, y: (y + 1) * T, haut: true })) grands--;
    }
    for (let e = 0; e < 120 && petits; e++) {
      const x = s.x + Math.floor(r() * s.w), y = s.y + Math.floor(r() * s.h);
      const t = OBJETS[s.obj[Math.floor(r() * s.obj.length)]];
      if (poser([[x, y]], { t, x: (x + .5) * T, y: (y + .5) * T })) petits--;
    }
  }
  return m;
}

// Change un petit meuble de case. Une case d'arrivée doit être dégagée tout autour : aucun passage ne se bouche.
export function bougerMeuble(m, i, cx, cy) { const o = m.objets[i]; if (!o || o.haut || cx < 1 || cy < 1 || cx > W - 2 || cy > H - 2) return; const b = idx(cx, cy); if (!o.pris) prendreMeuble(m, i); o.pris = false; o.secoue = .3; m.petit[b] = OBJETS.indexOf(o.t); m.occ[b] = 1; o.x = (cx + .5) * T; o.y = (cy + .5) * T; }
// Un fantôme l'emporte : le meuble quitte la map jusqu'à ce qu'il soit reposé.
export function prendreMeuble(m, i) { const o = m.objets[i]; if (!o || o.haut || o.pris) return; const a = idx(Math.floor(o.x / T), Math.floor(o.y / T)); m.petit[a] = -1; m.occ[a] = 0; o.pris = true; o.secoue = .01; o.x = o.y = -9000; }
// Peut-on poser un meuble ici ? Jamais dans un passage, et il ne doit enfermer personne.
export function peutPoser(m, cx, cy) {
  if (cx < 1 || cy < 1 || cx > W - 2 || cy > H - 2) return false; const i = idx(cx, cy); if (m.occ[i]) return false; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (m.porte[idx(cx + a, cy + b)]) return false;
  const n = [i - 1, i + 1, i - W, i + W].filter(k => !m.occ[k]); if (!n.length) return false; m.occ[i] = 1; const d = champ(m, n[0] % W, Math.floor(n[0] / W)); m.occ[i] = 0; let ok = true; for (let k = 0; k < W * H && ok; k++) if (k !== i && !m.occ[k] && d[k] < 0) ok = false; return ok;
}
export function caseDegagee(m, r) { for (let e = 0; e < 200; e++) { const x = 1 + Math.floor(r() * (W - 2)), y = 1 + Math.floor(r() * (H - 2)); let ok = !m.porte[idx(x, y)]; for (let b = -1; b <= 1 && ok; b++) for (let a = -1; a <= 1; a++) if (m.occ[idx(x + a, y + b)]) ok = false; if (ok) return [x, y]; } return null; }

// Distances en cases depuis (cx, cy). -1 : inaccessible.
export function champ(m, cx, cy) {
  const d = new Int16Array(W * H).fill(-1), file = [idx(cx, cy)];
  d[file[0]] = 0;
  for (let k = 0; k < file.length; k++) {
    const i = file[k];
    for (const j of [i - 1, i + 1, i - W, i + W]) if (j >= 0 && j < W * H && d[j] < 0 && !m.occ[j]) { d[j] = d[i] + 1; file.push(j); }
  }
  return d;
}

// Largeur d'un personnage et d'un petit meuble. modeles.js ramène les meubles à cette taille : ce qu'on voit est ce qu'on touche.
export const RAYON = 13, MEUBLE = 14.5;
const hors = (x, y) => x < 0 || y < 0 || x >= W || y >= H;
const dur = (m, x, y) => hors(x, y) || m.vue[idx(x, y)], ferme = (m, x, y) => hors(x, y) || m.bloc[idx(x, y)];

// Déplace un rond en glissant contre les obstacles.
export function deplacer(m, x, y, dx, dy) {
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 8));
  for (let k = 0; k < n; k++) {
    x += dx / n; y += dy / n;
    for (let passe = 0; passe < 2; passe++) {
      const cx = Math.floor(x / T), cy = Math.floor(y / T);
      for (let j = cy - 1; j <= cy + 1; j++) for (let i = cx - 1; i <= cx + 1; i++) {
        let px, py, r = RAYON;
        if (ferme(m, i, j)) { px = Math.max(i * T, Math.min(x, (i + 1) * T)); py = Math.max(j * T, Math.min(y, (j + 1) * T)); }
        else if (m.petit[idx(i, j)] >= 0) { px = (i + .5) * T; py = (j + .5) * T; r = RAYON + MEUBLE; }
        else continue;
        const ex = x - px, ey = y - py, d = Math.hypot(ex, ey);
        if (d < r && d > 1e-6) { x = px + ex / d * r; y = py + ey / d * r; }
        else if (d <= 1e-6) y += r;
      }
    }
  }
  return [x, y];
}
// Marcher : si un obstacle arrête presque net, on le contourne du côté le plus dégagé.
export function marcher(m, x, y, dx, dy) {
  const [a, b] = deplacer(m, x, y, dx, dy), pas = Math.hypot(dx, dy);
  if (pas < .01 || ((a - x) * dx + (b - y) * dy) / pas > pas * .45 || Math.hypot(a - x, b - y) > pas * .6) return [a, b];
  let mieux = [a, b], score = .25 * pas;
  for (const c of [.9, -.9, 1.35, -1.35]) {
    const vx = dx * Math.cos(c) - dy * Math.sin(c), vy = dx * Math.sin(c) + dy * Math.cos(c);
    // On regarde un peu plus loin : contourner n'a d'intérêt que si le passage s'ouvre ensuite.
    const [p, q] = deplacer(m, x, y, vx, vy), k = 26 / pas, [u, v] = deplacer(m, x, y, vx * k, vy * k), [e, f] = deplacer(m, u, v, dx * k, dy * k);
    const gain = ((e - x) * dx + (f - y) * dy) / pas / k * .5 - Math.abs(c) * .02;
    if (gain > score && Math.hypot(p - x, q - y) > pas * .5) { score = gain; mieux = [p, q]; }
  }
  return mieux;
}
export function libre(m, x, y) {
  if (x < T + RAYON || y < T + RAYON || x > LARG - T - RAYON || y > HAUT - T - RAYON) return false;
  const [a, b] = deplacer(m, x, y, 0, 0);
  return Math.hypot(a - x, b - y) < .01;
}

// Distance jusqu'au premier mur ou grand meuble dans une direction.
export function rayon(m, x, y, a, max) {
  const dx = Math.cos(a), dy = Math.sin(a);
  let i = Math.floor(x / T), j = Math.floor(y / T);
  const si = dx > 0 ? 1 : -1, sj = dy > 0 ? 1 : -1;
  const pi = Math.abs(T / dx), pj = Math.abs(T / dy);
  let ti = dx ? ((dx > 0 ? (i + 1) * T - x : x - i * T) / Math.abs(dx)) : Infinity;
  let tj = dy ? ((dy > 0 ? (j + 1) * T - y : y - j * T) / Math.abs(dy)) : Infinity;
  for (;;) {
    let t;
    if (ti < tj) { t = ti; ti += pi; i += si; } else { t = tj; tj += pj; j += sj; }
    if (t >= max) return max;
    if (dur(m, i, j)) return t;
  }
}
export function voit(m, x, y, x2, y2) {
  const d = Math.hypot(x2 - x, y2 - y);
  return d < 1 || rayon(m, x, y, Math.atan2(y2 - y, x2 - x), d) >= d - .01;
}
export const ecart = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

// Ce que voit un joueur : la lampe du chasseur, ou la pénombre autour de la proie.
export const VUE = { cone: 390, demi: .66, pres: 84, proie: 300 };
export function dansLaVue(m, j, chasse, x, y) {
  const d = Math.hypot(x - j.x, y - j.y);
  if (chasse ? (d > VUE.cone || (d > VUE.pres && ecart(Math.atan2(y - j.y, x - j.x), j.dir) > VUE.demi)) : d > VUE.proie) return false;
  return voit(m, j.x, j.y, x, y);
}
