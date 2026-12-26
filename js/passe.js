// Le Pass des Nuits : 100 niveaux, cinq par page. Rangée du bas : gratuite. Rangée du haut : pour les Gongs, fermée tant qu'on ne peut pas en acheter.
export const NIVEAUX_MAX = 100, PAR_PAGE = 5, XP_NIVEAU = 50;
export const XP = { manche: 10, survie: 10, prise: 5, partie: 20 };
// Les gros lots, un tous les dix niveaux. T : tenue pour tous les skins, e : emote, s : skin. Tout le reste : des pièces (P).
const LOTS = { 10: 'e6', 20: 'T5', 30: 'e8', 40: 'T12', 50: 's8', 60: 'e2', 70: 'T9', 80: 'e4', 90: 'T10', 100: 's12' };
export const lot = n => LOTS[n] || (n % 5 ? 'P5' : 'P10');
export const niveauDe = xp => Math.min(NIVEAUX_MAX, Math.floor(xp / XP_NIVEAU));
