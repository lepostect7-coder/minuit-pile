// Tout ce qui s'achète avec les pièces du jeu. 0 : gratuit pour tout le monde. null : introuvable en boutique, seulement dans le Pass des Nuits.
// Les tenues et les skins suivent l'ordre de TENUES et PERSOS (regles.js).
// Que des multiples de 10 : la moitié d'une somme tombe toujours juste.
import { apresSaison } from './saison.js';
import { RARETE2 } from './persos2.js';
import { BANNIERES } from './presentation.js';
import { SURNOMS } from './surnoms.js';
// Une tenue pour un skin : un seul numéro, skin * HAB + tenue. 128 tenues possibles.
export const HAB = 128;
const PRIX_BASE = [0, 100, 0, 0, 150, 50, 200, 0, 70, 120, 170, 220, 80, 140, 240, 270, ...Array(21).fill(null), 180, 200, 160, 230, 210, 260, 250, 130, 190, 220, 280, 240, 210, 270, 150, 170, null, 60, 80, 90, 70, 100, 120, 160, 150, 140, 130, 180, 200, 210, 190, 220, 260, 270, 250, 280, 290, 500, 480, 450, 460, 500, ...Array(10).fill(null), 70, 80, 60, 90, 100, 130, 120, 150, 140, 160, 200, 220, 190, 180, 210, 260, 280, 290, 270, 250, 500, 480, 490, 460, 470, null];
// Les tenues du Pass, saison 1 : en boutique une fois la saison finie. Celles de l'après-pass (24 à 33, 79 à 88) : jamais.
// La dernière tenue ne se vend jamais : il faut trouver les six morceaux de l'horloge.
export const TENUE_ECLATS = 114;
const TENUES_PASS = { 16: 220, 17: 220, 18: 220, 19: 220, 20: 280, 21: 280, 22: 280, 23: 280, 34: 450, 35: 450, 36: 500, 53: 500 };
export const PRIX_TENUES = PRIX_BASE.map((p, t) => t in TENUES_PASS ? apresSaison(1, TENUES_PASS[t]) : p);
// Les raretés. p : prix en pièces, g : prix en Gongs, k : la couleur. Plus rare veut dire plus travaillé, jamais plus fort.
export const RARETES = [{ nom: 'Commun', p: 150, g: 100, k: '#8fb8a8' }, { nom: 'Épique', p: 250, g: 250, k: '#a86bff' }, { nom: 'Mythique', p: 500, g: 500, k: '#ff5f7a' }, { nom: 'Légendaire', p: 1000, g: 900, k: '#ffc93c' }, { nom: 'Ultra nuit', p: 2000, g: 1500, k: '#4fe0ff' }];
export const RARETE = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 3, 2, 4, 2, 2, 0, 0, 1, 1, 1, 2, 3, 3, 4, 4, 3, 3, 2, 2, ...RARETE2];
// La rareté des tenues vient de leur prix. Celles du Pass ont la leur : rangée des Gongs, variantes de lune, puis celles données dès l'achat.
const RARETE_PASS = t => t < 24 ? 2 : t < 34 ? 3 : 4;
export const RARETE_T = PRIX_BASE.map((p, t) => p === null ? RARETE_PASS(t) : p <= 100 ? 0 : p <= 160 ? 1 : p <= 220 ? 2 : p <= 290 ? 3 : 4);
export const PRIX_SKINS = RARETE.map((r, i) => i < 8 ? 0 : i > 12 && i < 16 ? apresSaison(1, RARETES[r].p) : RARETES[r].p);
// 1000 Gongs vaudront 10 €. Une pièce vaut environ un demi-Gong.
export const enGongs = p => Math.max(30, Math.round(p / 20) * 10);
export const GONGS_SKINS = RARETE.map((r, i) => i < 8 ? 0 : i > 12 && i < 16 ? apresSaison(1, RARETES[r].g) : RARETES[r].g);
// --- Les roues à plusieurs cadeaux (SURPRISES_PACKS, « packs surprise » dans le code), en tickets seulement (prix : combien). Chances sur 100, pour chaque cadeau. bans et skins : de commun à ultra nuit. parts : tenue, cinématique, surnom. gains : [code, chance].
// La règle : à rareté égale, une bannière sort toujours plus souvent qu'un skin (2 points de plus pour les communs).
export const SURPRISES_PACKS = [
  { nom: 'Roue Pleine lune', prix: 5, cadeaux: 2, bans: [6.5, 4, 2.5, 1.2, .8], skins: [4.5, 2, 1, .35, .15], parts: [7, 5, 8], gains: [['P100', 14], ['P150', 16], ['P200', 12], ['P300', 5], ['G20', 7], ['G40', 3]] },
  { nom: 'Roue des lunes', prix: 10, cadeaux: 4, bans: [9, 6, 3.6, 1.9, 1.2], skins: [7, 4, 2, .9, .4], parts: [11, 8, 10], gains: [['P100', 6], ['P150', 7], ['P200', 8], ['P400', 4], ['G30', 7], ['G60', 3]] }];
