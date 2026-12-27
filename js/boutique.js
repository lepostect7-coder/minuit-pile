// Tout ce qui s'achète avec les pièces du jeu. 0 : gratuit pour tout le monde. null : introuvable en boutique, seulement dans le Pass des Nuits.
// Les tenues et les skins suivent l'ordre de TENUES et PERSOS (regles.js).
// Que des multiples de 10 : la moitié d'une somme tombe toujours juste.
export const PRIX_TENUES = [0, 100, 0, 0, 150, 50, 200, 0, 70, 120, 170, 220, 80, 140, 240, 270, ...Array(21).fill(null), 180, 200, 160, 230, 210, 260];
// Les raretés. p : prix en pièces, g : prix en Gongs, k : la couleur. Plus rare veut dire plus travaillé, jamais plus fort.
export const RARETES = [{ nom: 'Commun', p: 400, g: 200, k: '#8fb8a8' }, { nom: 'Épique', p: 600, g: 350, k: '#a86bff' }, { nom: 'Mythique', p: 900, g: 500, k: '#ff5f7a' }, { nom: 'Légendaire', p: 1300, g: 700, k: '#ffc93c' }, { nom: 'Ultra nuit', p: null, g: 1000, k: '#4fe0ff' }];
export const RARETE = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 3, 2, 4, 2, 2, 0, 0, 1, 1, 1, 2, 3, 3, 4, 4, 3, 3, 2, 2];
// Les skins qui ne se vendent qu'en Gongs, tout le temps en boutique. Ils sortent aussi des packs surprise.
export const SKINS_GONGS = [26, 27, 28, 29, 30, 31];
export const PRIX_SKINS = RARETE.map((r, i) => i < 8 ? 0 : i > 12 && i < 16 || SKINS_GONGS.includes(i) ? null : RARETES[r].p);
// 1000 Gongs vaudront 10 €. Une pièce vaut environ un demi-Gong.
export const enGongs = p => Math.max(30, Math.round(p / 20) * 10);
export const GONGS_SKINS = RARETE.map((r, i) => i < 8 ? 0 : i > 12 && i < 16 ? null : RARETES[r].g);
// --- Les packs surprise : un skin au hasard, en pièces seulement. chances : de commun à ultra nuit, sur 100.
export const SURPRISES_PACKS = [{ nom: 'Pack Minuit', prix: 500, chances: [80, 12, 5, 2, 1], texte: 'Un skin au hasard.' }, { nom: 'Pack Pleine lune', prix: 1000, chances: [40, 35, 15, 7, 3], texte: 'Un skin au hasard, avec trois fois plus de chances de tomber sur du rare.' }];
export const DOUBLON = 100, GARANTI = 50;
// Le tirage. a : le skin est-il déjà à moi. sans : packs ouverts depuis la dernière ultra nuit. On donne d'abord ce qui manque ; quand toute une rareté est à moi, c'est un doublon.
export function tirerPack(n, a, sans, hasard = Math.random) {
  let r = 4; if (sans + 1 < GARANTI) { let h = hasard() * 100; const c = SURPRISES_PACKS[n].chances; for (r = 0; r < 4 && h >= c[r]; r++) h -= c[r]; }
  const l = RARETE.map((q, i) => i).filter(i => RARETE[i] === r && i > 7 && GONGS_SKINS[i]), m = l.filter(i => !a(i)), x = m.length ? m : l; return { skin: x[Math.floor(hasard() * x.length)], rarete: r, doublon: !m.length };
}
// Les bruits : la catégorie est prête, la liste est vide en attendant ceux de Tim et Iwan.
// Pour en ajouter un : { nom, prix, mot (affiché en jeu), texte } ici, et le son dans son.js sous le nom cri0, cri1… (16 au plus).
export const REPOS_CRI = 8;
export const CRIS = [];
// --- Les packs du jour : quatre nouveaux chaque jour à minuit, les mêmes pour tout le monde. Prix : la somme du contenu, divisée par 2.
// T : une tenue pour TOUS les skins, e : emote, s : skin, avec le numéro. Le nom du pack vient de la tenue.
const THEMES = {
  1: ['Pack Royal', 'La couronne, et le mépris qui va avec.'], 4: ['Pack Décollage', 'Pour finir loin des autres.'], 5: ['Pack Bouh', 'Un drap, deux trous, beaucoup d’effet.'],
  6: ['Pack Lingot', 'Ça brille. Pour se cacher, c’est raté.'], 8: ['Pack Grande bouffe', 'Le cuistot et son dessert.'], 9: ['Pack Far West', 'Cette map est trop petite pour nous deux.'],
  10: ['Pack Frisson', 'Il ne sort que la nuit. Ça tombe bien.'], 11: ['Pack Boulon', 'Mis à jour ce matin. Toujours aussi bizarre.'], 12: ['Pack Miel', 'Ça pique un peu.'],
  13: ['Pack Enquête', 'Il a tout compris. Sauf où tu es.'], 14: ['Pack Armure', 'Très discret. À part le bruit.'], 15: ['Pack Pyramide', 'Trois mille ans, et toujours du style.'],
  37: ['Pack Platines', 'Trop fort pour se cacher.'], 38: ['Pack Apnée', 'Retiens ton souffle. Non, encore.'], 39: ['Pack Potager', 'Il cultive l’art de disparaître.'], 40: ['Pack Uppercut', 'Ça va faire bizarre demain matin.'], 41: ['Pack Dernier train', 'Le retard est de votre faute.'], 42: ['Pack Bandelettes', 'Ne tire pas sur le fil.'] };
