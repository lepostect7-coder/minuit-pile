import { HAB } from './boutique.js';
export { SAISON } from './saison.js';
// Le Pass des Nuits : 100 niveaux, cinq par page. Rangée du bas : gratuite. Rangée du haut : pour les Gongs, fermée tant qu'on ne peut pas en acheter.
export const NIVEAUX_MAX = 100, PAR_PAGE = 5;
// XP gagné. Au plus XP_PARTIE par partie, sauf avec le premium : 1,5 fois plus et pas de limite.
export const XP = { manche: 3, survie: 3, prise: 2, partie: 10 }, XP_PARTIE = 30;
// Chaque niveau demande 1 XP de plus que celui d'avant : 11, 12, 13… 110 pour le centième, et ça continue. En tout 6050 XP pour 100 niveaux :
// 202 parties au maximum d'XP, soit 20 jours à 10 parties par jour. moi.passe.xp compte tout l'XP depuis le début.
export const xpDuNiveau = n => 10 + n, xpPour = n => 10 * n + n * (n + 1) / 2;
// Rangée du bas, gratuite : des tenues de la boutique et des pièces. Rangée du haut, pour les Gongs : des tenues et des skins introuvables ailleurs.
// T : tenue pour tous les skins, s : skin, P : pièces.
// En bas, seulement les cinq tenues les moins chères de la boutique, de 50 à 120 pièces.
const BAS = { 20: 'T5', 40: 'T8', 60: 'T12', 80: 'T1', 100: 'T9' };
const HAUT = { 10: 'T16', 20: 'T17', 30: 'T18', 40: 'T19', 50: 's14', 60: 'T20', 70: 'T21', 80: 'T22', 90: 'T23', 100: 's15' };
// Les bannières (b) et les emotes (e) de la saison : introuvables ailleurs tant qu'elle dure, en boutique après.
const SAISON_BAS = { 30: 'b58', 75: 'b59' }, SAISON_HAUT = { 5: 'b60', 25: 'e14', 35: 'b61', 65: 'b62', 75: 'e15', 95: 'b63' };
// Des tenues pour un skin que tout le monde a, à la place des anciens packs surprise : pas de hasard dans le Pass.
const pourSkin = (p, t) => 't' + (p * HAB + t);
const TENUES_BAS = { 35: pourSkin(0, 61), 70: pourSkin(2, 65) }, TENUES_HAUT = { 15: pourSkin(1, 70), 45: pourSkin(6, 69), 85: pourSkin(5, 72) }, TENUE_PREMIUM = { 3: pourSkin(0, 74) };
export const lot = (n, or = false) => (!or ? TENUES_BAS[n] : or !== 'normal' && TENUE_PREMIUM[n] || TENUES_HAUT[n]) || (or ? SAISON_HAUT : SAISON_BAS)[n] || (or ? HAUT : BAS)[n] || 'P' + (or ? [15, 20, 25, 30] : [10, 5, 10, 15])[(n - 1) % 4];
// Le skin reçu tout de suite avec le Pass des Gongs. Son prix n'est pas décidé, et les Gongs ne sont pas en vente.
export const SKIN_ACHAT = 13;
// Un palier s'achète aussi en Gongs, dans l'ordre. Du niveau n au niveau k, il faut payer tous ceux qu'il y a entre les deux.
// Jusqu'à 100 : 25 Gongs le niveau. Après : 20, donc 100 Gongs pour 5 niveaux, soit une tenue de l'après-pass.
export const PRIX_PALIER = 25, PRIX_APRES = 20, coutPaliers = (n, k) => k <= n ? 0 : (Math.min(k, NIVEAUX_MAX) - Math.min(n, NIVEAUX_MAX)) * PRIX_PALIER + (Math.max(k, NIVEAUX_MAX) - Math.max(n, NIVEAUX_MAX)) * PRIX_APRES;
// Le premium donne ses 10 premiers niveaux dès l'achat.
export const NIVEAUX_OFFERTS = 10;
// Pas de limite : après 100, les niveaux continuent.
export const niveauDe = xp => { let n = Math.max(0, Math.floor((-21 + Math.sqrt(441 + 8 * xp)) / 2)); while (xpPour(n + 1) <= xp) n++; while (n && xpPour(n) > xp) n--; return n; };
// L'après-pass : une tenue du skin principal tous les 5 niveaux, de 105 à 200. Réservé à ceux qui ont le Pass.
const suite = (a, n) => Array.from({ length: n }, (_, i) => a + i);
export const APRES = { skin: 15, niveaux: 5, tenues: [...suite(24, 10), ...suite(79, 10)], nombre: 20 };
export const niveauApres = k => NIVEAUX_MAX + k * APRES.niveaux;
// Avant le 27 décembre au soir : 50 XP par niveau, puis une tenue tous les 100 XP. On garde le niveau atteint, et la part déjà faite du suivant.
export const convertirXp = xp => { const v = xp < 5000 ? xp / 50 : NIVEAUX_MAX + (xp - 5000) / 100 * APRES.niveaux, n = Math.floor(v); return xpPour(n) + Math.floor((v - n) * xpDuNiveau(n + 1)); };
// Les deux versions du Pass. prix : en Gongs, qui se gagnent en jouant. Rien ne se paie en argent réel. direct : les tenues données dès l'achat. bonus : pièces de fin de partie et XP.
export const VERSIONS = { normal: { direct: [34, 35], bonus: 1, pieces: 500, prix: 1000, gongs: { tous: 25, nombre: 175 } }, premium: { direct: [34, 35, 36, 53], bonus: 1.5, pieces: 1000, prix: 1500, gongs: { tous: 5, nombre: 75 } } };
// Les Gongs, en plus du cadeau de la case. Rangée du bas : 200 en tout. Avec celle du haut : 900 (normal) ou 1700 (premium), les deux rangées comprises.
export const GRATUIT = { gongs: { tous: 25, nombre: 50 } };
export const gongsDe = (v, n) => { const g = v === 'gratuit' ? GRATUIT.gongs : VERSIONS[v]?.gongs; return g && n % g.tous === 0 ? g.nombre : 0; };
// Les saisons du Pass. Un skin ou une tenue n'appartient qu'à une seule saison, pour toujours. Nouvelle saison : ajouter une ligne, ne jamais en modifier une vieille.
export const SAISONS = { 1: { skins: [13, 14, 15], tenues: [16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 53, ...suite(79, 10)], bans: [58, 59, 60, 61, 62, 63], emotes: [14, 15] } };
export const saisonDe = skin => +(Object.keys(SAISONS).find(n => SAISONS[n].skins.includes(skin)) || 0);
// Ce qui est dans deux saisons à la fois. Doit toujours rester vide : les tests le vérifient avant chaque mise en ligne.
export const enDouble = (s = SAISONS) => ['skins', 'tenues', 'bans', 'emotes'].flatMap(q => { const l = Object.values(s).flatMap(x => x[q]); return l.filter((v, i) => l.indexOf(v) !== i).map(v => q + ' ' + v); });