export const GARANTI = 50, DOUBLES = { t: 50, v: 80, n: 40 }, doubleSkin = i => Math.ceil((PRIX_SKINS[i] || 0) / 20) * 10, doubleBan = i => Math.ceil(BANNIERES[i].p / 20) * 10;
// Un cadeau de pack. manque : ce que le joueur n'a pas encore, par sorte ({ b, t, v, n, s }). On donne d'abord ça. Plus rien dans la sorte : des pièces, la moitié du prix.
export function tirerCadeau(n, manque, ultra = false, hasard = Math.random) {
  const q = SURPRISES_PACKS[n], un = l => l[Math.floor(hasard() * l.length)]; let h = hasard() * 100;
  const skin = r => { const l = RARETE.map((x, i) => i).filter(i => RARETE[i] === r && PRIX_SKINS[i]), m = l.filter(i => manque.s.includes(i)); return m.length ? 's' + un(m) : 'P' + doubleSkin(l[0]); };
  if (ultra) return skin(4);
  for (let r = 0; r < 5; r++) { if (h < q.bans[r]) { const l = BANNIERES.map((b, i) => i).filter(i => BANNIERES[i].r === r), m = l.filter(i => manque.b.includes(i)); return m.length ? 'b' + un(m) : 'P' + doubleBan(l[0]); } h -= q.bans[r]; }
  for (let r = 0; r < 5; r++) { if (h < q.skins[r]) return skin(r); h -= q.skins[r]; }
  for (const [i, c] of ['t', 'v', 'n'].entries()) { if (h < q.parts[i]) return manque[c].length ? c + un(manque[c]) : 'P' + DOUBLES[c]; h -= q.parts[i]; }
  for (const [c, p] of q.gains) { if (h < p) return c; h -= p; } return q.gains[0][0];
}
// Les bruits du bouton : un au hasard à chaque fois, gratuits, seize au plus. mot : affiché en jeu. Le son : sons/cri0.mp3, cri1… au même rang.
export const REPOS_CRI = 8;
export const CRIS = ['HA HA HA', 'HI HI HI', 'HO HO HO', 'OUIIIN', 'SNIF SNIF', 'BOUHOUHOU', 'PROUUUT', 'PRRT', 'CLAP CLAP', 'AAAAH !', 'YOU-HOU !', 'COIN COIN'].map(mot => ({ nom: mot, mot, prix: 0, texte: '' }));
// --- Les tickets Pleine lune. Un gratuit chaque jour. Les autres s'achètent en pièces, jamais en Gongs, et le Pass n'en donne pas.
// Un ticket coûte toujours le même prix, sans limite par jour. On en achète 1, 5 ou 10 d'un coup.
export const PRIX_TICKET = 100, LOTS_TICKETS = [1, 5, 10];
// --- Les packs du jour : quatre nouveaux chaque jour à minuit, les mêmes pour tout le monde. Prix : la somme du contenu, divisée par 2.
// T : une tenue pour TOUS les skins, b : bannière, v : cinématique, s : skin, avec le numéro. Le nom du pack vient de la tenue.
const THEMES = {
  1: ['Pack Royal', 'La couronne, et le mépris qui va avec.'], 4: ['Pack Décollage', 'Pour finir loin des autres.'], 5: ['Pack Bouh', 'Un drap, deux trous, beaucoup d’effet.'],
  6: ['Pack Lingot', 'Ça brille. Pour se cacher, c’est raté.'], 8: ['Pack Grande bouffe', 'Le cuistot et son dessert.'], 9: ['Pack Far West', 'Cette map est trop petite pour nous deux.'],
  10: ['Pack Frisson', 'Il ne sort que la nuit. Ça tombe bien.'], 11: ['Pack Boulon', 'Mis à jour ce matin. Toujours aussi bizarre.'], 12: ['Pack Miel', 'Ça pique un peu.'],
  13: ['Pack Enquête', 'Il a tout compris. Sauf où tu es.'], 14: ['Pack Armure', 'Très discret. À part le bruit.'], 15: ['Pack Pyramide', 'Trois mille ans, et toujours du style.'],
  37: ['Pack Platines', 'Trop fort pour se cacher.'], 38: ['Pack Apnée', 'Retiens ton souffle. Non, encore.'], 39: ['Pack Potager', 'Il cultive l’art de disparaître.'], 40: ['Pack Uppercut', 'Ça va faire bizarre demain matin.'], 41: ['Pack Dernier train', 'Le retard est de votre faute.'], 42: ['Pack Bandelettes', 'Ne tire pas sur le fil.'],
  43: ['Pack Drakkar', 'Il a ramé jusqu’ici. Sois gentil.'], 44: ['Pack Recommandé', 'Tu n’étais pas là. Il a laissé un avis.'], 45: ['Pack Essaim', 'Elles sont mignonnes. De loin.'], 46: ['Pack Planche', 'Le trottoir est à lui.'], 47: ['Pack Arène', 'Pouce en l’air, s’il te plaît.'],
  48: ['Pack Chapiteau', 'Il dompte tout. Sauf les robots.'], 49: ['Pack Sommet', 'Parce que c’était là. Et que c’était haut.'], 50: ['Pack Justice', 'Personne ne sait qui c’est. C’est écrit dessus.'], 51: ['Pack Tarte à la crème', 'Très drôle. Un peu inquiétant.'], 52: ['Pack Atelier', 'Il en met partout. C’est voulu.'],
  54: ['Pack Récré', 'Les devoirs attendront. Longtemps.'], 55: ['Pack Coup franc', 'Il s’entraîne à célébrer. Le reste, bof.'], 56: ['Pack Carte postale', 'Il fait beau. Il a pris 900 photos de son pied.'], 57: ['Pack Chantier', 'Fini la semaine prochaine. Depuis deux ans.'], 58: ['Pack Bouée', 'Le canard sait nager. Lui, on verra.'],
  59: ['Pack Gros poisson', 'Il était grand comme ça. Il a filé.'], 60: ['Pack Abracadabra', 'Le lapin n’a rien signé.'], 61: ['Pack En garde', 'Un pour tous. Surtout pour lui.'], 62: ['Pack Dernier rang', 'Trop bruyant pour gagner. Il s’en fiche.'], 63: ['Pack Terre inconnue', 'Il est perdu. Il appelle ça explorer.'],
  64: ['Pack Dernier tour', 'Freiner, c’est pour les autres.'], 65: ['Pack Labo', 'Ça ne devrait pas exploser. Normalement.'], 66: ['Pack Looping', 'Attache ta ceinture. Il n’y en a pas.'], 67: ['Pack Fausse note', 'Il fait des grands gestes. Ça a l’air de marcher.'], 68: ['Pack Grosses dents', 'Disparu depuis longtemps. Bien caché, donc.'],
  69: ['Pack Petit nuage', 'Très gentil. Enfin, presque.'], 70: ['Pack Dernière heure', 'Il ne vient pas pour toi. Pas encore.'], 71: ['Pack Sous-bois', 'Il parle aux arbres. Ils répondent peu.'], 72: ['Pack Zéro degré', 'Laisse la porte fermée, merci.'], 73: ['Pack Fanfare', 'Tout un orchestre. Un seul cachet.'],
  89: ['Pack Fournil', 'Levé à quatre heures. Il en parle beaucoup.'], 90: ['Pack Trente minutes', 'Livré tiède, mais livré.'], 91: ['Pack Belle étoile', 'Il a oublié les piquets.'], 92: ['Pack Jeu, set', 'La balle était bonne. On ne discute pas.'], 93: ['Pack Chut', 'Tu as trois livres en retard.'],
  94: ['Pack Dans le mille', 'Il visait la cible d’à côté.'], 95: ['Pack Ceinture noire', 'Les planches ont eu peur.'], 96: ['Pack Piste noire', 'Il descend. Il ne sait pas encore comment.'], 97: ['Pack Souriez', 'Tout le monde a les yeux fermés.'], 98: ['Pack Trois boules', 'Fondant. Surtout au soleil.'],
  99: ['Pack Dossier secret', 'Ce pack n’existe pas.'], 100: ['Pack Mise à jour', 'Moitié machine, moitié grincheux.'], 101: ['Pack Fiole', 'Ne bois pas la violette.'], 102: ['Pack Grand Nord', 'Son chapeau l’a regardé en premier.'], 103: ['Pack Rappel', 'Encore une ! Encore une !'],
  104: ['Pack Laurier', 'Il a conquis tout le salon.'], 105: ['Pack Grandes ailes', 'Elle choisit les vainqueurs. Sois poli.'], 106: ['Pack Écailles', 'Le dragon, c’est le petit nom de son chat.'], 107: ['Pack Pression', 'Ça siffle. C’est normal. Enfin, je crois.'], 108: ['Pack Dame de cœur', 'Qu’on lui apporte un miroir.'],
  109: ['Pack Renaissance', 'Il brûle, il revient, il recommence.'], 110: ['Pack Treizième heure', 'En retard ? C’est l’heure qui se trompe.'], 111: ['Pack Fin d’étoile', 'Ça fait beaucoup de lumière pour se cacher.'], 112: ['Pack Grands fonds', 'La mer entière lui doit de l’argent.'], 113: ['Pack Merveille', 'La septième. Il a compté.'],
  74: ['Pack Grand ciel', 'Il a mis la nuit entière sur ses épaules.'], 75: ['Pack Coup de foudre', 'Un parapluie ne servira à rien.'], 76: ['Pack Remontoir', 'Tourne la clé. Recule.'], 77: ['Pack Pleins feux', 'Pour se cacher, c’est la pire idée.'], 78: ['Pack Plein soleil', 'Il est minuit. Il s’en moque.'] };
