// Tout ce qui s'achète avec les pièces du jeu. 0 : gratuit pour tout le monde.
// Les tenues et les skins suivent l'ordre de TENUES et PERSOS (regles.js).
export const PRIX_TENUES = [0, 100, 0, 0, 150, 50, 200, 0, 70, 120, 170, 220, 80, 140, 240, 270];
export const PRIX_SKINS = [0, 0, 0, 0, 0, 0, 0, 0, 135, 175, 215, 255, 295];
// Les bruits : la catégorie est prête, la liste est vide en attendant ceux de Tim et Iwan.
// Pour en ajouter un : { nom, prix, mot (affiché en jeu), texte } ici, et le son dans son.js sous le nom cri0, cri1… (16 au plus).
export const REPOS_CRI = 8;
export const CRIS = [];
// Chaque pack a son prix. Si on possède déjà une partie du contenu, on paye moins, en proportion. T : une tenue pour TOUS les skins, e : emote, c : bruit, s : skin, avec le numéro.
// La tenue pour tous compte comme deux fois son prix normal.
export const POUR_TOUS = 2;
export const PACKS = [
  { nom: 'Pack Frisson', prix: 350, texte: 'Le vampire, avec de quoi se moquer.', dans: ['T10', 'e3', 'e4'] },
  { nom: 'Pack Far West', prix: 200, texte: 'Le cow-boy qui n’a même pas transpiré.', dans: ['T9', 'e8'] },
  { nom: 'Pack Grande bouffe', prix: 100, texte: 'Le cuistot, et la sieste d’après.', dans: ['T8', 'e5'] },
  { nom: 'Pack Abysses', prix: 250, texte: 'Octave la pieuvre, dans son élément.', dans: ['s8', 'e2', 'e1'] }];