// Le numéro du jour, à l'heure de l'appareil : il change à minuit pile.
export const jourDe = (d = new Date()) => Math.max(0, Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2026, 11, 26)) / 864e5));
// Le hasard du jour : tiré de la date, donc imprévisible d'un jour à l'autre, mais identique pour tous les joueurs.
export const hasardDuJour = graine => { let g = graine * 2654435761 >>> 0; return () => { g = g + 0x6d2b79f5 >>> 0; let x = Math.imul(g ^ g >>> 15, 1 | g); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; };
// Les cinq skins en boutique aujourd'hui, tirés au hasard. Aucun de la veille.
export const SKINS_PAR_JOUR = 5;
export function skinsDuJour(jour) {
  const S = PRIX_SKINS.map((p, i) => i).filter(i => PRIX_SKINS[i]); let l = [];
  for (let j = 0; j <= jour; j++) { const h = hasardDuJour(7919 * (j + 1)), hier = l; l = S.filter(i => !hier.includes(i)).map(i => [h(), i]).sort((a, b) => a[0] - b[0]).slice(0, SKINS_PAR_JOUR).map(q => q[1]); }
  return l.sort((a, b) => PRIX_SKINS[a] - PRIX_SKINS[b]);
}
// Les tenues du jour : chacune pour un seul skin, tiré au hasard. Au moins quatre pour les skins que tout le monde a.
export const TENUES_PAR_JOUR = 8;
export function tenuesDuJour(jour) {
  const h = hasardDuJour(32452843 + jour * 17), mele = l => l.map(i => [h(), i]).sort((a, b) => a[0] - b[0]).map(q => q[1]), T = mele(PRIX_TENUES.map((p, t) => t).filter(t => PRIX_TENUES[t])), base = mele([0, 1, 2, 3, 4, 5, 6, 7]), autres = mele(PRIX_SKINS.map((p, i) => i).filter(i => i > 7));
  return [...base.slice(0, 5), ...autres.slice(0, 3)].map((p, n) => p * 64 + T[n]).sort((a, b) => PRIX_TENUES[a & 63] - PRIX_TENUES[b & 63]);
}
export function packsDuJour(jour, prixEmotes) {
  const payants = l => l.map((p, i) => i).filter(i => l[i]), T = payants(PRIX_TENUES), S = payants(PRIX_SKINS), E = payants(prixEmotes); let t = [], e = [], k = [];
  // On rejoue la suite depuis le premier jour : ce qui était là hier passe après le reste, donc les packs changent vraiment.
  for (let j = 0; j <= jour; j++) {
    const r = hasardDuJour(j + 1);
    const tirer = (l, hier, n) => { const m = l.map(i => [hier.includes(i) ? 1 : 0, r(), i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); return m.slice(0, n).map(q => q[2]); };
    t = tirer(T, t, 4); e = tirer(E, e, 5); k = tirer(S, k, 1);
  }
  // Le skin qui pose pour chaque pack : n'importe lequel, au hasard, et quatre différents. Celui qui est dans un pack pose pour lui.
  const h = hasardDuJour(104729 * (jour + 1)), pose = PRIX_SKINS.map((p, i) => i).filter(i => i !== k[0]).map(i => [h(), i]).sort((a, b) => a[0] - b[0]).slice(0, 3).map(q => q[1]); pose.push(k[0]);
  return [['T' + t[0], 'e' + e[0]], ['T' + t[1], 'e' + e[1]], ['T' + t[2], 'e' + e[2], 'e' + e[3]], ['s' + k[0], 'T' + t[3], 'e' + e[4]]].map((dans, i) => ({ nom: THEMES[t[i]][0], texte: THEMES[t[i]][1], dans, pose: pose[i] }));
}