// Le numéro du jour, à l'heure de l'appareil : il change à minuit pile.
export const jourDe = (d = new Date()) => Math.max(0, Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2026, 11, 26)) / 864e5));
// Le hasard du jour : tiré de la date, donc imprévisible d'un jour à l'autre, mais identique pour tous les joueurs.
export const hasardDuJour = graine => { let g = graine * 2654435761 >>> 0; return () => { g = g + 0x6d2b79f5 >>> 0; let x = Math.imul(g ^ g >>> 15, 1 | g); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; };
// Les huit skins en boutique aujourd'hui : un de chaque rareté, et trois au hasard. Aucun de la veille.
export const SKINS_PAR_JOUR = 8;
export function skinsDuJour(jour) {
  const S = PRIX_SKINS.map((p, i) => i).filter(i => PRIX_SKINS[i]); let l = [];
  for (let j = Math.max(0, jour - 40); j <= jour; j++) { const h = hasardDuJour(7919 * (j + 1)), hier = l, m = S.map(i => [hier.includes(i) ? 1 : 0, h(), i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(q => q[2]); l = [0, 1, 2, 3, 4].map(r => m.find(i => RARETE[i] === r)); l.push(...m.filter(i => !l.includes(i)).slice(0, SKINS_PAR_JOUR - 5)); }
  return l.sort((a, b) => PRIX_SKINS[a] - PRIX_SKINS[b] || a - b);
}
// Les tenues du jour : chacune pour un seul skin, tiré au hasard. Au moins quatre pour les skins que tout le monde a.
export const TENUES_PAR_JOUR = 8;
export function tenuesDuJour(jour) {
  const h = hasardDuJour(32452843 + jour * 17), mele = l => l.map(i => [h(), i]).sort((a, b) => a[0] - b[0]).map(q => q[1]), T = mele(PRIX_TENUES.map((p, t) => t).filter(t => PRIX_TENUES[t])), base = mele([0, 1, 2, 3, 4, 5, 6, 7]), autres = mele(PRIX_SKINS.map((p, i) => i).filter(i => i > 7));
  return [...base.slice(0, 5), ...autres.slice(0, 3)].map((p, n) => p * HAB + T[n]).sort((a, b) => PRIX_TENUES[a % HAB] - PRIX_TENUES[b % HAB]);
}
// Les surnoms du jour : deux de chaque rareté, au hasard. Aucun de la veille.
export const SURNOMS_PAR_RARETE = 2;
export function surnomsDuJour(jour) {
  const S = SURNOMS.map((q, i) => i).filter(i => SURNOMS[i].p); let l = [];
  for (let j = Math.max(0, jour - 40); j <= jour; j++) { const h = hasardDuJour(15487469 + j * 31), hier = l, m = S.map(i => [hier.includes(i) ? 1 : 0, h(), i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(q => q[2]); l = [0, 1, 2, 3, 4].flatMap(r => m.filter(i => SURNOMS[i].r === r).slice(0, SURNOMS_PAR_RARETE)); }
  return l;
}
// Au moins trois sortes par pack, et le dernier a un de chaque. n : surnom.
export function packsDuJour(jour, prixBans, prixCins) {
  const payants = l => l.map((p, i) => i).filter(i => l[i]), L = { T: PRIX_TENUES, s: PRIX_SKINS, b: prixBans, v: prixCins, n: SURNOMS.map(q => q.p) }, nb = { T: 4, s: 2, b: 3, v: 2, n: 4 }, k = {}; for (const c in L) { L[c] = payants(L[c]); k[c] = []; }
  // On rejoue la suite depuis le premier jour : ce qui était là hier passe après le reste, donc les packs changent vraiment.
  for (let j = Math.max(0, jour - 60); j <= jour; j++) { const r = hasardDuJour(j + 1); for (const c in L) k[c] = L[c].map(i => [k[c].includes(i) ? 1 : 0, r(), i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, nb[c]).map(q => q[2]); }
  // Le skin qui pose pour chaque pack : n'importe lequel, au hasard, et quatre différents. Celui qui est dans un pack pose pour lui.
  const h = hasardDuJour(104729 * (jour + 1)), pose = PRIX_SKINS.map((p, i) => i).filter(i => !k.s.includes(i)).map(i => [h(), i]).sort((a, b) => a[0] - b[0]).slice(0, 2).map(q => q[1]); pose.push(...k.s);
  return [['T0', 'b0', 'n0'], ['T1', 'v0', 'n1'], ['s0', 'T2', 'b1', 'n2'], ['s1', 'T3', 'b2', 'v1', 'n3']].map((l, i) => ({ nom: THEMES[k.T[i]][0], texte: THEMES[k.T[i]][1], dans: l.map(q => q[0] + k[q[0]][+q[1]]), pose: pose[i] }));
}
