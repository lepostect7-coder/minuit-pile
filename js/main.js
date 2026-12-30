// Relie tout : écrans, commandes, partie, réseau et affichage.
import { dansAppli, SITE, partager, vibrer, brancherAppli } from './appli.js';
import { GUIDE } from './guide.js';
import { Tuto, ETAPES } from './tuto.js';
import { T, W, ZONES, cadrer, bougerMeuble, prendreMeuble, deplacer, faireMonde, marcher, dansLaVue, voit, OBJETS } from './monde.js';
import { traitDe, Partie, POINTS, PERSOS, PRET, FIN, CHASSE, CACHE, recharge, MAX_JOUEURS, TENUES, GADGETS, enfume, vitesse, elan, REVES, SURPRISES, COURANT, lire, RALENTI, SILENCE, TREIZE, TROU, dureeFilm, instant, MANCHES, CEREMONIE, MODES, FUNS, DECOLLE, GARDE, VOL, flotter, guet, pointChute } from './regles.js';
import { SMILEYS, dessinSmiley } from './smileys.js';
import { copierFilm, avecFilm, noter, oublier, moment, cadrage, titre, CHOC } from './ralenti.js';
import { replique as repliquePerso, repliqueRobot } from './repliques.js';
import { retrouver, ranger, enTexte, depuisTexte, remplacer } from './memoire.js';
import { MUSIQUES_HISTOIRE, TITRE_HISTOIRE, DUREE_HISTOIRE, TEXTES, BRUITS_HISTOIRE } from './histoire.js';
import { Robot, NIVEAUX } from './robots.js';
import { EMOTES, GAIN, MANCHES_MINI, PREMIERE, dureeDe } from './emotes.js';
import { NIVEAUX_MAX, PAR_PAGE, XP, XP_PARTIE, xpDuNiveau, xpPour, convertirXp, lot, niveauDe, SKIN_ACHAT, APRES, VERSIONS, SAISON, SAISONS, saisonDe, gongsDe, PRIX_PALIER, PRIX_APRES, coutPaliers, NIVEAUX_OFFERTS, niveauApres } from './passe.js';
import { TENUE_ECLATS, PRIX_TENUES, PRIX_SKINS, GONGS_SKINS, RARETES, RARETE, RARETE_T, HAB, enGongs, SURPRISES_PACKS, PRIX_TICKET, LOTS_TICKETS, DOUBLES, doubleSkin, doubleBan, GARANTI, tirerCadeau, CRIS, REPOS_CRI, packsDuJour, skinsDuJour, tenuesDuJour, surnomsDuJour, jourDe } from './boutique.js';
import { BOUCLIERS_MAX, SERIE_BOUCLIER, feuVide, etatFeu, allumer, RECOMPENSES, FONTE, dessinerSalon, flamme } from './quotidien.js';
import { SURNOMS, surnomDe, couleurSurnom, plaque } from './surnoms.js';
import { creerAmis, lireAmis, propre, joli, amisPossibles } from './amis.js';
import { DEFIS, FAMILLES, BONUS_DEFIS, defisDuJour, EXPLOITS } from './defis.js';
import { ROUE, GROUPES, PARTS_SKINS, PARTS_BANS, casesRoue, tirerRoue, dessinerRoue, lancerRoue } from './roue.js';
import { deroule, bruitages, dessinerPass } from './animpass.js';
import { debutSaison, finSaison, enDate, resteSaison } from './saison.js';
import { chercherCode, propreCode } from './codes.js';
import { dessinerCadeau, OUVRE } from './cadeau.js';
import { attente as delaiRevele, aiguille, dessinerRevele, dessinerTout } from './revele.js';
import { BANNIERES, CINEMATIQUES, banniere, carte } from './presentation.js';
import { refaireSol } from './dessin.js';
import { yeuxNoirs, preparer, ENVOL, taille3D, dessiner3D, alleger, mesure, portrait, photoEmote, filmerEmote, casier3D, victoire3D, dessus, angleVigie, flecheCourant, minuit3D, tonnerre, finNuit, ACTES, placeEcran, histoire3D, finHistoire, ceremonie3D, oublierPhotos } from './scene3d.js';
import { ouvrir, nouveauCode, direct, surClaude } from './reseau.js';
import { dessinerCahier } from './cahier.js';
import * as son from './son.js';

const $ = i => document.getElementById(i), toile = $('toile'), ctx = toile.getContext('2d');
const moi = { nom: '', perso: 0, tenue: 0, cam: 1, zoom: 1.35, zv: 2, dif: 1, bots: 3, mode: 'cache', funs: ['glisse'], eclats: [], pieces: 0, gongs: 0, danses: EMOTES.flatMap((e, i) => e.prix === 0 ? [i] : []), emo: 2, emote: 0, habits: [], portees: [], skins: [], bruits: [], cri: -1, remise: 2, ancien: null, stats: {}, passe: { xp: 0, pris: [], or: false, prisOr: [], apres: [], recu: 0 }, bans: [], ban: 0, cins: [], cin: 0, surs: [], sur: 0, packs: { sans: 0, n: 0 }, feu: feuVide(), jours: { j: -1, p: 0, n: 0 }, amis: lireAmis(null), codes: [], cadeaux: { envois: [], recus: [], vus: [] }, tickets: { n: 0, jour: -1, essai: 0 }, roue: { jour: -1, n: 0, sans: 0, sansU: 0 }, defis: { jour: -1, n: {}, pris: [], bonus: false, zones: [], persos: [], serie: 0 }, base: HAB };
// Une bannière est à moi si elle est gratuite, achetée, ou gagnée par un exploit.
const aMoiSur = i => SURNOMS[i]?.p === 0 || moi.surs.includes(i) || !!SURNOMS[i]?.e && moi.stats[SURNOMS[i].e[0]] >= SURNOMS[i].e[1];
const aMoiBan = i => BANNIERES[i]?.p === 0 || moi.bans.includes(i) || EXPLOITS.some(e => e.ban === i && moi.stats[e.stat] >= e.n), aMoiCin = i => CINEMATIQUES[i]?.p === 0 || moi.cins.includes(i);
const aMoiSkin = i => PRIX_SKINS[i] === 0 || moi.skins.includes(i);
// Une tenue s'achète pour un seul skin. Son numéro : skin * HAB + tenue. `portees` retient la tenue de chaque skin.
const aMoiTenue = (i, p = moi.perso) => i === TENUE_ECLATS ? moi.eclats.length > 5 : PRIX_TENUES[i] === 0 || moi.habits.includes(p * HAB + i);
const mesBruits = () => CRIS.map((c, i) => i).filter(i => !CRIS[i].prix || moi.bruits.includes(i)); 
// Ce que le Pass donne dès l'achat : Nox, et ses tenues pour tous les skins.
const donnerDirect = () => { if (!moi.passe.or) return; if (moi.passe.or === 'premium') moi.passe.xp = Math.max(moi.passe.xp, xpPour(NIVEAUX_OFFERTS)); if (!moi.skins.includes(SKIN_ACHAT)) moi.skins = [...moi.skins, SKIN_ACHAT].sort((a, b) => a - b); for (const t of VERSIONS[moi.passe.or].direct) for (let p = 0; p < PERSOS.length; p++) if (!moi.habits.includes(p * HAB + t)) moi.habits.push(p * HAB + t); moi.habits.sort((a, b) => a - b); }, bonusPass = () => VERSIONS[moi.passe.or]?.bonus || 1;
const estVariante = t => APRES.tenues.includes(t), COMMUNES = TENUES.map((n, t) => t).filter(t => !estVariante(t) && t !== TENUE_ECLATS);
const porter = (p, t) => { moi.perso = p; moi.tenue = aMoiTenue(t, p) ? t : 0; moi.portees[p] = moi.tenue; };
// Les cadeaux. envois : payés, pas encore arrivés (a : le code de l'ami, p : le prix, m : la monnaie, parti : déjà envoyé une fois). recus : à ouvrir. vus : ceux déjà traités, avec la réponse donnée.
function lireCadeaux(g) {
  const L = (l, f, n) => (Array.isArray(l) ? l : []).filter(q => q && typeof q === 'object' && f(q)).slice(0, n), T = (s, n) => String(s || '').slice(0, n), N = v => Math.max(0, Math.min(99999, v | 0)), I = q => typeof q.id === 'string' && q.id.length <= 24;
  return { envois: L(g?.envois, q => I(q) && cadeauBon(q.c), 60).map(q => ({ id: q.id, a: T(q.a, 8), nom: T(q.nom, 10), c: q.c, p: N(q.p), m: ['gongs', 'tickets'].includes(q.m) ? q.m : 'pieces', parti: q.parti ? 1 : 0 })), recus: L(g?.recus, q => I(q) && (cadeauBon(q.c) || /^[PG]\d{1,5}$/.test(q.c)), 60).map(q => ({ id: q.id, de: T(q.de, 16), c: q.c })), vus: L(g?.vus, I, 400).map(q => ({ id: q.id, r: T(q.r, 8) })) };
}
// En plus des objets : p (pack du jour : le jour * 10 + son rang, car les packs changent chaque nuit), x (une grande roue), r (des tours de la roue de minuit).
const packDe = n => packsDuJour(n / 10 | 0, BANNIERES.map(b => b.p), CINEMATIQUES.map(b => b.p))[n % 10], TOURS = [1, 3, 5, 10];
const cadeauBon = c => { if (!/^[stbvnepxr]\d{1,6}$/.test(c)) return false; const i = +c.slice(1); return !!(c[0] === 'p' ? i < 99999 && packDe(i) : c[0] === 'x' ? SURPRISES_PACKS[i] : c[0] === 'r' ? TOURS.includes(i) : c[0] === 's' ? PERSOS[i] && PRIX_SKINS[i] : c[0] === 't' ? PERSOS[i / HAB | 0] && PRIX_TENUES[i % HAB] : c[0] === 'e' ? EMOTES[i]?.prix : (q => q && (q.p || q.g))({ b: BANNIERES, v: CINEMATIQUES, n: SURNOMS }[c[0]][i])); };
const vus = { h: false, a: false }; function chargerMoi(texte) { try {
  const g = JSON.parse(texte || '{}'); if (g.vuH === 2) vus.h = true; /* 2 : la deuxième version de l'histoire. Ceux qui ont vu la première voient celle-ci une fois. */ if (g.vuA) vus.a = true;
  // Remise à zéro demandée par Iwan le 26 décembre : pièces, skins, tenues, emotes et bruits, une seule fois par joueur.
  // Ce qu'il avait reste noté dans `ancien`, sans être utilisé : on peut donc le rendre.
  if (g.remise !== 2) { const { pieces, avant, danses, emotes, habits, tenues, skins, bruits, cris } = g; Object.assign(g, { ancien: { pieces, avant, danses, emotes, habits, tenues, skins, bruits, cris }, pieces: 0, danses: [0], emotes: [], habits: [], tenues: [], skins: [], bruits: [], cris: [] }); }
  { const l = (q, n) => Array.isArray(q) ? [...new Set(q.filter(k => Number.isInteger(k) && k > 0 && k <= n))] : [], q = g.passe || {}; moi.passe = { xp: Math.max(0, Math.min(9999999, q.c3 ? q.xp | 0 : convertirXp(Math.max(0, q.xp | 0)))), c3: true, pris: l(q.pris, NIVEAUX_MAX), or: q.or === true ? 'normal' : VERSIONS[q.or] ? q.or : false, vitrine: q.vitrine === 6 ? 6 : 0, g2: true, recu: Math.max(0, Math.min(1000, q.recu | 0)), prisOr: l(q.prisOr, NIVEAUX_MAX), apres: l(q.apres, APRES.nombre) }; }
  moi.gongs = Math.max(0, Math.min(999999, g.gongs | 0)); if (g.passe && !g.passe.g2) moi.gongs += moi.passe.pris.reduce((s, k) => s + gongsDe('gratuit', k), 0); // Les cases gratuites déjà prises avant l'arrivée des Gongs.
  for (const k of ['parties', 'manches', 'tenues', 'prises', 'defis']) moi.stats[k] = Math.max(0, g.stats?.[k] | 0); // tenues : manches jamais trouvé ; prises : joueurs attrapés
  if (g.base !== HAB && Array.isArray(g.habits)) g.habits = g.habits.map(k => g.base === 64 ? (k >> 6) * HAB + (k & 63) : (k >> 4) * HAB + (k & 15)); // Avant, il n'y avait que 16 tenues possibles, puis 64.
  { const l = (q, L) => Array.isArray(q) ? [...new Set(q.filter(i => Number.isInteger(i) && L[i] && L[i].p !== 0))] : [], n = v => Math.max(0, Math.min(9999, v | 0)), d = g.defis || {}, li = q => Array.isArray(q) ? q.filter(Number.isInteger).slice(0, 60) : []; moi.bans = l(g.bans, BANNIERES); moi.cins = l(g.cins, CINEMATIQUES); moi.surs = l(g.surs, SURNOMS); moi.sur = aMoiSur(g.sur) ? g.sur : 0; moi.ban = aMoiBan(g.ban) ? g.ban : 0; moi.cin = aMoiCin(g.cin) ? g.cin : 0; moi.packs = { sans: n(g.packs?.sans), n: n(g.packs?.n) }; moi.roue = { jour: Number.isInteger(g.roue?.jour) ? g.roue.jour : -1, n: n(g.roue?.n), sans: n(g.roue?.sans), sansU: n(g.roue?.sansU) };
    moi.defis = { jour: d.v === 2 && Number.isInteger(d.jour) ? d.jour : -1, v: 2, n: Object.fromEntries(Object.entries(d.n || {}).filter(([k]) => DEFIS[k]).slice(0, 20).map(([k, v]) => [k, n(v)])), pris: li(d.pris), bonus: d.bonus === true, zones: li(d.zones), persos: li(d.persos), serie: n(d.serie) }; }
  moi.ancien = g.ancien && typeof g.ancien === 'object' ? g.ancien : null;
  moi.nom = String(g.nom || '').slice(0, 10); moi.cam = [0, 1, 2].includes(g.cam) ? g.cam : 1; moi.zoom = g.zv === 2 && g.zoom >= .8 && g.zoom <= 2.6 ? +g.zoom : 1.35; // Remis au réglage de départ avec le retour de la caméra derrière l'épaule.
  moi.dif = [0, 1, 2, 3].includes(g.dif) ? g.dif : 1; moi.mode = Object.hasOwn(MODES, g.mode) ? g.mode : 'cache'; moi.eclats = [0, 1, 2, 3, 4, 5].filter(k => Array.isArray(g.eclats) && g.eclats.includes(k)); moi.funs = Array.isArray(g.funs) ? Object.keys(FUNS).filter(k => g.funs.includes(k)) : ['glisse']; if (moi.mode === 'fun' && !moi.funs.length) moi.mode = 'cache'; moi.pieces = Math.max(0, Math.min(99999, g.pieces | 0)); moi.danses = EMOTES.map((e, i) => i).filter(i => EMOTES[i].prix === 0 || (g.emo === 2 && Array.isArray(g.danses) && g.danses.includes(i))); moi.emote = moi.danses.includes(g.emote) ? g.emote : 0; if (Array.isArray(g.danses) && !g.emo) moi.pieces += [0, 110, 90, 50, 130, 70, 60, 170, 80, 210].reduce((n, p, i) => n + (g.danses.includes(i) ? p : 0), 0); // Les emotes sont retirées en attendant les sons d'Iwan : leurs pièces sont rendues.
  // Les anciennes emotes et les anciens bruits n'existent plus : leurs pièces sont rendues, une seule fois.
  const rendre = (l, prix) => Array.isArray(l) ? prix.reduce((n, p, i) => n + (l.includes(i) ? p : 0), 0) : 0; if (!Array.isArray(g.danses)) moi.pieces += rendre(g.emotes, [0, 50, 70, 90, 110, 130, 170, 210]) + rendre(g.cris, [0, 30, 40, 50, 60, 70, 80, 100, 120]);
  moi.bots = [1, 2, 3, 4, 5].includes(g.bots) ? g.bots : 3; { const tous = PERSOS.flatMap((q, p) => PRIX_TENUES.flatMap((c, t) => c !== 0 ? [p * HAB + t] : [])), ancien = !Array.isArray(g.habits) && Array.isArray(g.tenues) ? g.tenues : []; moi.habits = tous.filter(k => g.habits?.includes?.(k) || ancien.includes(k % HAB)); } // Les tenues achetées avant ce changement restent valables pour tous les skins.
  const lire1 = (l, prix) => Array.isArray(l) ? prix.map((p, i) => i).filter(i => prix[i] !== 0 && l.includes(i)) : []; moi.skins = lire1(g.skins, PRIX_SKINS); donnerDirect(); moi.bruits = lire1(g.bruits, CRIS.map(c => c.prix)); moi.cri = mesBruits().includes(g.cri) ? g.cri : mesBruits()[0] ?? -1; son.reglages.cris = g.cris2 !== false; { const q = g.tickets || {}, e = (v, d = 0) => Number.isInteger(v) ? v : d; moi.tickets = { n: Math.max(0, Math.min(9999, e(q.n))), jour: e(q.jour, -1), essai: q.essai ? 1 : 0 }; const f = g.feu || {}, r = g.jours || {}, z = (v, a, b, d) => Math.max(a, Math.min(b, e(v, d))); moi.feu = { n: z(f.n, 0, 99999, 0), b: z(f.b, 0, BOUCLIERS_MAX, 0), j: z(f.j, -1, 99999, -1), max: z(f.max, 0, 99999, 0) }; moi.amis = lireAmis(g.amis); moi.cadeaux = lireCadeaux(g.cadeaux); moi.codes = Array.isArray(g.codes) ? g.codes.filter(c => typeof c === 'string').slice(0, 500) : []; moi.jours = { j: 'p' in r ? z(r.j, -1, 99999, -1) : -1, p: z(r.p, 0, 9999, 0), n: z(r.n, 0, RECOMPENSES.length, 0) }; } moi.perso = Math.max(0, Math.min(PERSOS.length - 1, g.perso | 0)); if (!aMoiSkin(moi.perso)) moi.perso = 0; moi.portees = PERSOS.map((q, p) => { const t = Array.isArray(g.portees) ? g.portees[p] | 0 : p === moi.perso ? g.tenue | 0 : 0; return t > 0 && t < TENUES.length && aMoiTenue(t, p) ? t : 0; }); moi.tenue = moi.portees[moi.perso]; son.reglages.musique = g.musique !== false; son.reglages.sons = g.sons !== false; son.reglages.sursauts = g.sursauts !== false;
  // Les bannières et les emotes arrivées dans le Pass après coup : si la case était déjà prise, on les donne.
  for (const [l, or] of [[moi.passe.pris, false], [moi.passe.prisOr, moi.passe.or || 'premium']]) for (const k of l) { const c = lot(k, or), q = { b: 'bans', e: 'danses' }[c[0]], i = +c.slice(1); if (q && !moi[q].includes(i)) moi[q] = [...moi[q], i].sort((a, b) => a - b); }
} catch { } }
document.documentElement.classList.add('reveil');
chargerMoi(await retrouver((texte, bon) => { // La sauvegarde arrive en retard : on la prend, sauf si une partie a déjà commencé.
  if ((partie && !tuto) || lien || !['histoire', 'aide', 'accueil', 'feu', 'bienvenue', 'nommer', ...(tuto ? ['jeu'] : [])].includes(ecran)) return; if (tuto) quitter(); bon(); chargerMoi(texte); vuHistoire ||= vus.h; vuAide ||= vus.a; if (conte) { conte = null; finHistoire(); } remplirMenus(); garder(); va('accueil'); }));
document.documentElement.classList.remove('reveil');
const garder = () => ranger({ ...son.reglages, ...moi, cris2: son.reglages.cris, vuH: vuHistoire ? 2 : 0, vuA: vuAide });

let tuto = null, accueilli = false, apresTuto = 'accueil'; // tuto : la première partie guidée, tant qu'elle dure.
// La visite du menu, après la partie guidée : un projecteur passe sur chaque bouton. Elle entre pour de vrai dans le casier et la boutique.
const VISITE = [
  ['Jeu', '#jouer', 'Jouer', 'Seul contre des robots, ou en ligne avec tes amis.'],
  ['Jeu', '#versModes', 'Le mode de jeu', 'Trois façons de jouer. Touche ici pour en changer.'],
  ['Jeu', '#versDefis', 'Les défis', 'Cinq nouveaux chaque jour. Chaque défi réussi donne des pièces.'],
  ['Jeu', '#passe', 'Le Pass des Nuits', 'Tu montes de niveau en jouant. Presque chaque niveau cache un cadeau.'],
  ['Jeu', '#rangee', 'La roue et les flammes', 'Un ticket gratuit par jour pour la roue. Reviens chaque jour pour garder ta flamme.'],
  ['Jeu', '#versEclats', 'Les fragments', 'Six cristaux sont cachés dans les parties. Avec les six, tu gagnes une tenue.'],
  ['Jeu', '.bourse', 'Ton argent', 'Les pièces se gagnent en jouant. Les Gongs sont plus rares. Les tickets font tourner les roues.'],
  ['Skins', '#casiers', 'Ton casier', 'Tout ce qui est à toi : skins, tenues, bannières… Touche un objet pour le mettre.'],
  ['Boutique', '#rayons', 'La boutique', 'Glisse sur le côté pour tout voir. Les skins, les tenues et les packs changent à minuit.'],
  ['Boutique', '#rayon .vedette .img', 'Acheter', 'Touche une carte pour la regarder de près. Rien n’est acheté tant que tu n’as pas confirmé.'],
  ['Boutique', '#rayon .vedette .tarif', 'Deux prix', 'Tu paies en pièces ou en Gongs, au choix. Le prix barré, c’est sans la réduction.'],
  ['Espace', 'button[data-onglet=Espace]', 'Mon espace', 'Ton nom, tes scores et tes exploits.'],
  ['Jeu', '#versMenu', 'Le menu aux trois traits', 'Le son, les réglages, et le guide complet si tu as oublié quelque chose.']];
let visiteDue = false, etapeV = -1; try { visiteDue = localStorage.getItem('minuitpile-visite') === '1'; } catch { }
function devoirVisite(v) { visiteDue = v; try { v ? localStorage.setItem('minuitpile-visite', '1') : localStorage.removeItem('minuitpile-visite'); } catch { } }
function lancerVisite() { etapeV = -1; $('visite').hidden = false; suiteVisite(); }
function suiteVisite() {
  if (++etapeV >= VISITE.length) { etapeV = -1; $('visite').hidden = true; devoirVisite(false); return va('accueil'); }
  const [o, , titre, texte] = VISITE[etapeV]; if (onglet !== o) ouvrirOnglet(o); if (o === 'Boutique') { if (rayon !== 'Packs') choisirRayon('Packs'); $('rayon').scrollLeft = 0; }
  $('visiteNum').textContent = `${etapeV + 1} sur ${VISITE.length}`; $('visiteTitre').textContent = titre; $('visiteTexte').textContent = texte; $('visiteOui').textContent = etapeV === VISITE.length - 1 ? 'C’est parti' : 'Suivant'; placerVisite();
}
// Le projecteur se pose sur le bouton, et la bulle se met là où il reste de la place.
function placerVisite() {
  if (etapeV < 0) return; const c = document.querySelector(VISITE[etapeV][1])?.getBoundingClientRect(), l = $('visiteLampe').style, b = $('visiteBulle'); if (!c?.width) return; const m = 7;
  l.left = c.left - m + 'px'; l.top = c.top - m + 'px'; l.width = c.width + 2 * m + 'px'; l.height = c.height + 2 * m + 'px';
  const w = b.offsetWidth, h = b.offsetHeight, W = innerWidth, H = innerHeight, borne = (v, x) => Math.max(10, Math.min(x, v)); let x = borne(c.left + c.width / 2 - w / 2, W - w - 10), y;
  if (H - c.bottom - 24 > h) y = c.bottom + 20; else if (c.top - 24 > h) y = c.top - h - 20; else { y = borne(c.top + c.height / 2 - h / 2, H - h - 10); x = W - c.right > c.left ? borne(c.right + 20, W - w - 10) : borne(c.left - w - 20, W - w - 10); } b.style.left = x + 'px'; b.style.top = y + 'px';
}
$('visiteOui').addEventListener('click', suiteVisite); addEventListener('resize', () => setTimeout(placerVisite, 60)); setInterval(placerVisite, 400);
// La boutique, c'est plus de cent images : on ne la construit que si on la regarde, et on la vide dès qu'on part.
let rayonPret = false, coteRayon = 0; function viderRayon() { if (!rayonPret) return; rayonPret = false; coteRayon = $('rayon').scrollLeft; $('rayon').replaceChildren(); }
// --- Écrans -------------------------------------------------------------
let ecran = 'accueil', avant = 'accueil';
function va(e) { son.couper(); if (e === 'retour') e = avant; else if (e === 'perso' || e === 'aide') avant = ecran === 'histoire' || ecran === e ? 'accueil' : ecran; /* La cinématique est finie : y revenir laissait un écran vide. */ ecran = e; if (e === 'enligne') $('monNom').textContent = nomDe(); if (e === 'perso') $('vestiaireSalon').append($('vestiaire')); else if (e === 'accueil') $('ongletSkins').append($('vestiaire')); document.querySelectorAll('.ecran').forEach(s => { s.hidden = s.id !== e; }); $('jeu').hidden = !['jeu', 'menuPause'].includes(e); if (e === 'accueil') { son.musique('menu'); montrerEclats(); montrerPasse(); montrerMesSkins(); montrerDefis(); montrerRoue(); montrerJours(); if (visiteDue) return lancerVisite(); if (FEU_AUTO && !etatFeu(moi.feu, jourDe()).fait && premierePasse) return ouvrirFeu(); setTimeout(() => { if (ecran === 'accueil' && premierePasse && !document.querySelector('dialog[open]')) offrir(); }, 500); } if (e === 'defis') montrerDefis(); if (e === 'accueil' && onglet === 'Boutique') montrerRayon(); else if (e !== 'accueil') viderRayon(); }
// La première fois, on passe par la règle du jeu avant de jouer.
// La toute première fois, le jeu s'ouvre sur les trois images des règles.
// L'histoire : au tout premier lancement, puis quand on veut depuis le menu.
let vuHistoire = vus.h, conte = null; try { vuHistoire ||= localStorage.getItem('minuitpile-histoire') === '2'; } catch { }
function ouvrirHistoire(suite) { conte = { u: 0, joue: false, texte: -1, bruit: 0, air: 0, suite }; va('histoire'); $('histTitre').hidden = true; $('histToucher').hidden = false; $('histPasser').textContent = 'Passer'; direConte(''); son.musique('silence'); }
function direConte(m) { const b = $('histoire').querySelector('p b'); b.textContent = m; b.classList.remove('la'); void b.offsetWidth; b.classList.add('la'); }
function finirHistoire() { if (!conte) return; const s = conte.suite; conte = null; finHistoire(); s(); }
function dessinerHistoire(t, dt) {
  const c = conte; if (!c) return va('accueil'); if (c.joue) c.u = Math.min(DUREE_HISTOIRE, c.u + dt); $('scene3d').style.visibility = ''; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, toile.width, toile.height); histoire3D(t, c.u);
  while (c.joue && c.bruit < BRUITS_HISTOIRE.length && c.u >= BRUITS_HISTOIRE[c.bruit][0]) son.jouer(BRUITS_HISTOIRE[c.bruit++][1], .8); while (c.joue && c.texte + 1 < TEXTES.length && c.u >= TEXTES[c.texte + 1][0]) direConte(TEXTES[++c.texte][2]);
  while (c.joue && c.air < MUSIQUES_HISTOIRE.length && c.u >= MUSIQUES_HISTOIRE[c.air][0]) { const [, piste, force] = MUSIQUES_HISTOIRE[c.air++]; son.tendre(force); son.musique(piste); }
  const T = $('histTitre'), fin = c.u > TITRE_HISTOIRE; if (T.hidden === fin) { T.hidden = !fin; if (fin) { $('histPasser').textContent = 'Jouer'; } } if (c.u >= DUREE_HISTOIRE) finirHistoire();
}
let vuAide = vus.a; try { vuAide ||= localStorage.getItem('minuitpile-aide') === '2'; } catch { }
// Un nouveau joueur : bienvenue, l'histoire, puis la partie guidée. Elle est obligatoire. Ceux qui ont déjà une sauvegarde ne la voient pas.
const premiereFois = () => {
  if (!vuAide && !accueilli) { accueilli = true; return va('bienvenue'); }
  if (!vuHistoire) { ouvrirHistoire(() => { vuHistoire = true; try { localStorage.setItem('minuitpile-histoire', '2'); } catch { } garder(); premiereFois(); if (ecran === 'histoire') va('accueil'); }); if (!vuAide) { conte.joue = true; $('histToucher').hidden = true; } return; }
  if (!vuAide) lancerTuto(); else if (!moi.nom) va('nommer');
};
$('bienvenueOui').addEventListener('click', () => { if (apresTuto === 'enligne') lancerTuto(); else premiereFois(); });
$('bienvenueCompte').addEventListener('click', () => { $('bienvenueAvis').textContent = 'Indisponible pour l’instant. Les comptes arrivent plus tard.'; $('bienvenueColler').hidden = false; son.jouer('rate', .5); });
function lancerTuto() {
  quitter(); mode = 'solo'; monId = 'moi'; tuto = new Tuto({ id: 'moi', nom: nomDe(), perso: moi.perso, tenue: moi.tenue }); partie = tuto.P; robots = tuto.robots; lancee = true; $('jeu').classList.add('tuto'); $('tuto').hidden = false; cleTuto = ''; va('jeu'); son.musique('partie');
}
function finirTuto() { vuAide = true; devoirVisite(true); try { localStorage.setItem('minuitpile-aide', '2'); } catch { } garder(); if (!moi.nom) { quitter(); son.musique('menu'); return va('nommer'); } entrer(); }
// Le nom est obligatoire. On le garde jusqu'à ce qu'on le change dans Mon espace.
function entrer() { const e = apresTuto; apresTuto = 'accueil'; accueil(); if (e !== 'accueil') va(e); }
$('nommerForme').addEventListener('submit', e => { e.preventDefault(); const n = nomPropre($('nommerNom').value); if (!n) { $('nommerAvis').textContent = 'Il faut un nom d’au moins 2 lettres.'; son.jouer('rate', .5); return $('nommerNom').focus(); } moi.nom = n; for (const q of noms) q.value = n; $('nommerNom').blur(); garder(); son.jouer('trouve', .7); entrer(); });
let cleTuto = '';
function suivreTuto(dt) {
  const u = tuto; u.pas(dt, { angle: vise.a, regarde: doigtCam !== null }); if (u.bravo > (u.vuB || 0)) { u.vuB = u.bravo; son.jouer('trouve', .7); }
  const e = u.etape, cle = [u.i, u.mot, u.reste, u.coince].join();
  if (cle !== cleTuto) {
    cleTuto = cle; const b = $('tuto'); b.dataset.fini = u.finie ? 'oui' : 'non'; b.classList.toggle('bien', !!u.mot); $('tutoNum').textContent = u.finie ? '' : `${u.i + 1} sur ${ETAPES.length}`; $('tutoTitre').textContent = u.finie ? 'Tu sais jouer !' : e.titre + (u.reste ? ` ${u.reste}` : ''); $('tutoTexte').textContent = u.finie ? 'Le reste, tu vas le découvrir. Le guide complet est dans les trois traits.' : u.mot || e.texte;
    $('tutoPasser').hidden = !u.coince; $('tutoFin').hidden = !u.finie; for (const id of ['stick', 'crier', 'pouvoir', 'attraper']) $(id).classList.toggle('montre', !u.finie && !u.mot && e.montre === id); $('tutoDoigt').hidden = u.finie || !!u.mot || e.cle !== 'regarde';
  }
  const f = $('tutoFleche'), but = !u.finie && !u.apres && u.but; f.hidden = !but; if (!but) return;
  const p = placeEcran(but[0], 60, but[1], L, Ht), v = vis.get(monId); let x, y, a = 0; if (p && p[0] > 40 && p[0] < L - 40 && p[1] > 70) { x = p[0]; y = Math.min(Ht - 150, p[1]); } else { const q = Math.atan2(but[1] - v.y, but[0] - v.x) - vise.a, d = Math.sin(q) > 0; x = d ? L - 70 : 70; y = Ht * .45; a = d ? -90 : 90; }
  f.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px) rotate(${a}deg)`;
}
$('tutoPasser').addEventListener('click', () => tuto && !tuto.finie && tuto.suivante()); $('tutoFin').addEventListener('click', finirTuto); $('refaireVisite').addEventListener('click', () => { $('tiroir').close(); if (ecran !== 'accueil') va('accueil'); lancerVisite(); }); $('refaireTuto').addEventListener('click', () => { $('tiroir').close(); lancerTuto(); });
document.querySelectorAll('[data-va]').forEach(b => b.addEventListener('click', () => va(b.dataset.va)));
// Les onglets de l'accueil.
let carteVue = null, roueVue = null, packVu = null, fond = '', demo = null, apercu = null, onglet = '', mapVue = -1;
// Mon espace : ce que le jeu sait de moi. Rien d'autre n'est demandé, et rien ne quitte l'appareil à part le nom, le skin et la tenue en ligne.
function montrerEspace() {
  const liste = (id, l) => $(id).replaceChildren(...l.flatMap(([n, v]) => { const a = document.createElement('dt'), b = document.createElement('dd'); a.textContent = n; b.textContent = v; return [a, b]; })), libres = PRIX_TENUES.filter(p => p === 0).length, base = PRIX_SKINS.filter(p => p === 0).length;
  liste('collection', [['Pièces', moi.pieces], ['Skins', `${base + moi.skins.length} sur ${PERSOS.length}`], ['Tenues', `${libres * (base + moi.skins.length) + moi.habits.filter(k => aMoiSkin(k / HAB | 0)).length} sur ${COMMUNES.length * PERSOS.length + APRES.nombre}`], ['Bannières', `${BANNIERES.filter((b, i) => aMoiBan(i)).length} sur ${BANNIERES.length}`], ['Cinématiques', `${CINEMATIQUES.filter((b, i) => aMoiCin(i)).length} sur ${CINEMATIQUES.length}`], ['Surnoms', `${SURNOMS.filter((b, i) => i && aMoiSur(i)).length} sur ${SURNOMS.length - 1}`]]);
  liste('exploits', [['Parties finies', moi.stats.parties], ['Manches jouées', moi.stats.manches], ['Jamais trouvé', moi.stats.tenues], ['Joueurs attrapés', moi.stats.prises], ['Défis réussis', moi.stats.defis]]);
}
// Le mode Test ne sert qu'à essayer : ni pièces, ni statistiques.
// Sans le premium : XP_PARTIE au plus par partie. Avec : pas de limite, et 1,5 fois le total de la partie, sans arrondi à chaque action.
let xpPartie = 0, xpBrut = 0; const xpMax = () => moi.passe.or === 'premium' ? Infinity : XP_PARTIE, gagnerXP = n0 => { xpBrut += n0; const n = Math.max(0, Math.min(xpMax(), Math.round(xpBrut * bonusPass())) - xpPartie); moi.passe.xp += n; xpPartie += n; };
const compter = k => { if (essaiEnCours()) return; moi.stats[k]++; gagnerXP({ manches: XP.manche, tenues: XP.survie, prises: XP.prise }[k] || 0); compterDefi(k); if (k === 'manches') { const d = moi.defis, z = ZONES.findIndex(q => q.nom === monde.zone.nom); if (!d.zones.includes(z)) d.zones.push(z); if (!d.persos.includes(moi.perso)) d.persos.push(moi.perso); auMoins('zones', d.zones.length); auMoins('persos', d.persos.length); if (faitPeur()) compterDefi('peur'); }
  if (k === 'prises') { const m = maManche(); if (++m.prises === 2) compterDefi('doubles'); if (m.prises === 3) compterDefi('triples'); } if (k === 'tenues') { const m = maManche(); if (!m.pouvoirs) compterDefi('calme'); if (!m.gadgets) compterDefi('leger'); if (m.bruits > 1) compterDefi('bruyant'); } garder(); };
// --- Les défis du jour. Ils repartent à zéro à minuit. Le mode Test ne compte pas.
const faitPeur = () => /horreur/i.test(monde?.zone.genre || '');
function compterDefi(quoi, n = 1) {
  if (essaiEnCours()) return; if (moi.defis.jour !== jourDe()) { moi.defis = { v: 2, jour: jourDe(), n: {}, pris: [], bonus: false, zones: [], persos: [], serie: 0 }; garder(); } if (!n) return;
  if (vue && (maPartie.p !== (partie || lien) || vue.manche < maPartie.m)) maPartie = { p: partie || lien, n: {} }; maPartie.m = vue?.manche || 0; const total = maPartie.n[quoi] = (maPartie.n[quoi] || 0) + n; let fait = false;
  for (const i of defisDuJour(jourDe())) { const q = DEFIS[i]; if (q.quoi !== quoi) continue; if (q.si === 'partie') moi.defis.n[i] = Math.max(moi.defis.n[i] || 0, total); else if (!condition(q.si)) continue; else moi.defis.n[i] = (moi.defis.n[i] || 0) + n; fait = true; } if (fait) garder();
}
// Pour ce qui ne s'ajoute pas : le plus grand nombre atteint aujourd'hui.
function auMoins(quoi, n) { if (essaiEnCours()) return; compterDefi(quoi, 0); for (const i of defisDuJour(jourDe())) if (DEFIS[i].quoi === quoi) moi.defis.n[i] = Math.max(moi.defis.n[i] || 0, n); }
let maPartie = { p: null, n: {} }, manche1 = { cle: '' }; // Ce que j'ai fait dans la partie, et dans la manche.
function maManche() { const cle = String(vue?.manche || 0); if (manche1.cle !== cle) manche1 = { cle, pouvoirs: 0, gadgets: 0, bruits: 0, prises: 0 }; return manche1; }
function condition(si) {
  if (!si) return true; const je = vue?.joueurs.find(j => j.id === monId); if (FAMILLES[si]) return FAMILLES[si].includes(monde?.zone.nom); if (si === 'horloge') return vue?.mode === 'horloge'; if (si === 'habille') return !!je?.tenue; if (si === 'expert') return mode !== 'invite' && moi.dif >= 2 && !!vue?.joueurs.some(j => j.bot); if (si === 'ami') return (vue?.joueurs.filter(j => !j.bot).length || 0) > 1; return si[0] === 's' && je?.perso === +si.slice(1);
}
function montrerDefis() {
  compterDefi('manches', 0); const l = defisDuJour(jourDe()), d = moi.defis, faits = l.filter(i => d.n[i] >= DEFIS[i].n), prets = faits.filter(i => !d.pris.includes(i)).length + (l.every(i => d.pris.includes(i)) && !d.bonus ? 1 : 0);
  $('defisEtat').textContent = prets ? `${prets} cadeau${prets > 1 ? 'x' : ''} à prendre !` : `${d.pris.length} sur ${l.length}`; $('defisJauge').style.width = 100 * d.pris.length / l.length + '%'; $('defisPoint').hidden = !prets; $('defisPoint').textContent = prets; if (ecran !== 'defis') return; $('defisTemps').textContent = avantMinuit();
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }, ligne = (nom, a, n, prix, pret, pris, f) => { const b = el('div', 'defi' + (pris ? ' pris' : pret ? ' pret' : '')), g = el('div'), j = el('u'), i = el('i'), q = el('button', 'petit', pris ? 'Fait' : pret ? 'Obtenir' : `${Math.min(a, n)} / ${n}`); i.style.width = Math.min(100, a / n * 100) + '%'; j.append(i); g.append(el('b', '', nom), el('small', '', prix), j); q.disabled = pris || !pret; q.addEventListener('click', f); b.append(g, q); return b; };
  const gagne = q => { moi.pieces += q.p; moi.passe.xp += q.x; garder(); montrerPieces(); montrerPasse(); son.jouer('attrape', .8); montrerDefis(); };
  $('defisListe').replaceChildren(...l.map(i => { const q = DEFIS[i]; return ligne(q.nom, d.n[i] || 0, q.n, `${q.p} pièces${q.x ? ` et ${q.x} XP` : ''}`, faits.includes(i), d.pris.includes(i), () => { if (d.pris.includes(i) || !(d.n[i] >= q.n)) return; d.pris.push(i); moi.stats.defis++; gagne(q); }); }), ligne('Les cinq dans la journée', d.pris.length, l.length, `Bonus : ${BONUS_DEFIS.p} pièces`, d.pris.length >= l.length, d.bonus, () => { if (d.bonus || d.pris.length < l.length) return; d.bonus = true; gagne(BONUS_DEFIS); }));
  $('exploitsListe').replaceChildren(...EXPLOITS.map(e => { const o = el('div', 'exploit' + (aMoiBan(e.ban) ? ' pris' : '')), c = el('canvas'); c.width = 330; c.height = 84; banniere(c.getContext('2d'), 4, 4, 322, 76, e.ban, BANNIERES[e.ban].nom); o.append(c, el('span', '', e.nom), el('b', '', aMoiBan(e.ban) ? 'Gagnée' : `${moi.stats[e.stat]} / ${e.n}`)); return o; }));
}
$('versDefis').addEventListener('click', () => { va('defis'); montrerJours(); offrir(); }); $('gongsPass').addEventListener('click', () => ouvrirPasse()); $('gongsBoutique').addEventListener('click', () => { ouvrirOnglet('Boutique'); choisirRayon('Skins'); });
const ouvrirOnglet = n => { carteVue = roueVue = packVu = null; son.couper(); if ((n === 'Test') !== (onglet === 'Test')) demo = null; onglet = n; $('accueil').dataset.onglet = n; if (n !== 'Test') { if (n === 'Jeu' && fond !== 'Jeu') demo = null; apercu = null; $('accueil').dataset.fond = fond = n; } if (n === 'Espace') montrerEspace(); if (n === 'Test') montrerSecrets(); for (const o of ['Gongs', 'Jeu', 'Skins', 'Boutique', 'Espace', 'Test']) $('onglet' + o).hidden = o !== n; document.querySelectorAll('button[data-onglet]').forEach(b => b.setAttribute('aria-selected', b.dataset.onglet === n)); $('onglet' + n).scrollTop = 0; if (n === 'Boutique') montrerRayon(); else viderRayon(); };
// Retoucher l'engrenage ou Test referme le panneau.
document.querySelectorAll('button[data-onglet]').forEach(b => b.addEventListener('click', () => ouvrirOnglet(b.classList.contains('coin') && b.getAttribute('aria-selected') === 'true' ? fond : b.dataset.onglet))); ouvrirOnglet('Jeu');
$('jouer').addEventListener('click', () => va('avecQui')); $('seul').addEventListener('click', () => va('contre'));
$('inviterAmis').addEventListener('click', () => { va('enligne'); connecter(nouveauCode(), true); });
document.addEventListener('pointerdown', son.reveiller); document.addEventListener('pointerup', son.reveiller); document.addEventListener('keydown', son.reveiller);
document.addEventListener('click', e => { if (e.target.closest('button') && !e.target.closest('.action')) son.jouer('clic'); });
const voirSons = () => document.querySelectorAll('.son').forEach(b => { b.setAttribute('aria-pressed', son.reglages[b.dataset.son] !== false); if (b.closest('.ligne')) b.textContent = son.reglages[b.dataset.son] !== false ? 'Oui' : 'Non'; });
document.querySelectorAll('.son').forEach(b => b.addEventListener('click', () => { son.reglages[b.dataset.son] = !son.reglages[b.dataset.son]; son.appliquer(); voirSons(); garder(); })); voirSons();

// Les portraits se dessinent seulement quand on arrive dessus : avec plus de cent skins, tout faire d'un coup bloquerait le menu.
const regardP = new IntersectionObserver(l => { for (const e of l) if (e.isIntersecting) { regardP.unobserve(e.target); const c = e.target; c.getContext('2d').drawImage(portrait(c.quoi, false, 0), 0, 0, c.width, c.height); } }, { rootMargin: '160px' });
const tardif = (i, l, h) => { const c = document.createElement('canvas'); c.width = l; c.height = h; c.quoi = i; regardP.observe(c); return c; };
// Les écrans de menu se remplissent une fois la 3D prête : les portraits en sortent.
function remplirMenus() {
  PERSOS.forEach((p, i) => { const b = document.createElement('button'); b.append(tardif(i, 184, 207), p.nom, rarete(RARETE[i])); b.addEventListener('click', () => { if (ecran === 'accueil') return ouvrirFiche(i); porter(i, moi.portees[i] || 0); montrerPerso(); garder(); direQui(); }); $('choix').append(b); });
  [['etape1', 7, false, 0], ['etape2', 0, true, 0], ['etape3', 7, false, TENUES.indexOf('Roi')]].forEach(([id, n, l, t]) => $(id).getContext('2d').drawImage(portrait(n, l, t), 0, 0, 288, 324));
  { const c = b => $(b).firstElementChild.getContext('2d'), p = (x, n, t, a, l) => x.drawImage(portrait(n, false, t), a, 216 - l * 1.125 + 14, l, l * 1.125); p(c('seul'), 0, TENUES.indexOf('Robot'), 48, 192); const x = c('inviterAmis'); p(x, 1, 0, 0, 150); p(x, 6, 0, 138, 150); p(x, 3, 0, 60, 172); }
  $('listeGadgets').replaceChildren(...Object.values(GADGETS).map(([n, , d]) => { const l = document.createElement('li'), b = document.createElement('b'); b.textContent = n + ' : '; l.append(b, d); return l; })); montrerPieces(); montrerPerso();
}
// Les tenues : le personnage choisi, habillé de chaque façon.
function montrerPerso() {
  const p = PERSOS[moi.perso]; [...$('choix').children].forEach((b, i) => { b.setAttribute('aria-pressed', i === moi.perso); b.hidden = !aMoiSkin(i); });
  $('tenues').replaceChildren(...TENUES.flatMap((n, i) => { if (!aMoiTenue(i)) return []; const b = document.createElement('button'), q = document.createElement('canvas'); q.width = 144; q.height = 162; q.getContext('2d').drawImage(portrait(moi.perso, false, i), 0, 0, 144, 162); b.append(q, n, rarete(RARETE_T[i])); b.setAttribute('aria-pressed', i === moi.tenue); b.addEventListener('click', () => { if (ecran === 'accueil') return essayer('t' + (moi.perso * HAB + i)); porter(moi.perso, i); montrerPerso(); garder(); direQui(); }); return [b]; }));
  montrerCompte(); montrerRayon(); $('devise').textContent = `${p.nom}, ${p.espece}. ${p.mot}`; $('pvProie').textContent = `${p.proie[1]} : ${p.proie[2]}`; $('pvChasse').textContent = `${p.chasse[1]} : ${p.chasse[2]}`; 
}
// Un nom : de 2 à 10 caractères, avec au moins une lettre ou un chiffre. Sinon, rien.
function nomPropre(t) { const n = t.replace(/\s+/g, ' ').trim().slice(0, 10).trim(); return n.length > 1 && /[\p{L}\p{N}]/u.test(n) ? n : ''; }
const noms = [...document.querySelectorAll('.nom')]; for (const n of noms) { n.value = moi.nom; n.addEventListener('input', () => { if (!nomPropre(n.value)) return; moi.nom = nomPropre(n.value); for (const q of noms) if (q !== n) q.value = moi.nom; garder(); }); n.addEventListener('blur', () => { n.value = moi.nom; }); /* Vide ou trop court : l'ancien nom revient. */ n.addEventListener('keydown', e => { if (e.key === 'Enter') n.blur(); }); }
$('code').addEventListener('keydown', e => { if (e.key === 'Enter') { $('code').blur(); $('rejoindre').click(); } });

// --- Commandes ----------------------------------------------------------
// sx, sy : le joystick. mx, my : la direction dans la zone, selon la caméra. a : là où je regarde.
const cmd = { mx: 0, my: 0, f: 0, p: 0, g: 0, h: 0, s: 0, e: 0, c: 0, a: 0, sx: 0, sy: 0 }, vise = { a: 0, haut: .3, main: 0 }; let doigtCam = null, camX = 0, camY = 0, doigt2 = null, ecart2 = 0; const pince = [0, 0];
// Le zoom : deux doigts à droite, les boutons + et −, ou la molette. 0,8 : tout près. 2,6 : très loin.
let zoomDoux = 0; const zoomer = k => { moi.zoom = Math.max(.8, Math.min(2.6, moi.zoom * k)); clearTimeout(zoomer.g); zoomer.g = setTimeout(garder, 400); };
$('zoomPlus').addEventListener('click', () => zoomer(1 / 1.25)); $('zoomMoins').addEventListener('click', () => zoomer(1.25)); addEventListener('wheel', e => { if (ecran === 'jeu') zoomer(e.deltaY > 0 ? 1.1 : 1 / 1.1); }, { passive: true });
// La caméra : précise quand le pouce va lentement, rapide quand il va vite, et elle finit sa course en douceur.
const ALLURES = [['lente', .45], ['normale', .7], ['rapide', 1.05]], STICK = 44, elanCam = { v: 0, t: 0, x0: 0, y0: 0, t0: 0, tape: 0, tour: 0, seule: 0 };
const demiTour = () => { elanCam.tour = Math.PI; elanCam.v = 0; vise.main = performance.now(); };
function reglerCam(n) { moi.cam = n; document.querySelectorAll('.allureCam').forEach(b => { b.textContent = b.closest('.ligne') ? ALLURES[n][0][0].toUpperCase() + ALLURES[n][0].slice(1) : 'Caméra ' + ALLURES[n][0]; }); }
document.querySelectorAll('.allureCam').forEach(b => b.addEventListener('click', () => { reglerCam((moi.cam + 1) % 3); garder(); })); reglerCam(moi.cam);
const touches = new Set(); let doigt = null, base = [96, 0];
const stick = $('stick'), bouton = stick.firstElementChild;
$('jeu').addEventListener('pointerdown', e => { if (e.target.closest('button')) return; e.preventDefault();
  // À gauche le joystick, partout ailleurs on tourne la caméra. Un nouvel appui reprend toujours la main.
  if (e.pointerType !== 'mouse' && e.clientX > innerWidth * .45 && doigtCam !== null && doigtCam !== e.pointerId) { doigt2 = e.pointerId; pince[0] = e.clientX; pince[1] = e.clientY; ecart2 = Math.hypot(e.clientX - camX, e.clientY - camY); elanCam.v = 0; return; }
  if (e.pointerType === 'mouse' || e.clientX > innerWidth * .45) { doigtCam = e.pointerId; camX = e.clientX; camY = e.clientY; Object.assign(elanCam, { v: 0, t: e.timeStamp, x0: camX, y0: camY, t0: e.timeStamp }); return; }
  lacherStick(); doigt = e.pointerId; base = [e.clientX, e.clientY]; stick.style.left = e.clientX + 'px'; stick.style.top = e.clientY + 'px'; });
addEventListener('pointermove', e => {
  if (doigt2 !== null && (e.pointerId === doigt2 || e.pointerId === doigtCam)) { if (e.pointerId === doigt2) { pince[0] = e.clientX; pince[1] = e.clientY; } else { camX = e.clientX; camY = e.clientY; } const n = Math.hypot(pince[0] - camX, pince[1] - camY); if (n > 20 && ecart2 > 20) zoomer(ecart2 / n); ecart2 = n; elanCam.t = e.timeStamp; vise.main = performance.now(); return; }
  if (e.pointerId === doigtCam) {
    const x = e.clientX - camX, y = e.clientY - camY, dt = Math.max(4, Math.min(60, e.timeStamp - elanCam.t)), vif = 1 + Math.min(.7, Math.max(0, Math.hypot(x, y) / dt - .25) * .6), k = ALLURES[moi.cam][1] * vif, da = x * .0075 * k * (vue?.regle === 'envers' ? -1 : 1);
    vise.a += da; vise.haut = Math.max(.02, Math.min(.85, vise.haut + y * .0045 * k)); elanCam.v += (da / dt * 1000 - elanCam.v) * Math.min(1, dt / 40); elanCam.t = e.timeStamp; camX = e.clientX; camY = e.clientY; vise.main = performance.now(); return; }
  if (e.pointerId !== doigt) return; const x = e.clientX - base[0], y = e.clientY - base[1], d = Math.hypot(x, y), f = d < 5 ? 0 : Math.min(1, (d - 5) / (STICK - 5)); cmd.sx = d ? x / d * f : 0; cmd.sy = d ? y / d * f : 0; bouton.style.transform = `translate(${cmd.sx * STICK}px,${cmd.sy * STICK}px)`;
  // Le joystick suit le pouce qui s'éloigne : changer de direction reste toujours un petit geste.
  if (d > STICK * 1.1) { const k = 1 - STICK * 1.1 / d; base[0] += x * k; base[1] += y * k; stick.style.left = base[0] + 'px'; stick.style.top = base[1] + 'px'; } });
function lacherStick() { doigt = null; cmd.sx = cmd.sy = 0; bouton.style.transform = ''; stick.style.left = stick.style.top = ''; }
function lacher(e) { if (doigt2 !== null && (!e || e.pointerId === doigt2 || e.pointerId === doigtCam)) { doigt2 = null; doigtCam = null; elanCam.v = 0; } if (!e || e.pointerId === doigtCam) doigtCam = null; if (!e || e.pointerId === doigt) lacherStick(); }
addEventListener('pointerup', e => {
  if (e.pointerId === doigtCam && e.pointerType !== 'mouse') { // Deux petites tapes à droite : demi-tour.
    const c = elanCam; if (e.timeStamp - c.t > 70) c.v = 0; c.v = Math.max(-3.5, Math.min(3.5, c.v));
    if (e.timeStamp - c.t0 < 230 && Math.hypot(e.clientX - c.x0, e.clientY - c.y0) < 14) { c.v = 0; if (e.timeStamp - c.tape < 340) { c.tape = 0; demiTour(); } else c.tape = e.timeStamp; } else c.tape = 0;
  } else if (e.pointerId === doigtCam) elanCam.v = 0;
  lacher(e); }); addEventListener('pointercancel', lacher);
// Filet de sécurité : plus aucun doigt sur l'écran, donc plus de joystick.
for (const n of ['touchend', 'touchcancel']) document.addEventListener(n, e => { if (!e.touches.length) lacher(); });
const appui = (id, k) => $(id).addEventListener('pointerdown', e => { e.preventDefault(); cmd[k]++; envoi = 0; }); appui('attraper', 'f'); appui('pouvoir', 'p'); appui('gadget0', 'g'); appui('gadget1', 'h');
addEventListener('keydown', e => { if (ecran !== 'jeu' || e.repeat) return; if (e.code === 'Space') { cmd.f++; e.preventDefault(); } if (e.code === 'KeyE') cmd.p++; if (e.code === 'KeyF') demiTour(); if (e.code === 'KeyC') pousserCri(); if (e.code === 'KeyR') cmd.g++; if (e.code === 'KeyT') cmd.h++; touches.add(e.code); });
let criFin = 0, dernierCri = -1; const pousserCri = () => { if (moi.cri < 0 || performance.now() < criFin || vue?.phase !== 'chasse' || !parId(monId)?.vivant) return; criFin = performance.now() + REPOS_CRI * 1000 + 150; let n; do n = Math.floor(Math.random() * CRIS.length); while (n === dernierCri); dernierCri = n; cmd.c = (Math.floor(cmd.c / 16) + 1) * 16 + n; envoi = 0; }; $('crier').addEventListener('pointerdown', e => { e.preventDefault(); pousserCri(); });
addEventListener('keyup', e => touches.delete(e.code)); addEventListener('blur', () => { touches.clear(); lacher(); });
document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('contextmenu', e => e.preventDefault());
// Sur les boutons, on laisse faire : dans Safari, bloquer ce geste annule l'appui dès que le doigt bouge d'un poil.
$('jeu').addEventListener('touchmove', e => { if (!e.target.closest?.('button, .glisse')) e.preventDefault(); }, { passive: false });
const boutonEmote = i => { const b = document.createElement('button'); b.className = 'petit'; b.textContent = EMOTES[i].nom; return toucherSur(b, () => { cmd.e = (Math.floor(cmd.e / 16) + 1) * 16 + i; envoi = 0; b.classList.remove('la'); void b.offsetWidth; b.classList.add('la'); }); };
// Un appui qui marche même si le doigt glisse un peu, mais pas quand on fait défiler la barre.
function toucherSur(b, f) { let p = null, fait = 0; b.addEventListener('pointerdown', e => { e.stopPropagation(); p = [e.clientX, e.clientY]; }); b.addEventListener('pointerup', e => { if (p && Math.hypot(e.clientX - p[0], e.clientY - p[1]) < 28) { fait = performance.now(); f(); } p = null; }); b.addEventListener('click', e => { e.stopPropagation(); if (performance.now() - fait > 700) f(); }); return b; }
// Les zones à caméra fixe, et la direction vers laquelle elle regarde. 0 : c'est la caméra du vigile qui décide.
const FIXES = { cahier: -Math.PI / 2, muet: -Math.PI / 2, argile: -Math.PI / 2, arcade: -Math.PI * .3, surveillance: 0 };
function lireCommandes(dt) {
  if (doigt === null && !window.__pilote) { const a = (...k) => k.some(c => touches.has(c)); const x = a('ArrowRight', 'KeyD') - a('ArrowLeft', 'KeyA'), y = a('ArrowDown', 'KeyS') - a('ArrowUp', 'KeyW'), d = Math.hypot(x, y) || 1, f = a('ShiftLeft', 'ShiftRight') ? .5 : 1; cmd.sx = x / d * f; cmd.sy = y / d * f; }
  // Caméra fixe : le joystick suit l'écran. Au supermarché, il garde son sens tant qu'on ne le relâche pas, même si la caméra change.
  const st = vue && monde ? monde.zone.style : '', plat = st in FIXES; { const z = ['horreur', 'cahier', 'surveillance'].includes(st) || !!monde?.zone.premiere; if ($('zoom').hidden !== z) $('zoom').hidden = z; }
  if (plat) { if (FIXES[st]) vise.a = FIXES[st]; else if (Math.hypot(cmd.sx, cmd.sy) < .1) vise.a = angleVigie(); vise.main = performance.now(); elanCam.v = elanCam.tour = 0; }
  const envers = vue?.regle === 'envers' ? -1 : 1;
  // En marchant de côté, la caméra tourne doucement toute seule : on peut jouer à un pouce.
  const libreCam = doigtCam === null && !plat, veutTourner = libreCam && performance.now() - vise.main > 350;
  elanCam.seule += ((veutTourner ? cmd.sx * Math.sqrt(Math.abs(cmd.sx)) * (1 - .45 * Math.max(0, cmd.sy)) * 1.4 * envers : 0) - elanCam.seule) * (1 - Math.exp(-dt * 7)); if (libreCam) vise.a += elanCam.seule * dt;
  if (libreCam && elanCam.v) { vise.a += elanCam.v * dt; elanCam.v *= Math.exp(-dt * 8); if (Math.abs(elanCam.v) < .03) elanCam.v = 0; }
  if (elanCam.tour) { const k = elanCam.tour < .02 ? elanCam.tour : elanCam.tour * (1 - Math.exp(-dt * 16)); vise.a += k; elanCam.tour -= k; }
  vise.a = Math.atan2(Math.sin(vise.a), Math.cos(vise.a)); const c = Math.cos(vise.a), s = Math.sin(vise.a); const sx = cmd.sx * envers; cmd.mx = -s * sx - c * cmd.sy; cmd.my = c * sx - s * cmd.sy; cmd.a = plat ? null : vise.a;
}

// --- Partie -------------------------------------------------------------
let mode = null, partie = null, robots = [], vue = null, lien = null, codeActuel = '', monId = 'moi', envoi = 0, recu = 0, reste = 0;
let monde = null, vis = new Map(), traces = [], effets = [], dernierEv = 0, cible = { x: 720, y: 480 }, cleHaut = '', ticAvant = 99, estChasseur = null, lancee = false, jeton = 0;
const nouveauxSouvenirs = () => ({ prises: [], frole: null, trou: false }); let souvenirs = nouveauxSouvenirs(); // Les meilleurs moments de la partie, pour en faire un film.
const entrees = new Map(), absents = new Map(), nomDe = () => moi.nom || PERSOS[moi.perso].nom;
const nettoyer = () => { manche1 = { cle: '' }; souvenirs = nouveauxSouvenirs(); cmd.s = 0; finies = 0; xpPartie = xpBrut = 0; gestes.clear(); montrerVictoire(null); $('classement').hidden = true; vis = new Map(); traces = []; effets = []; dernierEv = 0; vue = null; monde = null; estChasseur = null; ticAvant = 99; entrees.clear(); lacher(); };

function solo(role = -1, surprise = '') {
  quitter(); mode = 'solo'; monId = 'moi'; partie = new Partie(); partie.ajouter('moi', nomDe(), moi.perso, false, moi.tenue, moi.ban, moi.cin, monEmote(), moi.sur); partie.sansIntro = enTest;
  completer(); partie.total = MANCHES; reglerMode(enTest); partie.choisir(choixMap, surprise); if (role >= 0) partie.chefVoulu = role === 0 ? 0 : 1; partie.nouveauMatch(); lancee = true; va('jeu'); son.musique('partie');
}
const HASARD_BANS = BANNIERES.map((b, i) => i).filter(i => !BANNIERES[i].e); // Les robots ne portent jamais une bannière d'exploit.
// Les robots complètent toujours le groupe : six joueurs, quoi qu'il arrive.
function completer() { while (partie && partie.joueurs.length < MAX_JOUEURS) { const n = partie.joueurs.length; ajouterRobot(); if (partie.joueurs.length === n) break; } }
function libererPlace() { const i = robots.length - 1; if (i < 0) return false; partie.retirer(robots[i].id); entrees.delete(robots[i].id); robots.splice(i, 1); return true; }
let lotRobots = ''; function ajouterRobot() { const pris = partie.joueurs.map(j => j.perso), p = PERSOS.map((_, i) => i).filter(i => !pris.includes(i))[Math.floor(Math.random() * (PERSOS.length - new Set(pris).size))] ?? 0, id = 'robot' + (lotRobots = robots.length ? lotRobots : Date.now().toString(36)) + robots.length; if (partie.ajouter(id, 'Bot ' + PERSOS[p].nom, p, true, COMMUNES[Math.floor(Math.random() * COMMUNES.length)], HASARD_BANS[Math.floor(Math.random() * HASARD_BANS.length)], Math.floor(Math.random() * CINEMATIQUES.length))) robots.push(new Robot(id, moi.dif)); }

function quitter() { if (tuto) { tuto = null; $('jeu').classList.remove('tuto'); $('tuto').hidden = $('tutoFleche').hidden = $('tutoDoigt').hidden = true; document.querySelectorAll('#jeu .montre').forEach(e => e.classList.remove('montre')); } gala = null; if (nuit) { nuit = null; finNuit(); } if (film) finFilm(); viderBulles(); parleManche = ''; jeton++; lien?.quitter(); lien = null; mode = null; partie = null; robots = []; lancee = false; nettoyer(); }
const accueil = m => { quitter(); $('avis').textContent = m || ''; va(m ? 'enligne' : 'accueil'); son.musique('menu'); };
const MESSAGES = {
  acces: "Le jeu en ligne ne s'ouvre pas ici. Il faut être connecté à Claude et avoir été invité sur cette page. L'entraînement marche quand même.",
  reseau: 'Pas de connexion. Vérifie le Wi-Fi, puis réessaie.',
  barriere: "La partie existe, mais vos deux appareils n'arrivent pas à se parler. Mettez-vous tous sur le même Wi-Fi.",
};
const monEmote = () => (moi.danses.includes(moi.emote) ? moi.emote : 0) + (moi.danses.includes(PREMIERE) ? 16 : 0);
// Le son d'une emote. Sans droit confirmé, il ne sort que sur la page de test privée.
const jouerEmote = (i, vol) => { const e = EMOTES[i]; son.couper(); if (e?.son && (e.libre || surClaude())) son.fichier(e.son, vol, e.boucle ? dureeDe(i) : 0); };
const direQui = () => { if (lien && mode === 'invite') lien.publier({ n: nomDe(), c: moi.perso, k: moi.tenue, b: moi.ban, v: moi.cin, u: moi.sur, o: monEmote() }); if (partie && mode === 'hote') { const j = partie.joueurs.find(q => q.id === monId); if (j && !lancee) { j.perso = moi.perso; j.tenue = moi.tenue; j.ban = moi.ban; j.cin = moi.cin; j.sur = moi.sur; } if (j) j.emo = monEmote(); } if (partie && mode === 'solo') { const j = partie.joueurs.find(q => q.id === monId); if (j) j.emo = monEmote(); } };
const pause = ms => new Promise(r => setTimeout(r, ms));

async function connecter(code, hote) {
  quitter(); const j = jeton; $('avis').textContent = 'Connexion…'; $('creer').disabled = $('rejoindre').disabled = true;
  try {
    const l = await ouvrir(code, hote); if (j !== jeton) return l.quitter();
    lien = l; lien.siPerdu(() => { if (lien === l) accueil('La connexion a été coupée.'); });
    for (let i = 0; i < 50 && !lien.id; i++) { await pause(100); if (j !== jeton) return; }
    if (!lien.id) throw Object.assign(new Error(), { nom: 'acces' });
    monId = lien.id; codeActuel = code;
    if (hote) {
      mode = 'hote'; partie = new Partie(); partie.ajouter(monId, nomDe(), moi.perso, false, moi.tenue, moi.ban, moi.cin, monEmote(), moi.sur); lien.publier({ h: 1, n: nomDe(), c: moi.perso });
    } else {
      let h; for (let i = 0; i < 60 && !h; i++) { h = lien.autres().find(a => a.etat.h === 1); if (!h) await pause(100); if (j !== jeton) return; }
      if (!h) return accueil(`Personne n'a créé de partie avec le code ${code}. Vérifie les lettres.`);
      mode = 'invite'; recu = performance.now(); lien.publier({ n: nomDe(), c: moi.perso, k: moi.tenue, b: moi.ban, v: moi.cin, u: moi.sur, o: monEmote(), i: [0, 0, 0, 0, 0, 0] });
    }
    $('avis').textContent = ''; va('salon'); cleGens = '';
  } catch (e) { if (j === jeton) { if (e.nom === 'pris') { setTimeout(() => connecter(nouveauCode(), true)); return; } accueil(e.nom === 'introuvable' ? `Personne n'a créé de partie avec le code ${code}. Vérifie les lettres.` : MESSAGES[e.nom] || (surClaude() ? MESSAGES.acces : MESSAGES.reseau)); }; }
  finally { $('creer').disabled = $('rejoindre').disabled = false; }
}
document.querySelector('#enligne [data-va=accueil]').addEventListener('click', () => accueil());
$('creer').addEventListener('click', () => connecter(nouveauCode(), true));
$('rejoindre').addEventListener('click', () => { const c = $('code').value.trim().toUpperCase(); if (!/^[A-Z]{4}$/.test(c)) { $('avis').textContent = 'Le code contient 4 lettres.'; return; } connecter(c, false); });
// Sur le site public, le lien d'invitation contient déjà le code.
const accueilSite = () => dansAppli() ? SITE : location.href.split(/[?#]/)[0], adresse = () => accueilSite() + '?code=' + codeActuel;
$('inviter').addEventListener('click', () => { amis.ouvrir(); amis.chercher(); $('invitation').showModal(); montrerAmis(); }); $('invitationCroix').addEventListener('click', () => $('invitation').close());
$('lienEnvoyer').addEventListener('click', async () => { const b = $('lienEnvoyer'); try { if (!await partager({ titre: '12 heures pile', texte: `Rejoins-moi dans 12 heures pile, code ${codeActuel}`, url: adresse() })) { await navigator.clipboard.writeText(adresse()); b.textContent = 'Lien copié'; setTimeout(() => { b.textContent = 'Envoyer le lien'; }, 2000); } } catch { } });
$('lancer').addEventListener('click', () => { if (!partie) return; completer(); partie.total = MANCHES; reglerMode(); partie.nouveauMatch(); lancee = true; });
// --- Les morceaux de l'horloge : un nouveau chaque semaine de la saison. Ceux qu'on a ratés restent à trouver.
const ECLATS = [['Le premier coup', 'Celui que Gaston a sonné.'], ['La petite aiguille', 'Toujours en retard d’une heure.'], ['La grande aiguille', 'Elle court. Elle gagne jamais.'], ['Le balancier', 'Il dit non depuis cent ans.'], ['Le ressort', 'Attention aux doigts.'], ['Le treizième coup', 'Il ne voulait pas être trouvé.']];
const semaineEclat = k => { const d = debutSaison(); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + k * 7); }, eclatsManquants = () => ECLATS.map((e, k) => k).filter(k => !moi.eclats.includes(k) && new Date() >= semaineEclat(k)); let eclatVu = '';
// Un fragment : un cristal violet taillé, avec un bout de cadran pris dedans. etat : 2 trouvé, 1 à trouver, 0 pas encore arrivé.
function dessinerFragment(x, X, Y, r, etat = 2, tourne = 0) {
  const P = [[-.12, -1], [.42, -.62], [.62, .1], [.3, .82], [-.16, 1], [-.56, .46], [-.5, -.42]], F = [.06, -.12], K = etat > 1 ? ['#f0c8ff', '#b660ff', '#8a35e0', '#5d1cb0', '#7a2bd0', '#a24df5', '#d694ff'] : etat ? ['#7d5a9c', '#6a4590', '#573880', '#452b6b', '#4d3075', '#5f3f88', '#734f96'] : ['#40484f', '#384047', '#323a41', '#2c333a', '#30373e', '#363e45', '#3c454c'];
  x.save(); x.translate(X, Y); x.rotate(tourne); x.scale(r, r); x.lineJoin = 'round'; const tour = () => { x.beginPath(); P.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); };
  if (etat > 1) { x.shadowColor = '#c77dff'; x.shadowBlur = r * .5; } x.fillStyle = K[2]; tour(); x.fill(); x.shadowBlur = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; x.fillStyle = K[i]; x.beginPath(); x.moveTo(...F); x.lineTo(...p); x.lineTo(...q); x.closePath(); x.fill(); });
  x.strokeStyle = etat > 1 ? '#ffe08a' : etat ? '#9d86b0' : '#4d565d'; x.lineWidth = .075; x.lineCap = 'round'; x.beginPath(); x.arc(.06, 1.05, 1.02, -2.02, -1.12); x.stroke(); x.lineWidth = .06; for (const a of [-1.86, -1.57, -1.28]) { x.beginPath(); x.moveTo(.06 + Math.cos(a) * .92, 1.05 + Math.sin(a) * .92); x.lineTo(.06 + Math.cos(a) * .74, 1.05 + Math.sin(a) * .74); x.stroke(); }
  if (etat > 1) { x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = .07; x.beginPath(); x.moveTo(-.34, -.36); x.lineTo(-.14, -.74); x.stroke(); } x.strokeStyle = '#1d1023'; x.lineWidth = .1; tour(); x.stroke();
  if (etat < 2) { x.rotate(-tourne); x.fillStyle = etat ? '#f3dcff' : '#8d989e'; x.font = '400 .92px Ranchers, Impact, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.scale(.9, .9); x.lineWidth = .16; if (etat) { x.strokeText('?', .04, .06); x.fillText('?', .04, .06); } }
  x.restore();
}
const etatEclat = k => moi.eclats.includes(k) ? 2 : new Date() >= semaineEclat(k) ? 1 : 0;
// Le grand cadran : six places, et un cristal posé sur chaque fragment trouvé.
function dessinerCadran(c) {
  const x = c.getContext('2d'), R = c.width / 2; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.width); x.translate(R, R); const g = x.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, '#3a2160'); g.addColorStop(1, '#1b0f30'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, R * .97, 0, 7); x.fill(); x.strokeStyle = '#17101f'; x.lineWidth = R * .09; x.stroke(); x.strokeStyle = '#e4b548'; x.lineWidth = R * .05; x.beginPath(); x.arc(0, 0, R * .925, 0, 7); x.stroke();
  for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + k * Math.PI / 3, e = etatEclat(k); x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, R * .86, a + .03, a + Math.PI / 3 - .03); x.closePath(); x.fillStyle = e > 1 ? 'rgba(199,125,255,.42)' : e ? 'rgba(199,125,255,.16)' : 'rgba(255,255,255,.04)'; x.fill(); }
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `400 ${R * .13}px Ranchers, Impact, sans-serif`; for (let h = 1; h <= 12; h++) { const a = -Math.PI / 2 + h * Math.PI / 6; x.fillStyle = moi.eclats.includes(Math.floor((h % 12) / 2)) ? '#ffe9b0' : '#7f6a99'; x.fillText(h, Math.cos(a) * R * .79, Math.sin(a) * R * .79); }
  for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k + .5) * Math.PI / 3; dessinerFragment(x, Math.cos(a) * R * .46, Math.sin(a) * R * .46, R * .2, etatEclat(k), a + Math.PI / 2); } x.fillStyle = '#e4b548'; x.strokeStyle = '#17101f'; x.lineWidth = R * .03; x.beginPath(); x.arc(0, 0, R * .07, 0, 7); x.fill(); x.stroke();
}
function montrerEclats() {
  const n = moi.eclats.length, l = eclatsManquants(), petit = $('eclatsPetit').getContext('2d'); petit.clearRect(0, 0, 132, 150); dessinerFragment(petit, 64, 76, 60, 2, .16); $('eclatsNb').textContent = `${n} sur 6`; $('eclatsPoints').replaceChildren(...ECLATS.map((e, k) => { const i = document.createElement('i'); i.className = ['', 'la', 'oui'][etatEclat(k)]; return i; })); $('versEclats').setAttribute('aria-label', `Fragments de l’horloge : ${n} sur 6`); if (ecran !== 'eclats') return;
  dessinerCadran($('eclatsGrand')); $('eclatsCompte').textContent = `${n} sur 6`; $('eclatsListe').replaceChildren(...ECLATS.map(([nom, texte], k) => { const e = etatEclat(k), b = document.createElement('li'), d = document.createElement('canvas'), q = document.createElement('div'), t = document.createElement('b'), p = document.createElement('small'); b.className = ['', 'la', 'oui'][e]; d.width = 96; d.height = 104; dessinerFragment(d.getContext('2d'), 47, 52, 42, e, .16); t.textContent = nom; p.textContent = e > 1 ? `Trouvé ! ${texte}` : e ? 'À trouver maintenant, dans tes parties.' : `Arrive le ${enDate(semaineEclat(k)).replace(/ \d+$/, '')}.`; q.append(t, p); b.append(d, q); return b; }));
  $('eclatsTexte').textContent = n > 5 ? 'Elle est à toi, dans ton casier. La suite de l’histoire arrive.' : `Une tenue qui ne s’achète pas. Encore ${6 - n} fragment${6 - n > 1 ? 's' : ''}, et tu gagnes aussi la suite de l’histoire.`; const c = $('eclatsTenue').getContext('2d'); c.clearRect(0, 0, 288, 324); c.drawImage(portrait(moi.perso, false, TENUE_ECLATS), 0, 0, 288, 324);
}
function trouverEclat() { const k = eclatsManquants()[0]; if (k === undefined || essaiEnCours()) return; moi.eclats = [...moi.eclats, k].sort(); eclatVu = vue.graine + '/' + vue.manche; garder(); son.jouer('sacre'); annoncer(moi.eclats.length > 5 ? 'L’horloge est entière !' : `Fragment trouvé ! ${moi.eclats.length} sur 6`); montrerEclats(); montrerPerso(); }
$('versEclats').addEventListener('click', () => { va('eclats'); montrerEclats(); });
// --- Les modes : on choisit avant de jouer, comme on choisit une carte. Dans un salon, c'est le chef qui décide.
let modesD = 'accueil'; const nomMode = (m, f) => MODES[m].nom + (m === 'fun' && f.length ? ` (${f.length} règle${f.length > 1 ? 's' : ''})` : '');
function reglerMode(test = false) { if (!partie) return; partie.mode = test ? (ZONES[choixMap]?.bout ? 'horloge' : 'cache') : moi.mode; partie.funs = partie.mode === 'fun' ? [...moi.funs] : []; partie.eclats = !test; }
function montrerModes() {
  $('modeNom').textContent = MODES[moi.mode].nom; $('modeDetail').textContent = { cache: 'Tiens une minute', horloge: 'Cours vers la porte', fun: `${moi.funs.length} règle${moi.funs.length > 1 ? 's' : ''} allumée${moi.funs.length > 1 ? 's' : ''}` }[moi.mode]; $('versModes').dataset.mode = moi.mode; $('versModes').setAttribute('aria-label', `Mode de jeu : ${MODES[moi.mode].nom}. Toucher pour changer.`); $('modeImage').replaceChildren(document.querySelector(`#modesCartes [data-mode=${moi.mode}] svg`).cloneNode(true)); for (const b of $('modesCartes').children) { const k = b.dataset.mode; b.setAttribute('aria-checked', k === moi.mode); b.children[1].textContent = MODES[k].nom; b.children[2].textContent = MODES[k].texte; }
  $('funBoite').hidden = moi.mode !== 'fun'; $('modes').dataset.mode = moi.mode; for (const b of $('funListe').children) b.setAttribute('aria-pressed', moi.funs.includes(b.dataset.k)); $('funTexte').textContent = moi.funs.length ? 'Allume autant de règles que tu veux.' : 'Allume au moins une règle.'; $('modesOk').disabled = moi.mode === 'fun' && !moi.funs.length;
}
$('funListe').append(...Object.entries(FUNS).map(([k, [nom, texte]]) => { const b = document.createElement('button'), n = document.createElement('b'), p = document.createElement('small'); b.dataset.k = k; n.textContent = nom; p.textContent = texte; b.append(n, p); b.addEventListener('click', () => { moi.funs = moi.funs.includes(k) ? moi.funs.filter(q => q !== k) : [...moi.funs, k]; garder(); montrerModes(); son.jouer('clic'); }); return b; }));
for (const b of $('modesCartes').children) b.addEventListener('click', () => { moi.mode = b.dataset.mode; garder(); montrerModes(); son.jouer('clic'); });
const ouvrirModes = d => { modesD = d; montrerModes(); va('modes'); }; $('versModes').addEventListener('click', () => ouvrirModes('accueil')); $('salonMode').addEventListener('click', () => { if (mode === 'hote') ouvrirModes('salon'); }); $('modesRetour').addEventListener('click', () => { if (moi.mode === 'fun' && !moi.funs.length) moi.mode = 'cache'; montrerModes(); cleGens = ''; va(modesD); }); $('modesOk').addEventListener('click', () => { montrerModes(); cleGens = ''; va(modesD); });
// Choisir une map : seulement depuis l'onglet Test. Partout ailleurs, c'est le hasard.
let choixMap = -1, enTest = false; const essaiEnCours = () => !!tuto || (enTest && mode === 'solo') || vue?.mode === 'fun', /* Le mode Test et le mode Fun ne rapportent rien. */ listesMap = [...document.querySelectorAll('.choixMap')];
for (const l of listesMap) { l.append(new Option('Au hasard', -1), ...ZONES.flatMap((z, i) => z.secrete ? [] : [new Option(`${z.nom} (${z.genre.toLowerCase()})`, i)])); l.addEventListener('change', () => { reglerMap(+l.value); if (l.id === 'mapEnJeu') changerMap(); }); }
function reglerMap(i) { choixMap = i; for (const l of listesMap) l.value = i; }
function changerMap() { if (mode !== 'solo' || !partie) return; reglerMode(true); partie.choisir(choixMap); partie.nouvelleManche(); va('jeu'); }
$('mapSuivante').addEventListener('click', () => { if (mode !== 'solo' || !partie) return; { let i = partie.zone; do i = (i + 1) % ZONES.length; while (ZONES[i].secrete); reglerMap(i); } changerMap(); });
$('autreRole').addEventListener('click', () => { if (mode !== 'solo' || !partie) return; const n = partie.joueurs.length, i = partie.joueurs.findIndex(j => j.id === monId), chasseur = partie.joueurs[i].eq === 0; partie.choisir(partie.zone); partie.tour = i + n - (chasseur ? 0 : 1); partie.nouvelleManche(); partie.choisir(choixMap); va('jeu'); });
// L'onglet Test : une touche sur une map la lance, avec le rôle, les robots et la surprise choisis.
const essai = { role: 1 };
// Les pièces et les emotes. Tout est gardé sur l'appareil.
let finies = 0, surScene = false; const gestes = new Map(), bouger = i => { apercu = { e: i, t: performance.now() / 1000 }; jouerEmote(i, .8); };
// La rareté, écrite sur sa couleur.
const rarete = r => { const e = document.createElement('em'); e.className = 'rar'; e.textContent = RARETES[r].nom; e.style.setProperty('--r', RARETES[r].k); return e; };
const touche = (nom, f, sous) => { const b = document.createElement('button'); b.className = 'petit'; b.append(nom); if (sous) { const p = document.createElement('small'); p.textContent = sous; b.append(p); } b.addEventListener('click', f); return b; };
function montrerPieces() { $('mesGongs').textContent = moi.gongs; $('mesTickets').textContent = moi.tickets.n;
  document.querySelectorAll('.bourse b').forEach(b => { b.textContent = moi.pieces; });
  $('emotes').lastElementChild.replaceChildren(...moi.danses.map(i => boutonEmote(i)));
  const dessin = (l, h, f) => { const c = document.createElement('canvas'); c.width = l; c.height = h; f(c.getContext('2d')); return c; };
  $('mesBans').replaceChildren(...BANNIERES.flatMap((q, i) => { if (!aMoiBan(i)) return []; const b = document.createElement('button'); b.append(dessin(220, 64, x => banniere(x, 3, 3, 214, 58, i, q.nom)), rarete(q.r || 0)); b.setAttribute('aria-label', q.nom); b.setAttribute('aria-pressed', i === moi.ban); b.addEventListener('click', () => essayer('b' + i)); return [b]; }));
  $('mesCins').replaceChildren(...CINEMATIQUES.flatMap((q, i) => { if (!aMoiCin(i)) return []; const b = touche(q.nom, () => essayer('v' + i)); b.prepend(dessin(132, 184, x => carte(x, 132, 184, { nom: '', ban: moi.ban, cin: i }, portrait(moi.perso, false, 0), 2))); b.setAttribute('aria-pressed', i === moi.cin); return [b]; }));
  $('mesSurs').replaceChildren(...SURNOMS.flatMap((q, i) => { if (!aMoiSur(i)) return []; const b = touche(q.nom, () => essayer('n' + i)); b.style.setProperty('--r', couleurSurnom(i)); b.setAttribute('aria-pressed', i === moi.sur); return [b]; }));
  $('mesEmotes').replaceChildren(...moi.danses.map(i => { const b = touche(EMOTES[i].nom, () => essayer('e' + i)); b.prepend(vueEmote(i)); b.setAttribute('aria-pressed', i === moi.emote); return b; })); montrerCompte();
  $('mesCris').replaceChildren(...mesBruits().map(i => { const b = touche(CRIS[i].nom, () => { moi.cri = i; garder(); montrerPieces(); son.jouer('cri' + i, .8); }); b.setAttribute('aria-pressed', i === moi.cri); return b; }));
}
// Les photos des emotes se font une seule fois, quand on arrive dessus.
const vuesEmotes = new Map(), regardE = new IntersectionObserver(l => { for (const e of l) if (e.isIntersecting) { regardE.unobserve(e.target); e.target.getContext('2d').drawImage(photoEmote(e.target.quoi, 0, 0), 0, 0, 200, 200); } }, { rootMargin: '80px' });
function vueEmote(i, ou = 'c') { const k = ou + i; if (!vuesEmotes.has(k)) { const c = document.createElement('canvas'); c.width = c.height = 200; c.quoi = i; c.className = 'vueE'; vuesEmotes.set(k, c); regardE.observe(c); } return vuesEmotes.get(k); }
// Le casier : une catégorie à la fois. Les variantes de lune sont pour Séléné seulement.
const tenuesPour = p => TENUES.map((n, i) => i).filter(i => p === APRES.skin || !APRES.tenues.includes(i));
function montrerCompte() { const q = { Skins: ['Tes skins', PERSOS.filter((p, i) => aMoiSkin(i)).length, PERSOS.length], Tenues: [`Les tenues de ${PERSOS[moi.perso].nom}`, TENUES.filter((n, i) => aMoiTenue(i)).length, 0], Bans: ['Tes bannières', BANNIERES.filter((b, i) => aMoiBan(i)).length, BANNIERES.length], Cins: ['Tes cinématiques', CINEMATIQUES.filter((b, i) => aMoiCin(i)).length, CINEMATIQUES.length], Surs: ['Tes surnoms', SURNOMS.filter((b, i) => i && aMoiSur(i)).length, SURNOMS.length - 1], Emotes: ['Tes emotes', moi.danses.length, EMOTES.length] }[$('ongletSkins').dataset.cas], b = document.createElement('b'); b.textContent = q[2] ? `${q[1]} sur ${q[2]}` : q[1]; $('casTitre').replaceChildren(q[0], b); const c = $('ongletSkins').dataset.cas; $('versMesSkins').firstChild.data = `Voir ${{ Skins: 'tous les skins', Tenues: 'toutes les tenues', Bans: 'toutes les bannières', Surs: 'tous les surnoms', Cins: 'toutes les cinématiques', Emotes: 'toutes les emotes' }[c]}`; if (c === 'Tenues') { const T = tenuesPour(moi.perso); $('mesSkinsEtat').textContent = `${T.filter(i => aMoiTenue(i)).length} à toi sur ${T.length}`; } else $('mesSkinsEtat').textContent = `${q[1]} à toi sur ${q[2]}`; if (ecran === 'collectionTout') montrerCollection(); }
const CASIERS = { Skins: 'Skins', Tenues: 'Tenues', Bannières: 'Bans', Surnoms: 'Surs', Cinéma: 'Cins', Emotes: 'Emotes' };
$('casiers').append(...Object.keys(CASIERS).map((n, i) => { const b = touche(n, () => { $('ongletSkins').dataset.cas = CASIERS[n]; montrerCompte(); [...$('casiers').children].forEach(q => q.setAttribute('aria-selected', q === b)); $('ongletSkins').scrollTop = 0; carteVue = null; montrerPerso(); }); b.prepend(dessinSvg('cas' + CASIERS[n])); b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', !i); return b; }));
// --- La boutique. Un article : une lettre (t tenue, s skin, e emote, c cri, p pack) et son numéro.
const RAYONS = { Packs: 'p', Skins: 's', Tenues: 't', Emotes: 'e', Bannières: 'b', Surnoms: 'n', Cinématiques: 'v', Code: '' }, DESSINS_RAYONS = { Packs: 'casPacks', Skins: 'casSkins', Tenues: 'casTenues', Emotes: 'casEmotes', Bannières: 'casBans', Surnoms: 'casSurs', Cinématiques: 'casCins', Code: 'casCode' }, LISTES = { t: 'habits', s: 'skins', e: 'danses', c: 'bruits', b: 'bans', v: 'cins', n: 'surs' }; let rayon = 'Packs', vu = '';
let aPayer = '', jour = jourDe(), PACKS = packsDuJour(jour, BANNIERES.map(b => b.p), CINEMATIQUES.map(b => b.p)), SKINS = skinsDuJour(jour), HABITS = tenuesDuJour(jour), NOMS_JOUR = surnomsDuJour(jour);
// La règle : en pièces, seulement ce qui est en boutique aujourd'hui. Le reste s'achète en Gongs.
const enBoutique = k => { const i = +k.slice(1); return k[0] === 's' ? SKINS.includes(i) : k[0] === 't' ? HABITS.includes(i) : k[0] === 'n' ? NOMS_JOUR.includes(i) : true; };
const dansPack = i => PACKS[i].dans, pour = l => l.reduce((a, b) => a + b, 0).toLocaleString('fr-FR', { maximumFractionDigits: 2 }) + ' %';
// Le prix du prochain ticket, et ce qu'il en reste à acheter aujourd'hui. Zéro : plus rien avant minuit.
let lotTickets = 1; $('achat').addEventListener('close', () => { lotTickets = 1; }); const enCadeaux = n => n > 1 ? `${n} cadeaux` : 'Un cadeau', enTickets = n => `${n} ticket${n > 1 ? 's' : ''}`;
// Le ticket gratuit du jour, donné dès qu'on ouvre le jeu ou à minuit.
function ticketDuJour() { const t = moi.tickets; if (t.jour === jourDe()) return false; t.jour = jourDe(); t.n++; garder(); return true; }
// prix : en pièces, gongs : en Gongs, tickets : en tickets. Vide : ça ne se paie pas comme ça.
const infos = k => {
  const i = +k.slice(1), a = moi[LISTES[k[0]]]?.includes(i);
  if (k[0] === 'l') return { nom: lotTickets > 1 ? `${lotTickets} tickets Pleine lune` : 'Ticket Pleine lune', prix: PRIX_TICKET * lotTickets, aToi: false, texte: `Pour les roues. ${PRIX_TICKET} pièces le ticket, et un gratuit chaque jour.` };
  if (k[0] === 'r') return { nom: 'La roue de minuit', tickets: ROUE.prix, aToi: false, texte: '' };
  if (k[0] === 'x') { const q = SURPRISES_PACKS[i], m = GARANTI - moi.packs.sans; return { nom: q.nom, tickets: q.prix, aToi: false, texte: `${enCadeaux(q.cadeaux)} au hasard. À chaque fois : bannière ${pour(q.bans)}, skin ${pour(q.skins)}, tenue ${pour([q.parts[0]])}, cinématique ${pour([q.parts[1]])}, surnom ${pour([q.parts[2]])}, sinon des pièces ou des Gongs. Ultra nuit assurée dans ${m} roue${m > 1 ? 's' : ''} au plus.` }; }
  if (k[0] === 'T') { const n = PERSOS.filter((q, p) => !aMoiTenue(i, p)).length; return { nom: TENUES[i] + ' pour tous les skins', prix: PRIX_TENUES[i], aToi: !n }; }
  if (k[0] === 't') { const p = i / HAB | 0, t = i % HAB, n = PERSOS[p].nom; return { nom: TENUES[t], prix: PRIX_TENUES[t], gongs: enGongs(PRIX_TENUES[t]), aToi: aMoiSkin(p) && aMoiTenue(t, p), manque: aMoiSkin(p) ? '' : n, texte: `${TENUES[t]}, ${RARETES[RARETE_T[t]].nom.toLowerCase()}. Pour ${n} seulement.` }; }
  if (k[0] === 's') return { nom: PERSOS[i].nom, prix: PRIX_SKINS[i], gongs: GONGS_SKINS[i], aToi: a, texte: `${PERSOS[i].nom}, ${PERSOS[i].espece}, ${RARETES[RARETE[i]].nom.toLowerCase()}. Caché : ${PERSOS[i].proie[1].toLowerCase()}. Chasseur : ${PERSOS[i].chasse[1].toLowerCase()}.` };
  if (k[0] === 'e') return { nom: EMOTES[i].nom, prix: EMOTES[i].prix, gongs: EMOTES[i].prix && enGongs(EMOTES[i].prix), aToi: a, texte: EMOTES[i].texte }; if (k[0] === 'c') return { nom: CRIS[i].nom, prix: CRIS[i].prix, aToi: a || !CRIS[i].prix, texte: CRIS[i].texte };
  if (k[0] === 'b') return { nom: BANNIERES[i].nom, prix: BANNIERES[i].p, gongs: BANNIERES[i].g, aToi: aMoiBan(i), texte: `${RARETES[BANNIERES[i].r || 0].nom}. Ta bannière porte ton nom au début de chaque partie.` }; if (k[0] === 'v') return { nom: CINEMATIQUES[i].nom, prix: CINEMATIQUES[i].p, gongs: CINEMATIQUES[i].g, aToi: aMoiCin(i), texte: CINEMATIQUES[i].texte };
  if (k[0] === 'n') return { nom: SURNOMS[i].nom, prix: SURNOMS[i].p, gongs: SURNOMS[i].g, aToi: aMoiSur(i), texte: `${RARETES[SURNOMS[i].r].nom}. Tout le monde le lit sous ton nom.` };
  // Pack : la somme du prix de tout ce qu'il contient, divisée par 2. Toujours, même si on en a déjà une partie.
  const l = dansPack(i), prixDe = q => q[0] === 'T' ? PRIX_TENUES[+q.slice(1)] : infos(q).prix, somme = l.reduce((n, q) => n + prixDe(q), 0); const moitie = Math.ceil(somme / 10) * 5; return { nom: PACKS[i].nom, prix: moitie, gongs: enGongs(moitie), avant: somme, aToi: l.every(q => infos(q).aToi), texte: `${PACKS[i].texte} ${l.map(q => `${infos(q).nom} ${prixDe(q)}${infos(q).aToi ? ' (déjà à toi)' : ''}`).join(' + ')} = ${somme}, à moitié prix.` };
};
const vendus = L => L.map((q, i) => i).filter(i => L[i].p || L[i].g).sort((a, b) => (L[a].g || 0) - (L[b].g || 0));
const contenu = l => l === 's' ? SKINS.map(i => 's' + i) : l === 'p' ? ['l0', 'r0', 'x0', 'x1', ...PACKS.map((p, i) => 'p' + i).sort((a, b) => infos(a).prix - infos(b).prix)] : l === 't' ? HABITS.map(k => 't' + k) : l === 'b' ? vendus(BANNIERES).map(i => 'b' + i) : l === 'n' ? NOMS_JOUR.map(i => 'n' + i) : l === 'v' ? vendus(CINEMATIQUES).map(i => 'v' + i) : (l === 'e' ? EMOTES : CRIS).map((p, i) => l + i).filter(k => k[0] === 'e' ? EMOTES[+k.slice(1)].prix !== null : infos(k).prix).sort((a, b) => infos(a).prix - infos(b).prix);
// Le titre au-dessus d'un groupe d'articles.
const itemsPack = i => dansPack(i).map(q => q[0] === 'T' ? 't' + (PACKS[i].pose * HAB + +q.slice(1)) : q);
const titreDe = k => 'lrx'.includes(k[0]) ? 'Tente ta chance' : k[0] === 'p' ? 'Packs du jour, à moitié prix' : '';
// Dans un pack, c'est le skin du jour qui pose, pas celui du joueur.
const dansK = (k, l) => { const c = k[0] === 'p' ? dansPack(+k.slice(1)) : [k], T = c.find(q => q[0] === 'T'); return l === 't' && T ? 't' + (+(c.find(q => q[0] === 's') || 's' + (PACKS[+k.slice(1)]?.pose ?? moi.perso)).slice(1) * HAB + +T.slice(1)) : c.find(q => q[0] === l); }, dansVu = l => dansK(vu, l);
// Un article touché s'affiche en grand, au milieu de l'écran. Une croix pour partir, un bouton pour l'équiper ou l'acheter. Le même pour la boutique et le casier.
let grandAnime = null; $('grand').addEventListener('close', () => { grandAnime = null; son.couper(); });
const porte = k => { const i = +k.slice(1); return k[0] === 't' ? (i / HAB | 0) === moi.perso && i % HAB === moi.tenue : k[0] === 's' ? i === moi.perso : k[0] === 'b' ? i === moi.ban : k[0] === 'v' ? i === moi.cin : k[0] === 'n' ? i === moi.sur : k[0] === 'e' ? i === moi.emote : k[0] === 'c' && i === moi.cri; };
function equiper(k) { const i = +k.slice(1); if (k[0] === 't') porter(i / HAB | 0, i % HAB); if (k[0] === 's') porter(i, moi.portees[i] || 0); if (k[0] === 'b') moi.ban = i; if (k[0] === 'v') moi.cin = i; if (k[0] === 'n') moi.sur = i; if (k[0] === 'e') moi.emote = i; if (k[0] === 'c') moi.cri = i; garder(); direQui(); montrerPieces(); montrerPerso(); montrerMesSkins(); if (ecran === 'collectionTout') montrerCollection(); son.jouer('attrape', .7); }
const SORTE = { s: 'Skin', t: 'Tenue', b: 'Bannière', v: 'Cinématique', n: 'Surnom', e: 'Emote', p: 'Pack du jour', x: 'Roue', c: 'Bruit' };
// Le dessin vivant de la fiche : la carte du joueur pour une bannière, un surnom ou une cinématique, la danse pour une emote.
function figureVivante(k) {
  const i = +k.slice(1), t0 = performance.now() / 1000 + .15, c = document.createElement('canvas');
  if ('bvn'.includes(k[0])) { c.width = 440; c.height = 616; const q = { nom: nomDe(), ban: k[0] === 'b' ? i : moi.ban, cin: k[0] === 'v' ? i : moi.cin, sur: k[0] === 'n' ? i : moi.sur }, im = portrait(moi.perso, false, moi.tenue, 2); grandAnime = t => carte(c.getContext('2d'), 440, 616, q, im, Math.max(.01, (t - t0) % 6)); c.className = 'enCarte'; }
  else if (k[0] === 'e') { c.width = c.height = 480; const D = dureeDe(i); grandAnime = t => filmerEmote(c, i, moi.perso, moi.tenue, Math.max(0, t - t0) % (D + .5) < D ? Math.max(0, t - t0) % (D + .5) : D - .02); jouerEmote(i, .8); }
  else if (k[0] === 'p') { c.width = 520; c.height = 560; const l = itemsPack(i); grandAnime = t => montrerPack(c.getContext('2d'), 520, 560, l, t - t0); }
  else if (k[0] === 'x') { c.width = 560; c.height = 300; const l = melange(i); grandAnime = t => dessinerRoue(c.getContext('2d'), 560, 300, l, (t - t0) * .8, styleCase); }
  else if (k[0] === 'c') { c.width = 288; c.height = 324; c.getContext('2d').drawImage(portrait(moi.perso, false, moi.tenue), 0, 0); }
  else { const [p, h] = k[0] === 's' ? [i, moi.portees[i] || 0] : [i / HAB | 0, i % HAB]; return planche(576, 648, x => x.drawImage(portrait(p, false, h, 2), 0, 0, 576, 648)); }
  return c;
}
function essayer(k) {
  if (k === 'r0') return ouvrirRoue(); if (k === 'l0') { lotTickets = 1; return demander(k); }
  const a = infos(k), i = +k.slice(1), fermer = f => () => { $('grand').close(); f(); }, boutons = []; if (k[0] === 'c') son.jouer('cri' + i, .8); else if (k[0] !== 'e') son.jouer('pouf', .4);
  if (a.aToi && 'tsbvenc'.includes(k[0])) boutons.push(porte(k) ? ['Équipé', null] : ['Équiper', fermer(() => equiper(k)), '', 'oui']);
  else if (a.aToi) boutons.push(['Déjà à toi', null]); else if (a.manque) boutons.push([`Il te faut d’abord ${a.manque}`, null]);
  else if (a.tickets) boutons.push(['Tourner', fermer(() => demander(k)), `${enTickets(a.tickets)}, tu en as ${moi.tickets.n}`, 'oui']);
  else boutons.push(['Acheter', fermer(() => demander(k)), prixCourt({ p: enBoutique(k) && a.prix, g: a.gongs }), 'oui']);
  { const c = k[0] === 'p' ? 'p' + (jour * 10 + i) : k; if (cadeauBon(c)) boutons.unshift(boutonOffrir(c)); }
  grandAnime = null; const s = k[0] === 's' && PERSOS[i]; ouvrirGrand({ figure: figureVivante(k), r: 'stbne'.includes(k[0]) ? rareteDe(k) : -1, sur: s ? s.espece : k[0] === 't' ? `Tenue pour ${PERSOS[i / HAB | 0].nom}` : SORTE[k[0]], nom: a.nom, texte: s ? s.mot : a.texte || '', pouvoirs: s && [[enRecharge('Caché', i, false), s.proie[1], s.proie[2]], [enRecharge('Chasseur', i, true), s.chasse[1], s.chasse[2]]], boutons });
}
// Les images de la boutique : dessinées une seule fois, et seulement quand on arrive dessus en descendant.
const vignettes = new Map(), regard = new IntersectionObserver(l => { for (const e of l) if (e.isIntersecting) { regard.unobserve(e.target); const [p, t] = e.target.quoi; e.target.getContext('2d').drawImage(portrait(p, false, t), 0, 0, 144, 162); } }, { root: $('ongletBoutique'), rootMargin: '200px' });
const vignette = (p, t) => { const k = p * HAB + t; if (!vignettes.has(k)) { const c = document.createElement('canvas'); c.width = 144; c.height = 162; c.quoi = [p, t]; vignettes.set(k, c); regard.observe(c); } return vignettes.get(k); };
// --- Le guide : les chapitres à gauche, la page à droite.
let chapitre = 0;
function montrerGuide(n = chapitre) {
  chapitre = Math.max(0, Math.min(GUIDE.length - 1, n)); const g = GUIDE[chapitre], page = $('guidePage');
  if (!$('guideListe').children.length) $('guideListe').append(...GUIDE.map((q, i) => { const b = mot('button', q.fort ? 'fort' : '', q.titre); b.setAttribute('role', 'tab'); b.addEventListener('click', () => { montrerGuide(i); son.jouer('clic'); }); return b; })); [...$('guideListe').children].forEach((b, i) => { b.setAttribute('aria-selected', i === chapitre); if (i === chapitre) b.scrollIntoView({ block: 'nearest' }); });
  const liste = l => { const d = mot('ul', 'cases', ''); d.append(...l.map(([a, t]) => { const e = document.createElement('li'); e.append(mot('b', '', a)); if (t) e.append(mot('span', '', t)); return e; })); return d; };
  page.replaceChildren(mot('h3', 'titre', g.titre), ...g.blocs.map(q => { if (typeof q === 'string') return mot('p', '', q); if (q.t) return mot('h4', '', q.t); if (q.astuce) return mot('p', 'astuce', q.astuce); if (q.l) return liste(q.l); if (q.n) { const d = document.createElement('ol'); d.append(...q.n.map(t => mot('li', '', t))); return d; } const P = PERSOS[moi.perso], d = mot('div', 'moiPouvoirs', ''); d.append(vignetteXL(moi.perso, moi.tenue), liste([[`${P.nom} caché : ${P.proie[1]}`, P.proie[2]], [`${P.nom} chasseur : ${P.chasse[1]}`, P.chasse[2]]])); return d; }));
  page.scrollTop = 0; $('guideNum').textContent = `${chapitre + 1} sur ${GUIDE.length}`; $('guideAvant').disabled = !chapitre; $('guideApres').disabled = chapitre === GUIDE.length - 1;
}
$('guideAvant').addEventListener('click', () => montrerGuide(chapitre - 1)); $('guideApres').addEventListener('click', () => montrerGuide(chapitre + 1)); $('versGuide').addEventListener('click', () => { $('tiroir').close(); va('guide'); montrerGuide(0); }); $('gongsGuide').addEventListener('click', () => { va('guide'); montrerGuide(GUIDE.findIndex(g => g.titre.startsWith('Pièces'))); });
// --- Le menu à trois traits : un panneau qui glisse depuis le bord, avec ses onglets sur le côté.
$('versMenu').addEventListener('click', () => $('tiroir').showModal()); $('tiroirCroix').addEventListener('click', () => $('tiroir').close());
for (const n of ['tiroir', 'invitation']) $(n).addEventListener('click', e => { if (e.target === $(n)) $(n).close(); });
$('tiroir').querySelectorAll('nav button').forEach(b => b.addEventListener('click', () => { $('tiroir').querySelectorAll('nav button').forEach(q => q.setAttribute('aria-selected', q === b)); for (const n of ['Infos', 'Reglages']) $('tir' + n).hidden = n !== b.dataset.t; }));
$('tiroir').querySelector('[data-va=aide]').addEventListener('click', () => $('tiroir').close());
// --- Mes amis. Tout passe par amis.js ; ici, seulement l'affichage.
const amis = creerAmis({ moi, garder, etat: () => ({ nom: nomDe(), perso: moi.perso, tenue: moi.tenue, sur: moi.sur, ou: ['jeu', 'menuPause', 'fin'].includes(ecran) ? 'partie' : ecran === 'salon' ? 'salon' : 'libre' }), change: () => { clearTimeout(amisRedessin); amisRedessin = setTimeout(montrerAmis, 60); }, recu: amisRecu });
let amisRedessin = 0, toastFin = 0, ouAvant = '';
const teteAmi = a => planche(96, 108, x => x.drawImage(portrait(Math.min(PERSOS.length - 1, a.perso), false, Math.min(TENUES.length - 1, a.tenue)), 0, 0, 96, 108));
function ligneAmi(a, ...boutons) { const d = document.createElement('div'), n = document.createElement('span'), b = document.createElement('b'), s = document.createElement('small'); d.className = 'ami'; b.textContent = a.nom; s.textContent = a.sous ?? surnomDe(a.sur); n.append(b, s); d.append(teteAmi(a), n, ...boutons); return d; }
const petit = (t, f, c = '') => { const b = document.createElement('button'); b.type = 'button'; b.className = 'petit ' + c; b.textContent = t; b.addEventListener('click', f); return b; };
// Ce qu'on a déjà vu : le petit numéro sur « Mes amis » disparaît. Il revient seulement s'il y a du nouveau.
const amisVus = new Set(); let ongletAmis = 'Liste'; const texteDe = (n, t, c = '') => { const e = document.createElement(n); e.textContent = t; if (c) e.className = c; return e; };
function voirOngletAmis(n) { ongletAmis = n; $('amisAvis').textContent = ''; $('amisOnglets').querySelectorAll('button').forEach(b => b.setAttribute('aria-selected', b.dataset.a === n)); $('amisPage').querySelectorAll('.boiteA').forEach(b => { b.hidden = b.dataset.a !== n; }); $('amisPage').scrollTop = 0; montrerAmis(); }
$('amisOnglets').querySelectorAll('button').forEach(b => b.addEventListener('click', () => { son.jouer('tic', .6); voirOngletAmis(b.dataset.a); }));
function montrerAmis() {
  const M = moi.amis, l = M.l.map(a => ({ ...a, e: amis.enLigne(a.code) })), en = l.filter(a => a.e).length, d = M.demandes.length; { const E = l.filter(a => a.e).map(a => a.code), Q = M.demandes.map(a => 'd' + a.code); if (ecran === 'amis') { if (ongletAmis === 'Liste') E.forEach(q => amisVus.add(q)); if (ongletAmis === 'Demandes') Q.forEach(q => amisVus.add(q)); } const e2 = E.filter(q => !amisVus.has(q)).length, d2 = Q.filter(q => !amisVus.has(q)).length; $('amisPoint').hidden = !d2 && !e2; $('amisPoint').textContent = d2 ? '+' + d2 : e2; $('amisPoint').classList.toggle('demande', !!d2); }
  if ($('invitation').open) montrerInvitation(l);
  if (ecran !== 'amis') return; const s = amis.statut(); $('amisCompte').textContent = l.length ? `${en} en ligne` : ''; $('monCodeAmi').textContent = joli(M.code); $('demandesNb').hidden = !d; $('demandesNb').textContent = '+' + d;
  if (!amisPossibles()) $('amisAvis').textContent = 'Ici, c’est la page de test. Les amis marchent sur le site du jeu.'; else if (s === 'ailleurs') $('amisAvis').textContent = 'Ton jeu est déjà ouvert dans un autre onglet. Ferme-le pour voir tes amis ici.'; else if (s === 'coupe') $('amisAvis').textContent = 'Pas de connexion pour l’instant. On réessaie tout seul.';
  $('attenteTitre').hidden = !M.attente.length; $('amisAttente').replaceChildren(...M.attente.map(c => { const q = texteDe('div', `${joli(c)} : pas encore de réponse. `, 'attend'); q.append(petit('Annuler', () => amis.annuler(c))); return q; }));
  $('amisDemandes').replaceChildren(...(d ? M.demandes.map(a => ligneAmi({ ...a, sous: surnomDe(a.sur) || joli(a.code) }, petit('Accepter', () => amis.accepter(a.code), 'oui'), petit('Refuser', () => amis.refuser(a.code), 'non'))) : [texteDe('p', 'Aucune demande. Quand quelqu’un écrit ton code, sa demande arrive ici.')]));
  l.sort((a, b) => !!b.e - !!a.e || a.nom.localeCompare(b.nom)); $('amisListe').replaceChildren(...l.map(a => { const mots = { libre: 'En ligne', salon: 'Prépare une partie', partie: 'En pleine partie' }, n = moi.cadeaux.envois.filter(q => q.a === a.code).length, r = ligneAmi({ ...a, sous: (a.e ? mots[a.e.ou] : 'Pas là') + (n ? `. ${n} cadeau${n > 1 ? 'x' : ''} en route` : '') }, ...(a.e?.ou === 'libre' ? [petit('Inviter', e => inviterAmi(a, e.target), 'oui')] : []), petit('Retirer', e => { if (e.target.dataset.sur) { moi.cadeaux.envois.filter(q => q.a === a.code).forEach(reprendre); return amis.retirer(a.code); } e.target.dataset.sur = 1; e.target.textContent = 'Sûr ?'; setTimeout(() => { if (e.target.isConnected) { delete e.target.dataset.sur; e.target.textContent = 'Retirer'; } }, 3000); }, 'non')); r.classList.toggle('la', !!a.e); return r; }));
  if (!l.length) $('amisListe').append(texteDe('p', 'Personne pour l’instant.'), petit('Ajouter un ami', () => voirOngletAmis('Ajout'), 'oui'));
}
// Inviter depuis le salon : la liste d'amis s'ouvre par-dessus, sans quitter la partie.
function montrerInvitation(l) {
  l.sort((a, b) => !!b.e - !!a.e || a.nom.localeCompare(b.nom)); const mots = { salon: 'Prépare une partie', partie: 'En pleine partie' }, s = amis.statut();
  $('invitationListe').replaceChildren(...l.map(a => { const r = ligneAmi({ ...a, sous: a.e ? mots[a.e.ou] || 'En ligne' : 'Pas là' }, ...(a.e?.ou === 'libre' ? [petit('Inviter', e => { const b = e.target; invites.set(a.code, Date.now()); b.disabled = true; b.textContent = 'Envoyé'; if (!amis.inviter(a.code, codeActuel)) { invites.delete(a.code); b.textContent = 'Parti'; } setTimeout(montrerAmis, 6100); }, 'oui')] : [])), b = r.querySelector('button'); if (b && Date.now() - (invites.get(a.code) || 0) < 6000) { b.disabled = true; b.textContent = 'Envoyé'; } r.classList.toggle('la', !!a.e); return r; }));
  $('invitationTexte').textContent = !amisPossibles() ? 'Ici, c’est la page de test. Les amis marchent sur le site du jeu.' : s === 'coupe' ? 'Pas de connexion pour l’instant. On réessaie tout seul.' : !l.length ? 'Tu n’as pas encore d’ami. Ajoute-les dans « Mes amis », depuis le menu.' : l.some(a => a.e) ? 'Il reçoit l’invitation dans son jeu.' : 'Personne n’est en ligne. Ils doivent avoir le jeu ouvert.';
}
const invites = new Map();
async function inviterAmi(a, b) { b.disabled = true; b.textContent = 'Envoyé'; setTimeout(() => { if (b.isConnected) { b.disabled = false; b.textContent = 'Inviter'; } }, 6000); if (!(mode === 'hote' && !lancee && ecran === 'salon')) { await connecter(nouveauCode(), true); if (mode !== 'hote') return; } if (!amis.inviter(a.code, codeActuel)) toast(a, `${a.nom} vient de partir.`); }
function toast(a, t, ...boutons) { const o = $('toast'), x = o.firstElementChild.getContext('2d'); x.clearRect(0, 0, 96, 108); x.drawImage(teteAmi(a), 0, 0); o.children[1].textContent = t; const clos = () => { o.hidden = true; clearTimeout(toastFin); }; o.lastElementChild.replaceChildren(...boutons.map(([n, f, c]) => petit(n, () => { clos(); f(); }, c))); o.hidden = false; clearTimeout(toastFin); toastFin = setTimeout(clos, boutons.length ? 25000 : 4500); if (ecran !== 'jeu') son.jouer('bulle', .8); }
function amisRecu(quoi, a, code) {
  if (quoi === 'pret') return livrer(a.code); if (quoi === 'cadeau') return recevoirCadeau(a, code); if (quoi === 'merci') return cadeauArrive(a, code);
  if (quoi === 'demande') { if (ecran !== 'jeu') toast(a, `${a.nom} veut être ton ami.`, ['Voir', () => { va('amis'); voirOngletAmis('Demandes'); }, 'oui'], ['Plus tard', () => { }]); }
  else if (quoi === 'ami') toast(a, `${a.nom} et toi, vous êtes amis.`); else if (quoi === 'occupe') toast(a, `${a.nom} est en pleine partie.`);
  else if (quoi === 'invite') toast(a, `${a.nom} t’invite dans sa partie.`, ['Rejoindre', () => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); va('enligne'); connecter(code, false); }, 'oui'], ['Non merci', () => { }]);
}
$('versAmis').addEventListener('click', () => { moi.amis.vu = 1; garder(); va('amis'); voirOngletAmis(moi.amis.demandes.length ? 'Demandes' : 'Liste'); amis.ouvrir(); amis.chercher(); });
$('amiAjout').addEventListener('submit', e => { e.preventDefault(); if (!amisPossibles()) return; const c = propre($('amiCode').value), r = amis.demander(c); $('amisAvis').textContent = r || 'Demande envoyée. Il faut que ton ami l’accepte.'; if (!r) $('amiCode').value = ''; });
$('codeEnvoyer').addEventListener('click', async () => { const t = `Mon code d’ami dans 12 heures pile : ${joli(moi.amis.code)}`, b = $('codeEnvoyer'); try { if (!await partager({ titre: '12 heures pile', texte: t, url: accueilSite() })) { await navigator.clipboard.writeText(t); b.textContent = 'Copié'; setTimeout(() => { b.textContent = 'Envoyer mon code'; }, 2000); } } catch { } });
setInterval(() => { if (document.hidden) return; const q = [ecran === 'salon' ? 's' : ecran === 'jeu' ? 'j' : 'l', nomDe(), moi.perso, moi.tenue, moi.sur].join(); if (q !== ouAvant) { ouAvant = q; amis.publier(); montrerAmis(); } if (ecran === 'amis' || ecran === 'salon') amis.chercher(); }, 4000);
// --- Les six cadeaux du jour, tous visibles au-dessus de Jouer. Un par partie finie. Tout repart à minuit.
// moi.jours : j le jour, p les parties finies ce jour-là, n les cadeaux déjà pris.
const joursAJour = () => { if (moi.jours.j !== jourDe()) moi.jours = { j: jourDe(), p: 0, n: 0 }; return moi.jours; }, cadeauxOuverts = () => Math.min(RECOMPENSES.length, joursAJour().p);
const nomJour = c => c[0] === 'P' ? `${c.slice(1)} pièces` : enTickets(+c.slice(1)), figureJour = c => dessinSvg(c[0] === 'P' ? 'piece' : 'ticket'); let joursFin = 0;
const direJours = t => { $('joursTexte').textContent = t; clearTimeout(joursFin); joursFin = setTimeout(() => { $('joursTexte').textContent = 'Un par partie finie.'; }, 3500); };
function montrerJours() {
  { const e = etatFeu(moi.feu, jourDe()); $('feuNombre').textContent = e.n; $('versFeu').classList.toggle('eteint', !e.fait); $('versFeu').setAttribute('aria-label', `Tes flammes : ${e.n}. ${e.fait ? 'Allumées jusqu’à minuit' : 'À rallumer'}`); } const x = $('feuPetit').getContext('2d'); x.clearRect(0, 0, 60, 72); flamme(x, 30, 70, 62, 0);
  const { n, p } = joursAJour(), o = cadeauxOuverts();
  $('joursCases').replaceChildren(...RECOMPENSES.map((c, i) => { const b = document.createElement('button'), h = document.createElement('small'), d = document.createElement('span'), t = document.createElement('b'), pris = i < n, faut = i + 1 - p; b.className = pris ? 'pris' : i === n && i < o ? 'pret' : i < o ? 'ouvert' : i === o ? 'suite' : ''; h.textContent = `${i + 1} game${i ? 's' : ''}`; t.textContent = c.slice(1);
    b.setAttribute('aria-label', `Cadeau ${i + 1}, ${nomJour(c)} : ${pris ? 'pris' : i < o ? 'à prendre' : `encore ${faut} partie${faut > 1 ? 's' : ''}`}`); d.append(figureJour(c), t); b.append(h, d); b.addEventListener('click', () => toucherJour(i)); return b; }));
}
function toucherJour(i) {
  const l = joursAJour(), c = RECOMPENSES[i]; if (i < l.n) return direJours(l.n >= RECOMPENSES.length ? `Tout est pris. Les prochains dans ${avantMinuit()}.` : 'Celui-là, tu l’as déjà pris.');
  if (l.n >= cadeauxOuverts()) { const faut = i + 1 - l.p; son.jouer('rate', .5); return direJours(`${nomJour(c)} : encore ${faut} partie${faut > 1 ? 's' : ''}.`); }
  const q = RECOMPENSES[l.n], n = +q.slice(1), P = q[0] === 'P'; l.n++; if (P) moi.pieces += n; else moi.tickets.n += n; garder(); montrerPieces(); montrerRoue(); montrerJours(); fete([[nomJour(q), l.n < cadeauxOuverts() ? 'Il t’en reste à prendre.' : l.n >= RECOMPENSES.length ? 'C’était le dernier. À demain !' : 'Le suivant après ta prochaine partie.', () => figureSvg(P ? 'piece' : 'ticket', n)]]);
}
// Défis réussis et cadeaux du jour : après la partie, ils arrivent tout seuls, un par un. Tout est enregistré avant d'être montré : rien ne se perd si on ferme le jeu.
function offrir(suite = null) {
  if ($('recu').open || $('revele').open) return false; const l = [], pieces = (n, titre, texte) => { moi.pieces += n; l.push([titre, texte, () => figureSvg('piece', n)]); }; compterDefi('manches', 0); const d = moi.defis, L = defisDuJour(jourDe());
  for (const i of L) { const q = DEFIS[i]; if (d.pris.includes(i) || !(d.n[i] >= q.n)) continue; d.pris.push(i); moi.stats.defis++; moi.passe.xp += q.x; pieces(q.p, 'Défi réussi !', q.nom); }
  if (!d.bonus && L.every(i => d.pris.includes(i))) { d.bonus = true; moi.passe.xp += BONUS_DEFIS.x || 0; pieces(BONUS_DEFIS.p, 'Les cinq défis !', 'Tout est fait pour aujourd’hui.'); }
  const J = joursAJour(); while (J.n < cadeauxOuverts()) { const c = RECOMPENSES[J.n++], n = +c.slice(1); if (c[0] === 'P') pieces(n, 'Cadeau du jour', `Partie numéro ${J.n} aujourd’hui.`); else { moi.tickets.n += n; l.push(['Cadeau du jour', `${enTickets(n)} pour la roue.`, () => figureSvg('ticket', n)]); } }
  if (!l.length) return false; l.oui = 'Obtenir'; garder(); montrerPieces(); montrerRoue(); montrerPasse(); montrerDefis(); montrerJours(); fete(l, suite); return true;
}
// --- Les flammes. À la première visite du jour, Filou a froid : on allume le feu.
const FEU_AUTO = true; let feuT = null, premierePasse = false, gele = false, essaiGlace = false; /* feuT : quand le feu a été allumé, null s'il est éteint. gele : ses flammes sont perdues, Filou est dans un bloc de glace. */ const herosFeu = {};
function ouvrirFeu() {
  const e = etatFeu(moi.feu, jourDe()), s = n => n > 1 ? 's' : ''; feuT = e.fait ? performance.now() / 1000 - 9 : null; gele = e.perdu > 0; essaiGlace = false; $('feuEssai').hidden = !surClaude(); va('feu'); $('feuN').textContent = e.n; $('feuB').textContent = `${e.b}/${BOUCLIERS_MAX}`; $('feu').classList.toggle('allume', e.fait);
  const reste = SERIE_BOUCLIER - e.n % SERIE_BOUCLIER, suite = e.b < BOUCLIERS_MAX ? ` Encore ${reste} flamme${s(reste)} pour gagner un bouclier.` : ' Tes 2 boucliers sont prêts.';
  $('feuTexte').textContent = e.fait ? `Ton feu brûle depuis ${e.n} jour${s(e.n)}. Reviens demain.${suite}` : e.perdu ? `Le feu s’est éteint, et Filou a gelé. ${e.perdu > 1 ? `Tes ${e.perdu} flammes sont perdues.` : 'Ta flamme est perdue.'} Vite, sors-le de là !` : e.uses ? `${e.uses > 1 ? 'Tes 2 boucliers ont' : 'Un bouclier a'} protégé tes ${e.n} flammes. Il fait froid, vite !` : moi.feu.j < 0 ? 'Filou a froid. Allume le feu chaque jour pour gagner des flammes.' : 'Filou a froid. Tu allumes le feu ?';
  $('feuBouton').textContent = e.fait ? 'Retour' : gele ? 'Dégeler Filou' : 'Allumer le feu'; $('feuBouton').disabled = false;
}
$('versFeu').addEventListener('click', ouvrirFeu);
// Page de test seulement : voir Filou gelé. Rien n'est enregistré, les vraies flammes ne bougent pas.
$('feuEssai').addEventListener('click', () => { if (!surClaude()) return; essaiGlace = gele = true; feuT = null; $('feu').classList.remove('allume'); $('feuEssai').hidden = true; $('feuN').textContent = 0; $('feuTexte').textContent = 'Essai : voilà ce qu’on voit quand on perd ses flammes. Les tiennes ne bougent pas.'; $('feuBouton').textContent = 'Dégeler Filou'; });
$('feuBouton').addEventListener('click', () => {
  if (essaiGlace && feuT !== null) return ouvrirFeu(); if (!essaiGlace && etatFeu(moi.feu, jourDe()).fait) { va('accueil'); ouvrirOnglet('Jeu'); return; }
  const f = essaiGlace ? { ...feuVide(), n: 1 } : allumer(moi.feu, jourDe()), g = f.gagne; $('feuEssai').hidden = true; if (!essaiGlace) { delete f.gagne; moi.feu = f; garder(); } feuT = performance.now() / 1000; $('feu').classList.add('allume'); $('feuBouton').disabled = true; $('feuTexte').textContent = ''; son.jouer('fumee', .8); const G = gele ? 1300 : 0; if (gele) { for (const d of [450, 750, 1000]) setTimeout(() => son.jouer('toc', .5), d); setTimeout(() => son.jouer('paf', .9), FONTE * 1000); } setTimeout(() => son.jouer('attrape', .8), 500 + G);
  setTimeout(() => { $('feuN').textContent = f.n; const c = $('feuCompte'); c.classList.remove('la'); void c.offsetWidth; c.classList.add('la'); son.jouer('point', .9); }, 900 + G);
  setTimeout(() => { $('feuB').textContent = `${f.b}/${BOUCLIERS_MAX}`; const reste = SERIE_BOUCLIER - f.n % SERIE_BOUCLIER; $('feuTexte').textContent = g ? 'Un bouclier gagné ! Il protège tes flammes si tu rates un jour.' : `${f.n} flamme${f.n > 1 ? 's' : ''} !${f.b < BOUCLIERS_MAX ? ` Encore ${reste} pour un bouclier.` : ''}`; $('feuBouton').textContent = 'Super'; $('feuBouton').disabled = false; if (g) { $('feuBoucliers').classList.add('la'); son.jouer('bulle', .8); } }, 1500 + G);
});
const heros = (content, bleu) => herosFeu[content + '/' + bleu] ??= planche(288, 324, x => { x.drawImage(portrait(0, content, 0), 0, 0, 288, 324); if (bleu) { x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(70,140,235,.5)'; x.fillRect(0, 0, 288, 324); } });
function dessinerFeu(t) { const c = $('feuDessin'), d = Math.min(2, devicePixelRatio || 1), L = Math.round(c.clientWidth * d), H = Math.round(c.clientHeight * d); if (!L) return; if (c.width !== L || c.height !== H) { c.width = L; c.height = H; } dessinerSalon(c.getContext('2d'), L, H, t, feuT === null ? -1 : t - feuT, (a, b = false) => heros(a, b), .72 + .5 * Math.min(1, moi.feu.n / 30), gele); const f = $('feuFlamme').getContext('2d'); f.clearRect(0, 0, 100, 120); f.globalAlpha = $('feu').classList.contains('allume') ? 1 : .45; flamme(f, 50, 116, 102, t); f.globalAlpha = 1; }
// À minuit, de nouveaux packs arrivent, même si le jeu est resté ouvert.
const nouveauJour = () => { if (jourDe() === jour) return false; jour = jourDe(); ticketDuJour(); montrerPieces(); montrerJours(); PACKS = packsDuJour(jour, BANNIERES.map(b => b.p), CINEMATIQUES.map(b => b.p)); SKINS = skinsDuJour(jour); HABITS = tenuesDuJour(jour); NOMS_JOUR = surnomsDuJour(jour); if ('pstn'.includes(vu[0] || '-')) vu = ''; if ('pstn'.includes(aPayer[0] || '-')) { aPayer = ''; $('achat').close(); } return true; };
const avantMinuit = () => { const d = new Date(), n = Math.ceil((new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) - d) / 6e4), h = Math.floor(n / 60); return h ? `${h}\u00a0h\u00a0${String(n % 60).padStart(2, '0')}` : `${n} min`; };
// Le jeu resté ouvert toute la nuit : la cheminée s'ouvre dès qu'on revient, sinon on oublierait sa flamme.
const reveil = () => { const n = nouveauJour(); if (FEU_AUTO && premierePasse && !document.hidden && ecran === 'accueil' && !document.querySelector('dialog[open]') && !etatFeu(moi.feu, jourDe()).fait) ouvrirFeu(); return n; };
document.addEventListener('visibilitychange', () => { if (!document.hidden && reveil()) montrerRayon(); });
setInterval(() => { if (reveil()) montrerRayon(); else for (const e of document.querySelectorAll('#rayon h3 .quand')) e.textContent = `Change dans ${avantMinuit()}`; }, 30000);
// Le prix : un nombre et sa pièce, comme sur une étiquette.
function etiquette(q) {
  const d = document.createElement('span'); d.className = 'tarif'; const un = (n, id, cl) => { const e = document.createElement('i'); e.className = cl; e.append(String(n), dessinSvg(id)); return e; };
  if (q.tickets) d.append(un(q.tickets, 'ticket', 'enTickets')); else { if (q.avant > q.prix) { const v = document.createElement('s'); v.textContent = q.avant; d.append(v); } if (q.prix) d.append(un(q.prix, 'piece', 'enPieces')); if (q.gongs) d.append(un(q.gongs, 'gong', 'enGongs')); } return d;
}
const direPrix = q => [q.tickets && enTickets(q.tickets), q.prix && q.prix + ' pièces', q.gongs && q.gongs + ' Gongs'].filter(Boolean).join(' ou ');
const estMis = (k, i = +k.slice(1)) => k[0] === 't' ? (i / HAB | 0) === moi.perso && (i % HAB) === moi.tenue : k === 's' + moi.perso || k === 'b' + moi.ban || k === 'v' + moi.cin || k === 'n' + moi.sur || k === 'e' + moi.emote;
const mot = (tag, cl, t) => { const e = document.createElement(tag); e.className = cl; e.textContent = t; return e; };
// Une case de la boutique : l'image sur la couleur de sa rareté, le nom, puis le prix.
function article(k) {
  const q = infos(k), i = +k.slice(1), l = k[0], b = document.createElement('button'), im = mot('span', 'img', ''), r = l === 't' ? RARETE_T[i % HAB] : l === 's' ? RARETE[i] : l === 'b' ? BANNIERES[i].r || 0 : l === 'n' ? SURNOMS[i].r : l === 'e' ? rareteEmote(i) : l === 'v' ? 1 : -1, s = dansK(k, 's'), t = dansK(k, 't');
  b.className = 'art a' + l; if (r >= 0) { b.style.setProperty('--r', RARETES[r].k); if (l !== 'v') im.append(rarete(r)); }
  if (l === 'l') im.append(dessinSvg('ticket')); else if (l === 'e') im.append(vueEmote(i, 'b')); else if (l === 'b') { const c = document.createElement('canvas'); c.width = 280; c.height = 80; banniere(c.getContext('2d'), 4, 4, 272, 72, i, q.nom); im.append(c); } else if (l === 'n') im.append(planche(300, 78, x => plaque(x, 300, 78, i)));
  else if (l === 'v') { const c = document.createElement('canvas'); c.width = 144; c.height = 162; c.quoi = [k]; im.append(c); defiler(c); } else if ('rx'.includes(l)) { const c = document.createElement('canvas'); c.width = 144; c.height = 162; c.className = 'defile ' + k; c.quoi = l === 'r' ? casesRoue(jour) : melange(i); im.append(c); defiler(c); } else if (s || t) im.append(s ? vignette(+s.slice(1), t ? t.slice(1) % HAB : 0) : vignette(t.slice(1) / HAB | 0, t.slice(1) % HAB)); else im.append(dessinSvg('casCins'));
  b.append(im); b.append(mot('b', 'nom', q.nom)); if (l === 't') b.append(mot('em', 'pour', `pour ${PERSOS[i / HAB | 0].nom}${q.manque ? ' (pas à toi)' : ''}`)); if (l === 'x') b.append(mot('em', 'pour', enCadeaux(SURPRISES_PACKS[i].cadeaux))); if (l === 'r') b.append(mot('em', 'pour', 'Un cadeau'));
  b.append(q.aToi ? mot('span', 'tarif mien', estMis(k) ? 'Sur toi' : 'À toi') : etiquette(q)); b.classList.toggle('aToi', q.aToi); b.setAttribute('aria-pressed', k === vu); b.setAttribute('aria-label', `${q.nom}${r >= 0 && l !== 'v' ? `, ${RARETES[r].nom}` : ''}, ${q.aToi ? 'à toi' : direPrix(q)}`); b.addEventListener('click', () => essayer(k)); return b;
}
// Un pack : le skin qui pose en grand, et tout ce qu'il y a dedans, visible d'un coup.
const GENRE_LOT = { t: 'Tenue', s: 'Skin', b: 'Bannière', v: 'Cinématique', n: 'Surnom' };
function cartePack(i, grand) {
  const k = 'p' + i, q = infos(k), b = document.createElement('button'), im = mot('span', 'img', ''), l = itemsPack(i), T = dansPack(i).find(z => z[0] === 'T'), t = +T.slice(1), liste = mot('span', 'dedans', ''); b.className = 'art ap' + (grand ? ' vedette' : ''); b.style.setProperty('--r', RARETES[RARETE_T[t]].k);
  im.append(vignetteXL(PACKS[i].pose, t)); im.append(mot('u', 'moins', '−50 %'));
  liste.append(...l.map(z => { const e = mot('span', 'lot', ''), c = document.createElement('canvas'); c.width = 144; c.height = 162; c.quoi = [z]; defiler(c); e.append(c, mot('small', '', GENRE_LOT[z[0]])); return e; }));
  b.append(im, mot('b', 'nom', q.nom), liste, q.aToi ? mot('span', 'tarif mien', 'À toi') : etiquette(q)); b.classList.toggle('aToi', q.aToi); b.setAttribute('aria-label', `${q.nom}, ${l.length} objets : ${l.map(z => GENRE_LOT[z[0]].toLowerCase()).join(', ')}. ${q.aToi ? 'À toi' : `${direPrix(q)} au lieu de ${q.avant} pièces`}`); b.addEventListener('click', () => essayer(k)); return b;
}
// Le ticket, en vedette : combien on en a, et le rappel qu'il y en a un gratuit chaque jour.
function carteTicket() { const b = article('l0'), n = moi.tickets.n; b.classList.add('ticketOr'); b.firstChild.append(mot('u', 'moins', n ? `Tu en as ${n}` : 'Tu n’en as plus')); b.querySelector('.nom').after(mot('em', 'pour', 'Un gratuit chaque jour')); return b; }
const vignetteXL = (p, t) => planche(288, 324, x => x.drawImage(portrait(p, false, t), 0, 0));
// La vitrine : tout ce qui est nouveau aujourd'hui, en une seule ligne qu'on fait glisser.
function vitrine() {
  const P = PACKS.map((p, i) => i).sort((a, b) => infos('p' + b).prix - infos('p' + a).prix), n = `Change dans ${avantMinuit()}`, bloc = (cl, titre, sous, l) => { const s = mot('section', 'travee ' + cl, ''), h = mot('h3', '', ''), d = mot('div', 'etal', ''); h.append(mot('b', '', titre)); if (sous) h.append(mot('small', sous === n ? 'quand' : '', sous)); d.append(...l); s.append(h, d); return s; };
  const de = (n, l) => { for (const s of l) s.dataset.rayon = n; return l; }, cases = l => contenu(l).map(k => article(k));
  return [...de('Packs', [bloc('r1', 'Le pack du jour', n, [cartePack(P[0], true)]), bloc('r2', 'À moitié prix', n, P.slice(1).map(i => cartePack(i, false))), bloc('r5', 'Le ticket', 'Pour tourner les roues', [carteTicket()]), bloc('r3 roues', 'Les roues', '', ['r0', 'x0', 'x1'].map(article))]),
    ...de('Skins', [bloc('r4', 'Les skins du jour', n, cases('s'))]), ...de('Tenues', [bloc('r4 tenues', 'Les tenues du jour', n, cases('t'))]), ...de('Emotes', [bloc('r4 emo', 'Les emotes', '', cases('e'))]), ...de('Bannières', [bloc('r6 bans', 'Les bannières', '', cases('b'))]), ...de('Surnoms', [bloc('r6 surs', 'Les surnoms du jour', n, cases('n'))]), ...de('Cinématiques', [bloc('r4 cins', 'Les cinématiques', '', cases('v'))])];
}
// L'onglet du haut suit le doigt : il s'allume quand on arrive dans sa partie. Le toucher y emmène.
let versRayon = 0; const allumerRayon = n => { rayon = n; for (const b of $('rayons').children) b.setAttribute('aria-selected', b.dataset.rayon === n); };
const placeRayon = n => { const s = $('rayon').querySelector(`[data-rayon="${n}"]`); return s ? Math.max(0, s.offsetLeft - $('rayon').offsetLeft - 14) : 0; };
const choisirRayon = n => { const code = rayon === 'Code' || n === 'Code'; carteVue = roueVue = packVu = null; vu = ''; apercu = null; son.couper(); if (code) { rayon = n; montrerRayon(); } else allumerRayon(n); if (n === 'Code') return; versRayon = performance.now() + (code ? 80 : 900); $('rayon').scrollTo({ left: placeRayon(n), behavior: code || calmeVoulu() ? 'instant' : 'smooth' }); };
function suivreRayon() {
  if (performance.now() < versRayon || rayon === 'Code') return; const r = $('rayon'), l = [...r.querySelectorAll('[data-rayon]')]; if (!l.length || !r.clientWidth) return; const x = r.getBoundingClientRect().left + r.clientWidth * .4; let n = l[0].dataset.rayon; for (const s of l) if (s.getBoundingClientRect().left < x) n = s.dataset.rayon; if (r.scrollLeft + r.clientWidth > r.scrollWidth - 6) n = l.at(-1).dataset.rayon; if (n !== rayon) allumerRayon(n);
}
$('rayon').addEventListener('scroll', suivreRayon, { passive: true }); $('rayon').addEventListener('pointerdown', () => { versRayon = 0; }, { passive: true });
function montrerRayon() {
  if (ecran !== 'accueil' || onglet !== 'Boutique') return viderRayon();
  nouveauJour();
  $('rayons').replaceChildren(...Object.keys(RAYONS).map(n => { const b = touche(n === 'Packs' ? 'À la une' : n, () => { choisirRayon(n); son.jouer('clic'); }); b.setAttribute('role', 'tab'); b.dataset.rayon = n; b.setAttribute('aria-selected', n === rayon); b.prepend(dessinSvg(DESSINS_RAYONS[n])); return b; }));
  const code = rayon === 'Code'; $('codeBoite').hidden = !code; $('rayon').hidden = $('bqTexte').hidden = $('ongletBoutique').lastElementChild.hidden = code; $('ongletBoutique').classList.toggle('une', !code); if (code) return;
  const cote = rayonPret ? $('rayon').scrollLeft : coteRayon; rayonPret = true; $('rayon').className = 'vitrine'; $('rayon').replaceChildren(...vitrine()); $('rayon').scrollLeft = cote;
}
// La question avant de payer. Rien n'est dépensé sans « Confirmer ».
function demander(k) {
  const a = { ...infos(k) }; if (!enBoutique(k)) a.prix = 0; const d = $('achat'), T1 = !!a.tickets && moi.tickets.n >= a.tickets, P1 = T1 || (!!a.prix && moi.pieces >= a.prix), G1 = !!a.gongs && moi.gongs >= a.gongs, ok = (P1 || G1) && !a.manque, [im, p] = [d.querySelector('canvas'), d.querySelector('p')], s = dansK(k, 's'), t = dansK(k, 't'), v = s ? [+s.slice(1), t ? t.slice(1) % HAB : 0] : t ? [t.slice(1) / HAB | 0, t.slice(1) % HAB] : null, deux = !!a.prix && !!a.gongs; aPayer = ok ? k : '';
  im.hidden = !v; if (v) { const x = im.getContext('2d'); x.clearRect(0, 0, 144, 162); x.drawImage(portrait(v[0], false, v[1]), 0, 0, 144, 162); }
  $('achatLots').hidden = k !== 'l0'; if (k === 'l0') $('achatLots').replaceChildren(...LOTS_TICKETS.map(n => { const b = touche(`${n}`, () => { lotTickets = n; demander(k); }, `${n * PRIX_TICKET} pièces`); b.setAttribute('aria-pressed', n === lotTickets); b.setAttribute('aria-label', `${enTickets(n)}, ${n * PRIX_TICKET} pièces`); return b; }));
  const nom = a.nom + (k[0] === 't' ? ` pour ${PERSOS[k.slice(1) / HAB | 0].nom}` : ''), tarif = [a.tickets && enTickets(a.tickets), a.prix && a.prix + ' pièces', a.gongs && a.gongs + ' Gongs'].filter(Boolean).join(' ou '); $('achatTitre').textContent = a.manque ? `Il te faut d’abord ${a.manque}` : ok ? 'Voulez-vous vraiment acheter ?' : `Pas assez de ${a.tickets ? 'tickets' : a.prix ? 'pièces' : 'Gongs'}`;
  p.textContent = a.manque ? `Cette tenue est pour ${a.manque}. Son skin s’achète dans l’onglet Skins, quand il y est.` : `${nom}, ${tarif}. Tu as ${a.tickets ? enTickets(moi.tickets.n) : `${moi.pieces} pièces et ${moi.gongs} Gongs`}.${k[0] === 'x' ? ` ${infos(k).texte}` : ''}`;
  $('confirmer').hidden = !ok || !P1; $('confirmer').textContent = deux ? `${a.prix} pièces` : 'Confirmer'; $('confirmerG').hidden = !ok || !G1; $('confirmerG').textContent = `${a.gongs} Gongs`; $('refuser').textContent = ok ? 'Refuser' : 'D’accord'; if (!d.open) d.showModal();
}
// --- Le Pass des Nuits.
// Rangée du bas (gratuite), rangée du haut (Gongs), et l'après-pass. nuitVue : [rangée, numéro] de la case touchée.
let pageNuit = 0, nuitVue = null, messageLot = '', apres = false;
// Pas de tenue exclusive sans le Pass. Il faut aussi Séléné, puisqu'elles sont pour elle.
const apresOuvert = () => !!moi.passe.or && aMoiSkin(APRES.skin);
const RANGS = {
  bas: { lot: n => lot(n), pris: () => moi.passe.pris, ouvert: n => n <= niveauDe(moi.passe.xp) },
  haut: { lot: n => lot(n, moi.passe.or || 'premium'), pris: () => moi.passe.prisOr, ouvert: n => moi.passe.or && n <= niveauDe(moi.passe.xp) },
  apres: { lot: n => 'v' + APRES.tenues[n - 1], pris: () => moi.passe.apres, ouvert: n => apresOuvert() && niveauDe(moi.passe.xp) >= niveauApres(n) } };
const passFini = () => niveauDe(moi.passe.xp) >= NIVEAUX_MAX, aPrendreDans = (r, max) => { let q = 0; for (let i = 1; i <= max; i++) if (RANGS[r].ouvert(i) && !RANGS[r].pris().includes(i)) q++; return q; };
const aPrendre = () => aPrendreDans('bas', NIVEAUX_MAX) + aPrendreDans('haut', NIVEAUX_MAX) + aPrendreDans('apres', APRES.nombre);
const nomLot = c => { const i = +c.slice(1); return c[0] === 'P' ? `${i} pièces` : c[0] === 'b' ? `bannière ${BANNIERES[i].nom}` : c[0] === 'e' ? `emote ${EMOTES[i].nom}` : c[0] === 'X' ? `${SURPRISES_PACKS[i].nom}, ${enCadeaux(SURPRISES_PACKS[i].cadeaux)} au hasard` : c[0] === 's' ? `${PERSOS[i].nom}, ${PERSOS[i].espece}` : c[0] === 'v' ? `${PERSOS[APRES.skin].nom} en « ${TENUES[i]} »` : c[0] === 't' ? `${TENUES[i % HAB]} pour ${PERSOS[i / HAB | 0].nom}` : `tenue ${TENUES[i]} pour tous les skins`; };
const imageLot = c => { const i = +c.slice(1); return c[0] === 'b' ? planche(280, 80, x => banniere(x, 4, 4, 272, 72, i)) : c[0] === 'e' ? photoEmote(i, 0, 0) : c[0] === 's' ? portrait(i, false, 0) : c[0] === 'v' ? portrait(APRES.skin, false, i) : portrait(moi.perso, false, i); };
function dessinSvg(id) { const d = document.createElement('span'); d.innerHTML = `<svg aria-hidden="true"><use href="#${id}"/></svg>`; return d.firstChild; }
function caseLot(r, k) {
  const R = RANGS[r], b = document.createElement('button'), c = R.lot(k), pris = R.pris().includes(k), ouvert = R.ouvert(k), pret = ouvert && !pris, ferme = r === 'haut' && !moi.passe.or || r === 'apres' && !apresOuvert(); b.className = 'case' + (pris ? ' pris' : pret ? ' pret' : '') + (ferme ? ' ferme' : '');
  b.setAttribute('aria-pressed', !!nuitVue && nuitVue[0] === r && nuitVue[1] === k); b.setAttribute('aria-label', `${r === 'haut' ? 'Rangée des Gongs, n' : 'N'}uméro ${k} : ${nomLot(c)}${pris ? ', pris' : pret ? ', à prendre' : ferme ? ', fermé' : ''}`);
  if (c[0] === 'P') { const q = document.createElement('small'); q.textContent = c.slice(1); b.append(dessinSvg('piece'), q); } else if (c[0] === 'X') { const q = document.createElement('div'); q.className = 'surprise s' + c[1]; q.textContent = '?'; b.append(q); } else { const q = document.createElement('canvas'); q.width = 144; q.height = 162; cadrerImage(q.getContext('2d'), imageLot(c), 144, 162); b.append(q); }
  const g = r === 'apres' ? 0 : gongsDe(r === 'bas' ? 'gratuit' : moi.passe.or || 'premium', k); if (g) { const s = document.createElement('i'); s.className = 'gongs'; s.append(dessinSvg('gong'), g); b.append(s); b.classList.add('double'); b.setAttribute('aria-label', b.getAttribute('aria-label') + `, et ${g} Gongs`); }
  if (ferme) { const v = dessinSvg('cadenas'); v.classList.add('verrou'); b.append(v); } b.addEventListener('click', () => { nuitVue = [r, k]; montrerPasse(); ouvrirLot(r, k); }); return b;
}
// La saison : quand elle commence, quand elle finit. Le petit bouton i explique tout le Pass.
const jourFin = () => { const d = finSaison(); d.setDate(d.getDate() - 1); return d; };
function montrerSaison() { const r = resteSaison(); $('saisonDates').textContent = r ? `La saison ${SAISON} a commencé le ${enDate(debutSaison())} et finira le ${enDate(jourFin())} à minuit. Encore ${r}.` : `La saison ${SAISON} est finie depuis le ${enDate(jourFin())}. La suivante arrive.`; }
$('saisonInfo').addEventListener('click', () => {
  const r = resteSaison(), n = niveauDe(moi.passe.xp), q = SAISONS[SAISON], h = t => { const e = document.createElement('h3'); e.textContent = t; return e; }, p = t => { const e = document.createElement('p'); e.textContent = t; return e; }, G = v => { let s = 0; for (let k = 1; k <= NIVEAUX_MAX; k++) s += gongsDe(v, k); return s; };
  $('saisonTitre').textContent = `Le Pass des Nuits, saison ${SAISON}`;
  $('saisonTexte').replaceChildren(
    h('Les dates'), p(`Début : ${enDate(debutSaison())}. Fin : ${enDate(jourFin())} à minuit. ${r ? `Il reste ${r}.` : 'C’est fini.'} Une saison dure deux mois.`),
    h('Toi'), p(`Niveau ${n}${n < NIVEAUX_MAX ? ` sur ${NIVEAUX_MAX}` : ''}. ${moi.passe.or ? `Tu as le Pass ${moi.passe.or}.` : 'Tu as le Pass gratuit.'} Il te manque ${xpPour(n + 1) - moi.passe.xp} XP pour le niveau ${n + 1}.`),
    h('Gagner de l’XP'), p(`Une partie finie : ${XP.partie} XP. Chaque manche : ${XP.manche}. Tenir jusqu’au bout : ${XP.survie}. Attraper quelqu’un : ${XP.prise}. Au plus ${XP_PARTIE} XP par partie, sauf avec le premium : 1,5 fois plus, sans limite. Chaque niveau demande 1 XP de plus que celui d’avant.`),
    h('Les trois Pass'), p(`Gratuit : la rangée du bas, et ${G('gratuit')} Gongs à gagner. Normal, ${VERSIONS.normal.prix} Gongs : les deux rangées, et ${G('gratuit') + G('normal')} Gongs à gagner en tout. Premium, ${VERSIONS.premium.prix} Gongs : tout le Pass normal, les niveaux 1 à ${NIVEAUX_OFFERTS} offerts, et ${G('gratuit') + G('premium')} Gongs à gagner en tout.`),
    h('Dedans'), p(`${NIVEAUX_MAX} niveaux. Les skins de la saison : ${q.skins.map(i => PERSOS[i].nom).join(', ')}. Et des tenues, des bannières, des emotes, des pièces et des Gongs.`),
    h('Après le niveau 100'), p(`L’après-pass : une tenue de ${PERSOS[APRES.skin].nom} tous les ${APRES.niveaux} niveaux, jusqu’au niveau ${niveauApres(APRES.nombre)}. Il faut le Pass normal ou premium.`),
    h('À la fin de la saison'), p('Ce que tu as pris reste à toi. Prends tes cadeaux avant la fin. Les skins, les tenues, les bannières et les emotes de la saison passent ensuite en boutique. Les tenues de l’après-pass, jamais.'));
  $('saisonFiche').showModal(); $('saisonTexte').scrollTop = 0;
});
$('saisonCroix').addEventListener('click', () => $('saisonFiche').close()); $('saisonFiche').addEventListener('click', e => { if (e.target === $('saisonFiche')) $('saisonFiche').close(); });
function montrerPasse() {
  montrerSaison();
  const xp = moi.passe.xp, n = niveauDe(xp), q = aPrendre(), fini = passFini(), reste = xp - xpPour(n), faut = xpDuNiveau(n + 1), part = reste / faut * 100;
  $('passeEtat').textContent = `Niveau ${n}`; $('passePoint').hidden = !q; $('passePoint').textContent = q; $('passe').setAttribute('aria-label', `Pass des Nuits, saison ${SAISON}, niveau ${n}${q ? `, ${q} cadeau${q > 1 ? 'x' : ''} à prendre` : ''}`); $('passeJauge').style.width = part + '%'; if (ecran !== 'nuits') return;
  const max = apres ? APRES.nombre : NIVEAUX_MAX, pages = max / PAR_PAGE, l = Array.from({ length: PAR_PAGE }, (_, i) => pageNuit * PAR_PAGE + i + 1);
  $('nuitsTitre').textContent = apres ? 'Après-pass' : 'Pass des Nuits'; $('nuitsTitre').dataset.saison = `Saison ${SAISON}`; $('xpNiveau').textContent = `Niveau ${n}`; $('xpJauge').style.width = part + '%'; $('xpReste').textContent = `${reste} / ${faut} XP`;
  $('rangHaut').hidden = apres; $('nuits').classList.toggle('apres', apres); $('rangHaut').replaceChildren(...(apres ? [] : l.map(k => caseLot('haut', k)))); $('rangBas').replaceChildren(...l.map(k => caseLot(apres ? 'apres' : 'bas', k)));
  $('numeros').replaceChildren(...l.map(k => { const d = document.createElement('b'); d.textContent = apres ? niveauApres(k) : k; d.className = (apres ? niveauApres(k) <= n : k <= n) ? 'fait' : ''; return d; }));
  $('pageAvant').disabled = pageNuit === 0; $('pageApres').disabled = pageNuit === pages - 1; $('pageNum').textContent = `Page ${pageNuit + 1} sur ${pages}`; { const bout = !apres && pageNuit === pages - 1, V = $('versApres'); V.hidden = !bout; $('passeOr').hidden = apres || bout; V.classList.toggle('pret', fini); $('apresEtat').textContent = fini ? 'Entrer' : `Au niveau ${NIVEAUX_MAX}`; if (bout && !$('tapisApres').firstChild) { const l = APRES.tenues.map(i => planche(144, 162, x => x.drawImage(portrait(APRES.skin, false, i), 0, 0, 144, 162))), b = document.createElement('i'); b.append(...l, ...l.map(c => planche(144, 162, x => x.drawImage(c, 0, 0)))); b.style.setProperty('--n', l.length); $('tapisApres').append(b); } } $('passeOr').firstChild.textContent = moi.passe.or ? 'Voir le Pass' : 'Obtenir le Pass';
  $('toutPrendre').hidden = aPrendreVite().length < 2; $('toutPrendre').textContent = `Tout obtenir (${aPrendreVite().length})`; const t = messageLot; messageLot = '';
  $('lotTexte').textContent = t || (apres ? !moi.passe.or ? 'Ces tenues sont exclusives : il faut le Pass pour les avoir.' : aMoiSkin(APRES.skin) ? `Une tenue de ${PERSOS[APRES.skin].nom} tous les ${APRES.niveaux} niveaux, jusqu’au ${niveauApres(APRES.nombre)}. Les niveaux n’ont pas de limite.` : `Des variantes de ${PERSOS[APRES.skin].nom}, le skin de la fin de la rangée des Gongs. Il te la faut pour les prendre.` : ''); // Les règles de l'XP sont derrière le petit bouton i.
  { const v = moi.passe.or, b = $('passeOr'); b.classList.toggle('pris', v === 'premium'); $('orCarteTitre').textContent = v === 'premium' ? 'Pass premium' : v ? 'Passer en premium' : 'Obtenir le Pass'; $('orCartePrix').textContent = v === 'premium' ? 'Il est à toi' : `${v ? '' : 'Dès '}${v ? coutPass('premium') : VERSIONS.normal.prix} Gongs`; if (!b.fait) { b.fait = true; [15, 14, 13].forEach((s, n) => $('orCarteImage').getContext('2d').drawImage(portrait(s, false, 0), [128, -10, 40][n], [14, 14, 40][n], [170, 170, 208][n], [191, 191, 234][n])); } }
}
// --- La grande carte au centre : un skin, ou un cadeau du Pass. boutons : [texte, action, sous-texte, classe]. Sans action, il est éteint.
const enRecharge = (r, i, chasse) => `${r}. Revient en ${String(recharge(i, chasse)).replace('.', ',')} s`;
function ouvrirGrand({ figure, r = -1, gris = false, sur = '', nom, texte, pouvoirs, boutons }) {
  const d = $('grand'); d.style.setProperty('--r', r < 0 ? '#8fe6d2' : RARETES[r].k); $('grandImage').replaceChildren(figure); $('grandImage').className = gris ? 'gris' : ''; $('grandSur').textContent = sur; $('grandSur').hidden = !sur; $('grandNom').textContent = nom; $('grandRarete').replaceChildren(...r < 0 ? [] : [rarete(r)]); $('grandTexte').textContent = texte;
  $('grandPouvoirs').hidden = !pouvoirs; if (pouvoirs) $('grandPouvoirs').replaceChildren(...pouvoirs.map(([a, b, c]) => { const q = document.createElement('div'), s = document.createElement('small'), n = document.createElement('b'), p = document.createElement('span'); s.textContent = a; n.textContent = b; p.textContent = c; q.append(s, n, p); return q; }));
  $('grandBoutons').replaceChildren(...boutons.map(([t, f, s, k]) => { const b = touche(t, f || (() => { }), s); b.disabled = !f; if (k) b.classList.add(k); return b; })); if (!d.open) d.showModal();
}
$('grandCroix').addEventListener('click', () => $('grand').close()); for (const n of ['grand', 'orInfo']) $(n).addEventListener('click', e => { if (e.target === $(n)) $(n).close(); }); // Toucher à côté ferme aussi.
const grandPortrait = (p, t = 0) => planche(576, 648, x => x.drawImage(portrait(p, false, t, 2), 0, 0, 576, 648));
// Payer en Gongs, toujours en deux touches : le prix, puis « Confirmer ».
const boutonGongs = (nom, prix, f, relancer) => moi.gongs < prix ? [`Il te manque ${prix - moi.gongs} Gongs`, null, `${nom} : ${prix} Gongs`] : relancer.sur ? [`Confirmer : ${prix} Gongs`, f, `Il t’en restera ${moi.gongs - prix}`, 'oui'] : [nom, () => relancer(true), `${prix} Gongs`, 'gong'];
function ouvrirFiche(i, sur = false) {
  const p = PERSOS[i], mien = aMoiSkin(i), passe = saisonDe(i), g = GONGS_SKINS[i], encore = s => ouvrirFiche(i, s); encore.sur = sur; if (!sur) son.jouer('pouf', .4);
  const boutons = mien ? [i === moi.perso ? ['Équipé', null] : ['Équiper', () => { porter(i, moi.portees[i] || 0); garder(); montrerPerso(); direQui(); montrerMesSkins(); son.jouer('attrape', .7); $('grand').close(); }, '', 'oui']] : passe && g === null ? [['Voir le Pass', () => { $('grand').close(); ouvrirPasse(); }, `Pass, saison ${passe}. En boutique après.`, 'gong']] : [boutonGongs('Débloquer', g, () => { aPayer = 's' + i; $('grand').close(); acheter('gongs'); }, encore), ...(SKINS.includes(i) && !sur ? [['En boutique', () => { $('grand').close(); va('accueil'); ouvrirOnglet('Boutique'); rayon = 'Skins'; vu = ''; montrerRayon(); essayer('s' + i); }, `Aujourd’hui : ${PRIX_SKINS[i]} pièces`]] : [])];
  if (cadeauBon('s' + i)) boutons.unshift(boutonOffrir('s' + i));
  ouvrirGrand({ figure: grandPortrait(i, mien ? moi.portees[i] || 0 : 0), r: RARETE[i], nom: p.nom, sur: p.espece, texte: p.mot, pouvoirs: [[enRecharge('Caché', i, false), p.proie[1], p.proie[2]], [enRecharge('Chasseur', i, true), p.chasse[1], p.chasse[2]]], boutons });
}
// Un cadeau du Pass, en grand. Rien n'est pris sans toucher « Obtenir ».
const cadrerImage = (x, im, L, H) => { const q = im.width / im.height, w = Math.min(L, H * q), h = w / q; x.drawImage(im, (L - w) / 2, (H - h) / 2, w, h); };
const rareteEmote = i => { const p = EMOTES[i].prix; return p === null || p >= 800 ? p >= 1500 ? 4 : 3 : p >= 250 ? 2 : p >= 150 ? 1 : 0; };
const rareteLot = c => c[0] === 'b' ? BANNIERES[+c.slice(1)].r : c[0] === 'e' ? rareteEmote(+c.slice(1)) : c[0] === 't' ? RARETE_T[c.slice(1) % HAB] : c[0] === 's' ? RARETE[+c.slice(1)] : 'Tv'.includes(c[0]) ? RARETE_T[+c.slice(1)] : -1, gongsLot = (r, k) => r === 'apres' ? 0 : gongsDe(r === 'bas' ? 'gratuit' : moi.passe.or, k);
const figureLot = c => { if (c[0] === 'P') { const d = document.createElement('div'); d.className = 'grosse'; const b = document.createElement('b'); b.textContent = c.slice(1); d.append(dessinSvg('piece'), b); return d; } if (c[0] === 'X') { const q = document.createElement('div'); q.className = 'surprise s' + c[1]; q.textContent = '?'; return q; } return planche(288, 324, x => cadrerImage(x, imageLot(c), 288, 324)); };
function ouvrirLot(r, k, sur = false) {
  const R = RANGS[r], c = R.lot(k), pris = R.pris().includes(k), n = niveauDe(moi.passe.xp), sansPass = r === 'haut' && !moi.passe.or, g = gongsLot(r, k), but = r === 'apres' ? niveauApres(k) : k, prix = coutPaliers(n, but), nb = but - n, encore = s => ouvrirLot(r, k, s); encore.sur = sur;
  let texte = 'be'.includes(c[0]) ? `Seulement dans le Pass, saison ${SAISON}. En boutique après.` : c[0] === 't' ? `Seulement pour ${PERSOS[c.slice(1) / HAB | 0].nom}, ton skin de départ.` : c[0] === 'T' ? 'Une tenue pour tous tes skins.' : c[0] === 's' ? PERSOS[+c.slice(1)].mot : c[0] === 'v' ? 'Une variante rien que pour elle.' : c[0] === 'X' ? 'Tu l’ouvres tout de suite, avec la roue.' : 'À dépenser à la boutique.', boutons; if (g) texte += ` Et ${g} Gongs avec.`; else if (sansPass && gongsDe('premium', k)) texte += gongsDe('normal', k) ? ` Et ${gongsDe('normal', k)} Gongs, ou ${gongsDe('premium', k)} avec le premium.` : ` Et ${gongsDe('premium', k)} Gongs avec le premium.`;
  if (pris) boutons = [['Déjà à toi', null]];
  else if (R.ouvert(k)) boutons = [['Obtenir', () => { $('grand').close(); prendreLot(r, k); }, '', 'oui']];
  else if (r === 'apres' && !moi.passe.or) { texte = `Tenue exclusive de ${PERSOS[APRES.skin].nom}. Il faut le Pass pour l’avoir.`; boutons = [['Obtenir le Pass', () => { $('grand').close(); montrerOffres(); $('orInfo').showModal(); }, '', 'gong']]; }
  else if (r === 'apres' && !aMoiSkin(APRES.skin)) { boutons = [['Pas encore', null]]; texte = `Il te faut d’abord ${PERSOS[APRES.skin].nom}, au niveau ${NIVEAUX_MAX} de la rangée du Pass.`; }
  else if (r === 'apres') { boutons = [boutonGongs(`Passer au niveau ${but}`, prix, () => acheterPaliers(r, k), encore)]; texte += ` Il te manque ${nb} niveau${nb > 1 ? 'x' : ''} : ${nb} × ${PRIX_APRES} Gongs. Ou joue : encore ${xpPour(but) - moi.passe.xp} XP.`; }
  else { boutons = [...(sansPass ? [['Obtenir le Pass', () => { $('grand').close(); montrerOffres(); $('orInfo').showModal(); }, 'Cette rangée va avec le Pass', 'gong']] : []), ...(k > n && !sansPass ? [boutonGongs(nb > 1 ? `Débloquer ${nb} paliers` : 'Débloquer le palier', prix, () => acheterPaliers(r, k), encore)] : [])]; if (k > n && !sansPass) texte += nb > 1 ? ` Les paliers se débloquent dans l’ordre, du ${n + 1} au ${k} : ${nb} × ${PRIX_PALIER} Gongs. Ou joue : encore ${xpPour(k) - moi.passe.xp} XP.` : ` Ou joue : encore ${xpPour(k) - moi.passe.xp} XP.`; }
  ouvrirGrand({ figure: figureLot(c), r: rareteLot(c), gris: false, sur: apres ? `Après-pass, niveau ${but}` : `Palier ${k}${r === 'haut' ? ', rangée du Pass' : ''}`, nom: nomLot(c)[0].toUpperCase() + nomLot(c).slice(1), texte, boutons });
}
function acheterPaliers(r, k) { const n = niveauDe(moi.passe.xp), but = r === 'apres' ? niveauApres(k) : k, prix = coutPaliers(n, but); if (!prix || moi.gongs < prix || (r === 'apres' && !apresOuvert())) return; moi.gongs -= prix; moi.passe.xp += xpPour(but) - xpPour(n); garder(); montrerPieces(); son.jouer('attrape', .8); montrerPasse(); ouvrirLot(r, k); }
// Donne un cadeau du Pass. Renvoie ce qu'il faut montrer. Déjà acheté à la boutique ? La moitié de son prix en pièces, pour ne pas perdre le cadeau.
function donnerLot(r, k) {
  const R = RANGS[r]; if (!R.ouvert(k) || R.pris().includes(k)) return []; const c = R.lot(k), i = +c.slice(1), ajouter = (l, v) => { if (!moi[l].includes(v)) moi[l] = [...moi[l], v].sort((x, y) => x - y); }, l = [], im = c[0] === 'P' ? null : imageLot(c); R.pris().push(k);
  if (c[0] === 'P') { moi.pieces += i; l.push([`${i} pièces`, 'À dépenser à la boutique.', () => figureSvg('piece', i)]); }
  else if (c[0] === 'T' && PERSOS.every((q, p) => aMoiTenue(i, p))) { const v = (PRIX_TENUES[i] || 0) / 2; moi.pieces += v; l.push([`${v} pièces`, `Tu avais déjà la tenue ${TENUES[i]}.`, () => figureSvg('piece', v)]); }
  else if (c[0] === 't') { const p = i / HAB | 0, t = i % HAB; if (aMoiTenue(t, p)) { const v = PRIX_TENUES[t] / 2; moi.pieces += v; l.push([`${v} pièces`, `Tu avais déjà ${TENUES[t]} pour ${PERSOS[p].nom}.`, () => figureSvg('piece', v)]); } else { ajouter('habits', i); l.push([`${TENUES[t]} !`, `${RARETES[RARETE_T[t]].nom}. Pour ${PERSOS[p].nom}, dans ton casier.`, () => figureImage(im)]); } }
  else if ('be'.includes(c[0])) { const B = c[0] === 'b'; if (B ? aMoiBan(i) : moi.danses.includes(i)) { moi.pieces += 100; l.push(['100 pièces', 'Tu l’avais déjà.', () => figureSvg('piece', 100)]); } else { ajouter(B ? 'bans' : 'danses', i); l.push([`${B ? 'Bannière' : 'Emote'} ${(B ? BANNIERES : EMOTES)[i].nom} !`, `${RARETES[rareteLot(c)].nom}. Dans ton casier.`, () => figureImage(im)]); } }
  else if (c[0] !== 'X') { if (c[0] === 'T') PERSOS.forEach((q, p) => ajouter('habits', p * HAB + i)); else if (c[0] === 'v') ajouter('habits', APRES.skin * HAB + i); else ajouter('skins', i); l.push([c[0] === 's' ? `${PERSOS[i].nom} !` : `Tenue ${TENUES[i]} !`, `${RARETES[rareteLot(c)].nom}. C’est dans ton casier.`, () => figureImage(im)]); }
  const g = gongsLot(r, k); if (g) { moi.gongs += g; l.push([`${g} Gongs !`, 'Dong !', () => figureSvg('gong', g)]); } return l;
}
function prendreLot(r, k) {
  const c = RANGS[r].lot(k), l = donnerLot(r, k); garder(); montrerPieces(); if (c[0] === 'X') { montrerPasse(); return ouvrirPack(+c[1], 'nuits'); }
  montrerPerso(); montrerPasse(); if (c[0] === 's') return reveler([c], '', () => fete(l.slice(1))); if (l.length) fete(l);
}
// Tout ce qui est prêt, d'un coup. Les packs surprise restent à ouvrir un par un.
const aPrendreVite = () => (apres ? ['apres'] : ['bas', 'haut']).flatMap(r => Array.from({ length: apres ? APRES.nombre : NIVEAUX_MAX }, (_, i) => [r, i + 1])).filter(([r, k]) => RANGS[r].ouvert(k) && !RANGS[r].pris().includes(k) && RANGS[r].lot(k)[0] !== 'X');
$('toutPrendre').addEventListener('click', () => { const l = aPrendreVite().flatMap(([r, k]) => donnerLot(r, k)), somme = (q, mot) => l.filter(x => x[0].includes(mot)).reduce((s, x) => s + parseInt(x[0]), 0), p = somme(l, ' pièces'), g = somme(l, ' Gongs'); garder(); montrerPieces(); montrerPerso(); montrerPasse(); fete([...l.filter(x => !/ (pièces|Gongs)/.test(x[0])), ...(p ? [[`${p} pièces`, 'À dépenser à la boutique.', () => figureSvg('piece', p)]] : []), ...(g ? [[`${g} Gongs !`, 'Dong !', () => figureSvg('gong', g)]] : [])]); });
const tournerPage = d => { const p = Math.max(0, Math.min((apres ? APRES.nombre : NIVEAUX_MAX) / PAR_PAGE - 1, pageNuit + d)); if (p === pageNuit) return; pageNuit = p; nuitVue = null; $('rangees').classList.remove('g', 'd'); void $('rangees').offsetWidth; $('rangees').classList.add(d > 0 ? 'd' : 'g'); montrerPasse(); };
$('pageAvant').addEventListener('click', () => tournerPage(-1)); $('pageApres').addEventListener('click', () => tournerPage(1));
{ let x0 = null; $('rangees').addEventListener('pointerdown', e => { x0 = e.clientX; }); addEventListener('pointerup', e => { if (x0 !== null && Math.abs(e.clientX - x0) > 60) tournerPage(e.clientX < x0 ? 1 : -1); x0 = null; }); addEventListener('pointercancel', () => { x0 = null; }); }
// On arrive sur la page du premier cadeau à prendre, sinon sur celle du niveau en cours.
const ouvrirPasse = () => { apres = false; const n = Math.min(NIVEAUX_MAX, niveauDe(moi.passe.xp)); let k = Math.min(NIVEAUX_MAX, n + 1); for (let i = n; i > 0; i--) if (['bas', 'haut'].some(r => RANGS[r].ouvert(i) && !RANGS[r].pris().includes(i))) k = i; pageNuit = Math.floor((k - 1) / PAR_PAGE); nuitVue = null; va('nuits'); montrerPasse(); };
$('passe').addEventListener('click', ouvrirPasse); $('nuitsRetour').addEventListener('click', () => { if (apres) ouvrirPasse(); else va('accueil'); });
$('versApres').addEventListener('click', () => { if (!passFini()) { nuitVue = null; messageLot = `Finis d’abord les ${NIVEAUX_MAX} niveaux. Il t’en reste ${NIVEAUX_MAX - niveauDe(moi.passe.xp)}.`; return montrerPasse(); } apres = true; pageNuit = 0; nuitVue = null; montrerPasse(); });
$('passeOr').addEventListener('click', () => { montrerOffres(); $('orInfo').showModal(); }); $('orOk').addEventListener('click', () => $('orInfo').close());
// Les deux offres : seulement une vitrine. Aucun prix, et les boutons d'achat restent éteints tant qu'il n'y a ni comptes ni paiement.
const fichePass = t => { const d = document.createElement('figure'), q = document.createElement('figcaption'), b = document.createElement('b'); b.textContent = t < 0 ? 'Mystère' : TENUES[t]; q.append(b); if (t < 0) { const p = document.createElement('span'); p.className = 'inconnu'; p.textContent = '?'; d.append(p); } else { const c = document.createElement('canvas'); c.width = 144; c.height = 162; c.quoi = t; d.append(c); } d.append(q); return d; };
$('orNormal').replaceChildren(...VERSIONS.normal.direct.map(fichePass)); $('orPremium').replaceChildren(...VERSIONS.premium.direct.map(fichePass));
const habiller = l => l.querySelectorAll('canvas').forEach(c => { const x = c.getContext('2d'); x.clearRect(0, 0, 144, 162); x.drawImage(c.quoi === 's' ? portrait(SKIN_ACHAT, false, 0) : portrait(moi.perso, false, c.quoi), 0, 0, 144, 162); });
// Le Pass se paie en Gongs, et les Gongs se gagnent : rien ne se paie en argent réel. Passer du normal au premium coûte la différence.
const coutPass = v => VERSIONS[v].prix - (VERSIONS[moi.passe.or]?.prix || 0);
const offre = v => ({ normal: [$('prixNormal'), $('prendreNormal')], premium: [$('prixPremium'), $('prendrePremium')] })[v], dejaPris = v => moi.passe.or === 'premium' || moi.passe.or === v;
function montrerOffres() {
  const essai = surClaude(); for (const v in VERSIONS) { const [prix, b] = offre(v), a = dejaPris(v), c = coutPass(v), m = c - moi.gongs; prix.textContent = a ? 'Il est à toi' : `${c} Gongs`; b.disabled = a || m > 0; b.textContent = a ? 'Déjà à toi' : m > 0 ? `Il te manque ${m} Gongs` : `Obtenir : ${c} Gongs`; }
  $('rendrePass').hidden = !(essai && moi.passe.or); $('baisserPass').hidden = !essai; habiller($('orInfo'));
}
// L'achat : on confirme, tout est donné et enregistré d'un coup, puis les cadeaux passent un par un.
let achatPass = '', cadeaux = [], numero = -1, suiteFete = null; const figureImage = im => { const d = document.createElement('figure'); d.append(planche(288, 324, x => { const q = im.width / im.height, w = Math.min(288, 324 * q), h = w / q; x.drawImage(im, (288 - w) / 2, (324 - h) / 2, w, h); })); return d; };
const figureSvg = (id, n) => { const d = document.createElement('figure'), q = document.createElement('b'); q.textContent = `+${n}`; d.append(dessinSvg(id), q); return d; };
const figureSkin = quoi => { const d = document.createElement('figure'), c = document.createElement('canvas'); c.width = 288; c.height = 324; c.getContext('2d').drawImage(quoi === 's' ? portrait(SKIN_ACHAT, false, 0) : portrait(moi.perso, false, quoi), 0, 0, 288, 324); d.append(c); return d; };
function demanderPass(v) {
  if (dejaPris(v) || moi.gongs < coutPass(v)) return; achatPass = v; cadeaux = []; numero = -1; $('orInfo').close(); $('recuTitre').textContent = `Prendre le Pass ${v} ?`; $('recuTexte').textContent = `${coutPass(v)} Gongs. Il t’en restera ${moi.gongs - coutPass(v)}.`; $('recuNombre').textContent = ''; $('recuSkins').replaceChildren(); $('recuNon').hidden = false; $('recuNon').textContent = 'Refuser'; $('recuOui').textContent = 'Confirmer'; $('recu').classList.remove('tout'); $('recu').showModal();
}
const figureNiveau = () => figureImage(planche(288, 324, x => { x.translate(144, 162); x.lineJoin = 'round'; x.strokeStyle = '#1d1a1c'; x.lineWidth = 12; x.fillStyle = '#ffd95e'; x.beginPath(); for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, r = i % 2 ? 108 : 132; x.lineTo(Math.sin(a) * r, Math.cos(a) * r); } x.closePath(); x.stroke(); x.fill(); x.font = '400 150px Ranchers,Impact,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 22; x.strokeText(NIVEAUX_OFFERTS, 0, 8); x.fillStyle = '#fffaf0'; x.fillText(NIVEAUX_OFFERTS, 0, 8); }));
function acheterPass(v) {
  const avant = moi.passe.or, n0 = niveauDe(moi.passe.xp), V = VERSIONS[v], neuves = V.direct.filter(t => !VERSIONS[avant]?.direct.includes(t)), pieces = V.pieces - moi.passe.recu, gongs = moi.passe.prisOr.reduce((s, k) => s + gongsDe(v, k) - gongsDe(avant, k), 0);
  moi.gongs -= coutPass(v); moi.passe.or = v; if (avant === 'normal') moi.passe.prisOr = moi.passe.prisOr.filter(k => k !== 3); moi.passe.recu = V.pieces; moi.pieces += pieces; moi.gongs += gongs; donnerDirect(); garder(); messageLot = '';
  cadeaux = [...(avant ? [] : [[`${PERSOS[SKIN_ACHAT].nom} !`, `Un skin du Pass, saison ${SAISON}. ${PERSOS[SKIN_ACHAT].mot}`, () => figureSkin('s')]]), ...neuves.map(t => [`Tenue ${TENUES[t]} !`, 'Pour tous tes skins.', () => figureSkin(t)]), ...(v === 'premium' && n0 < NIVEAUX_OFFERTS ? [[`Niveau ${NIVEAUX_OFFERTS} !`, `Les ${NIVEAUX_OFFERTS} premiers niveaux sont offerts. Leurs cadeaux t’attendent.`, figureNiveau]] : []), [`${pieces} pièces !`, 'À dépenser à la boutique.', () => figureSvg('piece', pieces)], ...(gongs ? [[`${gongs} Gongs !`, 'Pour les niveaux que tu avais déjà pris.', () => figureSvg('gong', gongs)]] : [])];
  montrerPieces(); montrerPerso(); ouvrirPasse(); montrerMesSkins();
}
// Les cadeaux passent un par un, puis tous ensemble. numero : celui qu'on montre. Après le dernier : le bloc avec tout.
function montrerCadeau() {
  const n = cadeaux.length, tout = numero >= n; $('recu').classList.toggle('tout', tout); $('recuNon').hidden = tout || n < 4; $('recuNon').textContent = 'Tout voir';
  if (tout) { $('recuNombre').textContent = ''; $('recuTitre').textContent = 'Tout ça est à toi !'; $('recuTexte').textContent = ''; $('recuSkins').replaceChildren(...cadeaux.map(([t, , f], i) => { const d = f(), c = document.createElement('figcaption'); d.querySelector('b')?.remove(); c.textContent = t.replace(/ !$/, ''); d.append(c); d.style.animationDelay = Math.min(i * .07, 1.2) + 's'; return d; })); $('recuSkins').style.setProperty('--n', Math.max(4, Math.min(7, n))); $('recuOui').textContent = 'Super'; son.jouer('victoire', .6); return; }
  const [titre, texte, figure] = cadeaux[numero]; $('recuNombre').textContent = n > 1 ? `${numero + 1} sur ${n}` : ''; $('recuTitre').textContent = titre; $('recuTexte').textContent = texte; $('recuSkins').replaceChildren(figure()); $('recuOui').textContent = cadeaux.oui || (n === 1 ? 'Super' : numero === n - 1 ? 'Voir le tout' : 'Suivant'); son.jouer(numero ? 'pouf' : 'attrape', .8);
}
function fete(l, suite = null, tout = false) { if (!l.length) return; cadeaux = l; numero = tout ? l.length : 0; suiteFete = suite; montrerCadeau(); if (!$('recu').open) $('recu').showModal(); }
$('prendreNormal').addEventListener('click', () => demanderPass('normal')); $('prendrePremium').addEventListener('click', () => demanderPass('premium'));
$('recuNon').addEventListener('click', () => { if (numero < 0) return $('recu').close(); numero = cadeaux.length; montrerCadeau(); });
$('recuOui').addEventListener('click', () => {
  if (numero < 0) { if (dejaPris(achatPass) || moi.gongs < coutPass(achatPass)) return $('recu').close(); const neufs = VERSIONS[achatPass].direct; acheterPass(achatPass); $('recu').close(); const l = cadeaux; return fetePass(achatPass, [portrait(SKIN_ACHAT, false, 0, 2), ...neufs.map(t => portrait(moi.perso, false, t, 2))]).then(() => fete(l)); }
  numero++; if (numero < cadeaux.length || (numero === cadeaux.length && cadeaux.length > 1)) return montrerCadeau(); $('recu').close();
});
$('recu').addEventListener('close', () => { const f = suiteFete; suiteFete = null; f?.(); });
// Page de test : reprend tout ce que le Pass a donné, pour refaire l'achat. Les pièces des cases déjà prises restent.
function rendrePass() {
  const { skins, tenues, bans, emotes } = SAISONS[SAISON], basses = moi.passe.pris.map(k => lot(k)); moi.bans = moi.bans.filter(i => !bans.includes(i) || basses.includes('b' + i)); moi.danses = moi.danses.filter(i => !emotes.includes(i)); if (!aMoiBan(moi.ban)) moi.ban = 0; if (!moi.danses.includes(moi.emote)) moi.emote = 0; moi.pieces = Math.max(0, moi.pieces - moi.passe.recu); moi.gongs += VERSIONS[moi.passe.or]?.prix || 0; Object.assign(moi.passe, { or: false, prisOr: [], apres: [], recu: 0 }); moi.skins = moi.skins.filter(s => !skins.includes(s)); moi.habits = moi.habits.filter(k => !tenues.includes(k % HAB));
  moi.portees = moi.portees.map((t, p) => aMoiTenue(t, p) ? t : 0); const p = aMoiSkin(moi.perso) ? moi.perso : 0; porter(p, moi.portees[p]); messageLot = ''; garder(); montrerPieces(); montrerPerso(); montrerPasse(); montrerMesSkins();
}
$('baisserPass').addEventListener('click', () => { if (!surClaude()) return; rendrePass(); Object.assign(moi.passe, { xp: 0, pris: [], prisOr: [], apres: [] }); garder(); $('orInfo').close(); ouvrirPasse(); });
$('rendrePass').addEventListener('click', () => { if (!surClaude()) return; rendrePass(); $('orInfo').close(); ouvrirPasse(); });
// L'animation d'achat, en plein écran. Toucher la passe, après le coup de minuit.
let pleinEcran = false; // Le menu derrière ne se dessine pas pendant une animation en plein écran.
const toileEntiere = c => { const k = Math.min(1.5, dpr); c.width = innerWidth * k; c.height = innerHeight * k; return k; }, calmeVoulu = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
function fetePass(v, l) {
  const d = $('animPass'), c = d.firstElementChild, x = c.getContext('2d'), or = v === 'premium', D = deroule(or, l.length), S = calmeVoulu() ? [] : bruitages(or, l.length); toileEntiere(c); d.showModal(); pleinEcran = true; son.tendre(0);
  return new Promise(ok => { const t0 = performance.now() / 1000 - (calmeVoulu() ? D.fin - 1.5 : 0); let fini = false; const la = () => performance.now() / 1000 - t0;
    const fin = () => { if (fini) return; fini = true; pleinEcran = false; c.onpointerdown = null; d.close(); ok(); }; c.onpointerdown = () => { if (la() > 3) fin(); }; d.oncancel = e => { e.preventDefault(); if (la() > 3) fin(); };
    (function pas() { if (fini) return; const t = la(); for (const b of S) if (!b.fait && t >= b[0]) { b.fait = true; if (t - b[0] < .5) son.jouer(b[1], b[2]); } dessinerPass(x, c.width, c.height, t, l, or, nomDe()); if (t >= D.fin) return fin(); requestAnimationFrame(pas); })(); });
}
// La révélation d'un achat, en plein écran. codes : les cadeaux. pack : le nom du pack, ou rien pour un skin seul. suite : ce qui vient après.
const rareteDe = c => { const i = +c.slice(1); return c[0] === 's' ? RARETE[i] : c[0] === 't' ? RARETE_T[i % HAB] : c[0] === 'b' ? BANNIERES[i].r || 0 : c[0] === 'n' ? SURNOMS[i].r : c[0] === 'e' ? rareteEmote(i) : 'PG'.includes(c[0]) ? i >= 1000 ? 4 : i >= 200 ? 2 : 0 : 1; };
const imageDe = c => { const i = +c.slice(1); return c[0] === 's' ? portrait(i, false, 0, 2) : c[0] === 't' ? portrait(i / HAB | 0, false, i % HAB, 2) : c[0] === 'e' ? photoEmote(i, 0, 0) : styleCase.image(c); }, nomDuCode = c => c[0] === 'e' ? EMOTES[+c.slice(1)].nom : styleCase.nom(c) + ({ P: ' pièces', G: ' Gongs' }[c[0]] || '');
function reveler(codes, pack = '', suite = null) {
  const d = $('revele'), c = d.firstElementChild, x = c.getContext('2d'), b = $('reveleOui'), film = document.createElement('canvas'); let k = toileEntiere(c), i = 0, tout = false, vu = false, fini = false, t0; film.width = film.height = 620;
  const L = codes.map(q => { const im = imageDe(q), r = rareteDe(q); return { c: q, im, skin: q[0] === 's', r, k: RARETES[r].k, nom: nomDuCode(q), sorte: 'PG'.includes(q[0]) ? 'Tout de suite dans ta bourse' : `${{ s: 'Skin', t: 'Tenue', b: 'Bannière', v: 'Cinématique', n: 'Surnom', e: 'Emote' }[q[0]]} ${RARETES[r].nom.toLowerCase()}` }; });
  const la = () => performance.now() / 1000, seul = L.length === 1, dire = () => { b.textContent = tout ? 'Super' : !vu ? 'Passer' : i < L.length - 1 ? 'Suivant' : seul ? 'Super' : 'Voir le tout'; }, partir = () => { vu = calmeVoulu(); t0 = la() - (vu ? delaiRevele(L[i]) + 1 : 0); if (!vu) son.jouer('fumee', .5); dire(); };
  const montre = () => { vu = true; t0 = Math.min(t0, la() - delaiRevele(L[i])); dire(); son.jouer(L[i].r > 2 ? 'cloche' : 'pouf', .8); son.jouer(L[i].skin ? 'victoire' : 'attrape', .7); if (L[i].skin) jouerEmote(1, .5); };
  const fermer = () => { if (fini) return; fini = true; pleinEcran = false; removeEventListener('resize', ajuste); son.couper(); d.close(); suite?.(); }, ajuste = () => { k = toileEntiere(c); };
  const avancer = () => { if (tout) return fermer(); if (!vu) return montre(); if (la() - t0 - delaiRevele(L[i]) < .35) return; if (i < L.length - 1) { son.couper(); i++; return partir(); } if (seul) return fermer(); son.couper(); tout = true; t0 = la(); dire(); son.jouer('victoire', .8); };
  b.onclick = e => { e.stopPropagation(); avancer(); }; c.onclick = avancer; d.oncancel = e => { e.preventDefault(); avancer(); }; addEventListener('resize', ajuste); pleinEcran = true; if (!d.open) d.showModal(); partir();
  (function pas() { if (fini) return; const t = la() - t0, o = L[i], bas = (innerHeight - b.offsetTop + 8) * k; if (!tout && !vu) { const A = aiguille(t, o), n = A.q > 0 ? 1000 + Math.ceil(A.vu * 12 - .05) : Math.floor(A.tours * 12); if (n !== o.n && (A.q > 0 || la() - (o.tic || 0) > .055)) { o.n = n; o.tic = la(); son.jouer(A.q > 0 ? 'clic' : 'tic', A.q > 0 ? .5 + A.q * .5 : .45); } if (t >= delaiRevele(o)) montre(); }
    if (!tout && vu && o.skin) { const u = t - delaiRevele(o); try { filmerEmote(film, 1, +o.c.slice(1), 0, u % (dureeDe(1) - .3), Math.min(innerHeight, innerWidth, 560)); o.film = film; } catch { o.film = null; } }
    if (tout) dessinerTout(x, c.width, c.height, t, L, pack, bas); else dessinerRevele(x, c.width, c.height, t, o, pack, bas); requestAnimationFrame(pas); })();
}
// --- La roue de minuit, et les packs surprise qui s'ouvrent avec elle. Un cadeau : une lettre (P pièces, G Gongs, s skin, t tenue, b bannière, v cinématique) et son numéro.
const imagesCases = new Map(), planche = (l, h, f) => { const c = document.createElement('canvas'); c.width = l; c.height = h; f(c.getContext('2d')); return c; };
const imageSymbole = id => { const i = new Image(), s = $(id); i.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="${s.getAttribute('viewBox')}">${s.innerHTML}</svg>`); return i; };
const styleCase = {
  image: c => { const k = 'PG'.includes(c[0]) ? c[0] : c, i = +c.slice(1); if (!imagesCases.has(k)) imagesCases.set(k, k === 'P' ? imageSymbole('piece') : k === 'G' ? imageSymbole('gong') : c[0] === 'b' ? planche(280, 80, x => banniere(x, 4, 4, 272, 72, i)) : c[0] === 'n' ? planche(300, 78, x => plaque(x, 300, 78, i)) : c[0] === 'v' ? planche(144, 162, x => carte(x, 144, 200, { nom: '', ban: 0, cin: i }, portrait(moi.perso, false, 0), 2)) : planche(144, 162, x => x.drawImage(c[0] === 's' ? portrait(i, false, 0) : portrait(i / HAB | 0, false, i % HAB), 0, 0, 144, 162))); const im = imagesCases.get(k); return im.complete === false ? null : im; },
  nom: c => { const i = +c.slice(1); return 'PG'.includes(c[0]) ? i.toLocaleString('fr-FR') : c[0] === 's' ? PERSOS[i].nom : c[0] === 't' ? TENUES[i % HAB] : { b: BANNIERES, v: CINEMATIQUES, n: SURNOMS }[c[0]][i].nom; },
  couleur: c => ({ P: ['#25387f', '#1f63a8'], G: ['#5a35a0', '#7a4fd0'], t: ['#1a7a70', '#2a9a8c'], v: ['#9a3f6c', '#b85585'], n: ['#2a4a5a', '#3a6a7a'] })[c[0]] || Array(2).fill(RARETES[c[0] === 'b' ? BANNIERES[+c.slice(1)].r || 0 : RARETE[+c.slice(1)]].k) };
const manque = () => ({ n: SURNOMS.flatMap((q, i) => q.p && !aMoiSur(i) ? [i] : []), s: PRIX_SKINS.flatMap((p, i) => p && !aMoiSkin(i) ? [i] : []), b: BANNIERES.flatMap((q, i) => (q.p || q.g) && !aMoiBan(i) ? [i] : []), v: CINEMATIQUES.flatMap((q, i) => (q.p || q.g) && !aMoiCin(i) ? [i] : []), t: PERSOS.flatMap((q, p) => aMoiSkin(p) ? PRIX_TENUES.flatMap((x, t) => x && !aMoiTenue(t, p) ? [p * HAB + t] : []) : []) });
// Ce qui peut sortir d'un pack, pour le montrer : des cadeaux pris au hasard, de toutes les sortes.
function melange(n) { const m = manque(), l = [], un = q => q[Math.floor(Math.random() * q.length)]; for (let r = 0; r < 28; r++) { const c = ['b', 's', 'n', 't', 'b', 's', 'v'][r % 7], q = m[c].filter(i => !l.includes(c + i)); if (q.length) l.push(c + un(q)); if (r % 3 === 1) { const g = SURPRISES_PACKS[n].gains[(r / 3 | 0) % 6][0]; if (!l.includes(g)) l.push(g); } } return l.length > 4 ? l : ['P30', 'P50', 'P80', 'P40', 'P130']; }
// Donne un cadeau. Renvoie le titre et le détail à afficher.
function recevoir(c) {
  const i = +c.slice(1), ajouter = (l, v) => { if (!moi[l].includes(v)) moi[l] = [...moi[l], v].sort((x, y) => x - y); };
  if (c[0] === 'P') { moi.pieces += i; return [`${i} pièces`, i < 60 ? ['Bon. C’est toujours ça.', 'De quoi acheter un demi-chapeau.', 'La roue a rigolé.', 'On dira que c’est un début.'][i / 5 % 4 | 0] : i < 200 ? 'Pas mal !' : 'Gros lot de pièces !']; }
  if (c[0] === 'G') { moi.gongs += i; return [`${i.toLocaleString('fr-FR')} Gongs`, i > 999 ? 'Une chance sur un million. Fais une capture, personne ne te croira.' : 'Dong !']; }
  if (c[0] === 's') { const p = PERSOS[i], R = RARETES[RARETE[i]].nom; if (aMoiSkin(i)) { const v = doubleSkin(i); moi.pieces += v; return [`${p.nom}, en double`, `Tu l’avais déjà : +${v} pièces.`]; } ajouter('skins', i); return [`${p.nom} !`, `${R}. ${p.mot}`]; }
  if (c[0] === 't') { ajouter('habits', i); return [`Tenue ${TENUES[i % HAB]} !`, `Pour ${PERSOS[i / HAB | 0].nom}. Elle est dans ton casier.`]; }
  if (c[0] === 'b' && aMoiBan(i)) { const v = doubleBan(i); moi.pieces += v; return [`Bannière ${BANNIERES[i].nom}, en double`, `Tu l’avais déjà : +${v} pièces.`]; }
  if (c[0] === 'n') { ajouter('surs', i); return [`Surnom « ${SURNOMS[i].nom} »`, `${RARETES[SURNOMS[i].r].nom}. Il est dans ton casier.`]; }
  ajouter(c[0] === 'b' ? 'bans' : 'cins', i); return c[0] === 'b' ? [`Bannière ${BANNIERES[i].nom} !`, `${RARETES[BANNIERES[i].r].nom}. Elle est dans ton casier.`] : [`Cinématique ${CINEMATIQUES[i].nom} !`, CINEMATIQUES[i].texte];
}
// etatRoue : ce qui est à l'écran. pack : -1 pour la roue. lots : les cadeaux d'un pack, déjà donnés et enregistrés.
const etatRoue = { pack: -1, cases: [], pos: 0, gagne: -1, tourne: false, lots: [], vus: 0, retour: 'accueil', jour: 0 };

function montrerRoue() {
  $('rouePoint').hidden = !moi.tickets.n; $('rouePoint').textContent = moi.tickets.n; if (ecran !== 'roue') return; const e = etatRoue, P1 = e.pack >= 0, fini = P1 && e.vus >= e.lots.length; $('roueOffrir').hidden = P1; $('roueOffrir').disabled = e.tourne; $('roueTitre').textContent = P1 ? SURPRISES_PACKS[e.pack].nom : 'La roue de minuit';
  const b = $('roueTourner'); b.disabled = e.tourne; b.replaceChildren(P1 ? fini ? 'Super' : `Cadeau ${e.vus + 1} sur ${e.lots.length}` : e.lots.length ? 'Rejouer' : 'Tourner'); if (!P1) { const s = document.createElement('small'); s.textContent = enTickets(ROUE.prix); b.append(s); }
  $('roueStop').hidden = !e.lots.length || fini; $('roueStop').textContent = e.tourne || P1 ? 'Stop' : 'Super';
  $('roueRetour').disabled = e.tourne; if (!e.tourne) $('roueBourse').textContent = enTickets(moi.tickets.n);
}
// Un ticket, un cadeau.
function unTirage(j) { const c = tirerRoue(j, aMoiSkin, moi.roue.sans, moi.roue.sansU, Math.random, aMoiBan), s = c[0] === 's', u = s && RARETE[+c.slice(1)] === 4; moi.roue.n++; moi.roue.sans = s ? 0 : moi.roue.sans + 1; moi.roue.sansU = u ? 0 : moi.roue.sansU + 1; return c; }
function ouvrirRoue(retour = 'accueil') { nouveauJour(); Object.assign(etatRoue, { pack: -1, cases: casesRoue(jour), pos: 0, gagne: -1, tourne: false, lots: [], vus: 0, retour, jour }); $('roueGains').replaceChildren(); $('roueTexte').textContent = `Un skin est garanti dans ${Math.max(1, ROUE.garanti - moi.roue.sans)} tours au plus.`; va('roue'); montrerRoue(); }
// Un pack : tout est tiré, donné et enregistré tout de suite. La roue ne fait que montrer, un cadeau après l'autre.
function ouvrirPack(n, retour = 'accueil') {
  const q = SURPRISES_PACKS[n], cases = melange(n), lots = []; let ultra = false; for (let i = 0; i < q.cadeaux; i++) { const c = tirerCadeau(n, manque(), i === q.cadeaux - 1 && !ultra && moi.packs.sans + 1 >= GARANTI); if (c[0] === 's' && RARETE[+c.slice(1)] === 4) ultra = true; lots.push([c, ...recevoir(c)]); }
  moi.packs.n++; moi.packs.sans = ultra ? 0 : moi.packs.sans + 1; garder(); lots.forEach(([c], i) => { if (!cases.includes(c)) cases.splice(3 + i * 5 % Math.max(4, cases.length), 0, c); });
  Object.assign(etatRoue, { pack: n, cases, pos: 0, gagne: -1, tourne: false, lots, vus: 0, retour }); $('roueGains').replaceChildren(); $('roueTexte').textContent = q.cadeaux > 1 ? `${q.cadeaux} cadeaux t’attendent.` : 'Un cadeau t’attend.'; va('roue'); montrerRoue();
}
async function tournerRoue() {
  const e = etatRoue; if (e.tourne) return; let lot; const avant = moi.pieces;
  if (e.pack >= 0) { if (e.vus >= e.lots.length) return toutLePack(); lot = e.lots[e.vus]; }
  else {
    if (e.jour !== jourDe()) return ouvrirRoue(e.retour); if (moi.tickets.n < ROUE.prix) { $('roueTexte').textContent = 'Plus de ticket. Il y en a à la boutique, et un gratuit à minuit.'; son.jouer('rate', .7); return; }
    moi.tickets.n -= ROUE.prix; const c = unTirage(e.jour); $('roueBourse').textContent = enTickets(moi.tickets.n); lot = [c, ...recevoir(c)]; e.lots.push(lot); compterDefi('roue'); garder(); }
  e.tourne = true; e.coupe = false; e.gagne = -1; $('roueTexte').textContent = ''; montrerRoue(); const but = e.cases.indexOf(lot[0]);
  e.pos = await lancerRoue(e.pos, but, e.cases.length, p => { e.pos = p; }, k => son.jouer('clic', .25 + .5 * k), e.pack >= 0 ? 3400 : 4600, () => e.coupe);
  e.tourne = false; e.gagne = Math.round(e.pos); if (e.pack >= 0) { e.vus++; const f = document.createElement('figure'), im = styleCase.image(lot[0]); if (im) f.append(planche(144, 162, x => { const q = im.width / im.height, w = Math.min(144, 162 * q), h = w / q; x.drawImage(im, (144 - w) / 2, (162 - h) / 2, w, h); })); $('roueGains').append(f); }
  const b = document.createElement('b'); b.textContent = lot[1]; $('roueTexte').replaceChildren(b, ' ', lot[2]); son.jouer(lot[0][0] === 'P' && +lot[0].slice(1) < 60 ? 'point' : 'attrape', .9); montrerPieces(); montrerPerso(); montrerMesSkins(); montrerPasse(); montrerRoue(); if (e.coupe) return toutLePack(); if (e.pack >= 0 && e.vus >= e.lots.length) setTimeout(() => { if (ecran === 'roue' && etatRoue.lots === e.lots && !$('recu').open) toutLePack(); }, 1700);
}
// Stop, ou la fin d'un pack : tout ce qu'on a gagné, puis retour au menu. Pendant que ça tourne, la roue s'arrête d'abord net.
function stopRoue() { const e = etatRoue; if (e.tourne) e.coupe = true; else toutLePack(); }
function toutLePack() { const l = etatRoue.lots; if (!l.length) return quitterRoue(); if ($('recu').open || $('revele').open) return; const neufs = l.filter(([c, q]) => c[0] === 's' && !q.includes('en double')).map(q => q[0]); if (neufs.length && !l.vus) { l.vus = true; return reveler(neufs, '', toutLePack); } fete(l.map(([c, t, d]) => [t, d, () => { const im = styleCase.image(c); return im ? figureImage(im) : figureSvg('piece', ''); }]), () => { if (etatRoue.retour === 'nuits') return quitterRoue(); va('accueil'); if (ecran === 'accueil') { montrerRayon(); ouvrirOnglet('Jeu'); } }, l.length > 1); }
function quitterRoue() { const e = etatRoue; if (e.tourne) return; if (e.retour === 'nuits') { va('nuits'); montrerPasse(); } else { va('accueil'); montrerRayon(); } }
$('versRoue').addEventListener('click', () => ouvrirRoue()); $('roueOffrir').addEventListener('click', () => { if (!etatRoue.tourne) ouvrirOffre('r1'); }); $('roueTourner').addEventListener('click', tournerRoue); $('roueRetour').addEventListener('click', quitterRoue); $('roueStop').addEventListener('click', stopRoue);
$('roueChances').addEventListener('click', () => {
  const q = SURPRISES_PACKS[etatRoue.pack], pc = v => v.toLocaleString('fr-FR', { maximumFractionDigits: 4 }) + ' %', S = q ? q.skins : PARTS_SKINS, B = q ? q.bans : PARTS_BANS, l = [...RARETES.map((r, i) => [`Bannière ${r.nom.toLowerCase()}`, B[i]]), ...RARETES.map((r, i) => [`Skin ${r.nom.toLowerCase()}`, S[i]]), ...(q ? [...['Tenue', 'Cinématique', 'Surnom'].map((n, i) => [n, q.parts[i]]), ...q.gains.map(([c, p]) => [c.slice(1) + (c[0] === 'P' ? ' pièces' : ' Gongs'), p])] : GROUPES.map(g => [g.nom, g.part]))];
  $('chances').querySelector('table').replaceChildren(...l.map(([n, v]) => { const tr = document.createElement('tr'); for (const s of [n, pc(v)]) { const td = document.createElement('td'); td.textContent = s; tr.append(td); } return tr; }));
  $('chances').querySelector('p').textContent = q ? `${q.cadeaux > 1 ? `Pour chacun des ${q.cadeaux} cadeaux` : 'Pour ton cadeau'}. Tu reçois d’abord ce que tu n’as pas. Si tu as déjà tout, tu reçois des pièces. Ultra nuit garantie à la ${GARANTI}e roue sans en avoir.` : `Les cases ont la même taille, mais pas les mêmes chances. 10 000 Gongs, c’est une chance sur un million. Un skin garanti après ${ROUE.garanti} tours sans skin, une Ultra nuit après ${ROUE.ultra} tours sans en avoir.`; $('chances').showModal();
}); $('chancesOk').addEventListener('click', () => $('chances').close());
// La roue se dessine en continu quand elle est à l'écran. Au repos, elle défile doucement pour montrer ce qu'on peut gagner.
function dessinerLaRoue(t, dt) { const e = etatRoue, c = $('roueDessin'), d = Math.min(2, dpr), w = Math.round(c.clientWidth * d), h = Math.round(c.clientHeight * d); if (!w) return; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } if (!e.tourne && e.gagne < 0) e.pos += dt * .7; const l = Math.min(w, h * 2.35), x = c.getContext('2d'); x.clearRect(0, 0, w, h); x.save(); x.translate((w - l) / 2, 0); dessinerRoue(x, l, h, e.cases, e.pos, styleCase, e.gagne, t); x.restore(); }
// Dans la boutique, les cases de la roue et des packs montrent tour à tour ce qu'on peut gagner.
// La fiche d'un pack : ses objets passent un par un, en boucle.
const SORTES = { s: 'Skin', t: 'Tenue pour tous tes skins', b: 'Bannière', v: 'Cinématique', n: 'Surnom' };
function montrerPack(x, l, h, q, t0) {
  const t = Math.max(0, t0);  const D = 1.9, k = Math.floor(t / D), u = t % D, glisse = Math.min(1, u / .38), e = 1 - (1 - glisse) ** 3; x.clearRect(0, 0, l, h);
  const un = (c, dx, a) => { const im = styleCase.image(c), r = 'st'.includes(c[0]) ? c[0] === 's' ? RARETE[+c.slice(1)] : RARETE_T[c.slice(1) % HAB] : c[0] === 'b' ? BANNIERES[+c.slice(1)].r : c[0] === 'n' ? SURNOMS[+c.slice(1)].r : 1, w = Math.min(l * .84, h * .82), hh = h * .84, X = l / 2 + dx, Y = h * .45; x.save(); x.globalAlpha = a; x.translate(X, Y); x.rotate(dx / l * .3); x.fillStyle = '#fbf3dc'; x.strokeStyle = '#1d1a1c'; x.lineWidth = h * .014; x.beginPath(); x.roundRect(-w / 2, -hh / 2, w, hh, h * .06); x.fill(); x.stroke(); x.save(); x.beginPath(); x.roundRect(-w / 2 + h * .025, -hh / 2 + h * .025, w - h * .05, hh * .7, h * .045); x.clip(); x.fillStyle = styleCase.couleur(c)[0]; x.fillRect(-w / 2, -hh / 2, w, hh); x.fillStyle = 'rgba(255,255,255,.12)'; x.translate(0, -hh * .13); x.rotate(t * .3); for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, h, i * .698, i * .698 + .35); x.fill(); } x.restore(); if (im) { const f = im.width / im.height, H = Math.min(hh * .62, (w * .86) / f), W = H * f; x.drawImage(im, -W / 2, -hh * .13 - H / 2, W, H); }
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#1d1a1c'; let s = h * .085; const po = () => { x.font = `400 ${s}px Ranchers,Impact,sans-serif`; }; po(); while (s > 8 && x.measureText(styleCase.nom(c)).width > w * .88) { s *= .94; po(); } x.fillText(styleCase.nom(c), 0, hh * .31); { const d = `${SORTES[c[0]]}, ${RARETES[r].nom.toLowerCase()}`; let z = h * .042; x.font = `600 ${z}px Cabin,sans-serif`; z *= Math.min(1, w * .9 / x.measureText(d).width); x.font = `600 ${z}px Cabin,sans-serif`; x.fillText(d, 0, hh * .42); } x.restore(); };
  if (k > 0 && glisse < 1) un(q[(k - 1) % q.length], -e * l * .9, 1 - e); un(q[k % q.length], k ? (1 - e) * l * .9 : 0, k ? e : 1);
  q.forEach((c, i) => { x.fillStyle = i === k % q.length ? '#ffd95e' : 'rgba(255,255,255,.4)'; x.beginPath(); x.arc(l / 2 + (i - (q.length - 1) / 2) * h * .06, h * .95, h * (i === k % q.length ? .019 : .013), 0, 7); x.fill(); });
}
function defiler(c) { const q = c.quoi[Math.floor(performance.now() / 750) % c.quoi.length], im = styleCase.image(q), x = c.getContext('2d'); x.fillStyle = styleCase.couleur(q)[0]; x.fillRect(0, 0, 144, 162); if (im) { const r0 = im.width / im.height, w = Math.min(134, 150 * r0), h = w / r0; x.drawImage(im, (144 - w) / 2, (162 - h) / 2, w, h); } }
setInterval(() => { if (ecran === 'accueil' && onglet === 'Boutique' && !document.hidden) document.querySelectorAll('#rayon .defile').forEach(c => { const r = c.getBoundingClientRect(); if (r.right > 0 && r.left < innerWidth) defiler(c); }); }, 375);
// --- Mes skins : tout le monde y est. En couleur ceux qu'on a, en gris les autres.
const casesSkins = new Map();
function montrerMesSkins() {
  const a = PERSOS.map((p, i) => i).filter(i => aMoiSkin(i)); if (ecran !== 'mesSkins') return; $('mesSkinsNombre').textContent = `${a.length} / ${PERSOS.length}`;
  if (!casesSkins.size) $('grilleSkins').append(...RARETES.flatMap((q, r) => { const h = document.createElement('h3'); h.style.setProperty('--r', q.k); h.dataset.r = r; return [h, ...PERSOS.flatMap((p, i) => { if (RARETE[i] !== r) return []; const b = document.createElement('button'); b.append(tardif(i, 144, 162), p.nom, rarete(r)); b.style.setProperty('--r', q.k); if (saisonDe(i)) { const s = document.createElement('small'); s.textContent = `Saison ${saisonDe(i)}`; b.append(s); } b.addEventListener('click', () => ouvrirFiche(i)); casesSkins.set(i, b); return [b]; })]; }));
  for (const h of $('grilleSkins').querySelectorAll('h3')) { const l = [...casesSkins.keys()].filter(i => RARETE[i] === +h.dataset.r); h.textContent = `${RARETES[h.dataset.r].nom} : ${l.filter(aMoiSkin).length} sur ${l.length}`; }
  for (const [i, b] of casesSkins) { b.className = aMoiSkin(i) ? '' : 'gris'; b.setAttribute('aria-pressed', i === moi.perso); b.setAttribute('aria-label', `${PERSOS[i].nom}, ${RARETES[RARETE[i]].nom}${aMoiSkin(i) ? '' : ', pas encore à toi'}`); }
}
$('versMesSkins').addEventListener('click', () => { const c = $('ongletSkins').dataset.cas; if (c === 'Skins') { va('mesSkins'); montrerMesSkins(); return; } catTout = c; va('collectionTout'); montrerCollection(true); });
// --- Toute la collection d'une catégorie : en couleur ce qu'on a, en gris le reste, et comment l'obtenir.
let catTout = 'Bans', cleTout = ''; const cellules = new Map(), dejaDessine = new WeakSet();
const regardC = new IntersectionObserver(l => { for (const e of l) if (e.isIntersecting && !dejaDessine.has(e.target)) { dejaDessine.add(e.target); regardC.unobserve(e.target); e.target.peindre(); } }, { rootMargin: '160px' });
const toileC = (l, h, f) => { const c = document.createElement('canvas'); c.width = l; c.height = h; c.peindre = () => f(c.getContext('2d')); regardC.observe(c); return c; };
const NOMS_STATS = { tenues: 'Jamais trouvé', prises: 'Joueurs attrapés', parties: 'Parties finies', defis: 'Défis réussis', manches: 'Manches jouées' };
const prixCourt = q => [q.p && `${q.p} pièces`, q.g && `${q.g} Gongs`].filter(Boolean).join(' ou ');
const exploit = (s, n) => `${NOMS_STATS[s]} : ${Math.min(n, moi.stats[s])} sur ${n}`;
// l : les numéros, r : la rareté, mien, mis, dessin, mettre, comment : comment l'obtenir.
const DANS_PASS = 'Dans le Pass, puis en boutique après la saison';
const TOUT = {
  Tenues: { titre: () => `Les tenues de ${PERSOS[moi.perso].nom}`, l: () => tenuesPour(moi.perso), r: i => RARETE_T[i], nom: i => TENUES[i], mien: i => aMoiTenue(i), mis: i => moi.tenue === i, dessin: i => { const p = moi.perso; return toileC(144, 162, x => x.drawImage(portrait(p, false, i), 0, 0, 144, 162)); }, mettre: i => { porter(moi.perso, i); montrerPerso(); }, k: i => 't' + (moi.perso * HAB + i), comment: i => i === TENUE_ECLATS ? 'Trouve les six fragments de l’horloge' : PRIX_TENUES[i] === null ? APRES.tenues.includes(i) ? 'Après-pass de Séléné, jamais en boutique' : DANS_PASS : HABITS.includes(moi.perso * HAB + i) ? `En boutique aujourd’hui : ${PRIX_TENUES[i]} pièces` : `${enGongs(PRIX_TENUES[i])} Gongs` },
  Bans: { titre: () => 'Toutes les bannières', l: () => BANNIERES.map((q, i) => i), r: i => BANNIERES[i].r || 0, nom: i => BANNIERES[i].nom, mien: aMoiBan, mis: i => moi.ban === i, dessin: i => toileC(280, 80, x => banniere(x, 4, 4, 272, 72, i)), mettre: i => { moi.ban = i; }, k: i => 'b' + i, comment: i => prixCourt(BANNIERES[i]) || (e => e ? exploit(e.stat, e.n) : DANS_PASS)(EXPLOITS.find(e => e.ban === i)) },
  Surs: { titre: () => 'Tous les surnoms', l: () => SURNOMS.map((q, i) => i).slice(1), r: i => SURNOMS[i].r, nom: i => SURNOMS[i].nom, mien: aMoiSur, mis: i => moi.sur === i, dessin: i => toileC(300, 78, x => plaque(x, 300, 78, i)), mettre: i => { moi.sur = i; }, k: i => 'n' + i, comment: i => SURNOMS[i].e ? exploit(...SURNOMS[i].e) : NOMS_JOUR.includes(i) ? `En boutique : ${prixCourt(SURNOMS[i])}` : `${SURNOMS[i].g} Gongs`, sansNom: true },
  Cins: { titre: () => 'Toutes les cinématiques', l: () => CINEMATIQUES.map((q, i) => i), nom: i => CINEMATIQUES[i].nom, mien: aMoiCin, mis: i => moi.cin === i, dessin: i => toileC(132, 184, x => carte(x, 132, 184, { nom: '', ban: moi.ban, cin: i }, portrait(moi.perso, false, 0), 2)), mettre: i => { moi.cin = i; }, k: i => 'v' + i, comment: i => prixCourt(CINEMATIQUES[i]) },
  Emotes: { titre: () => 'Toutes les emotes', l: () => EMOTES.map((q, i) => i), nom: i => EMOTES[i].nom, mien: i => moi.danses.includes(i), mis: i => moi.emote === i, dessin: i => toileC(200, 200, x => x.drawImage(photoEmote(i, 0, 0), 0, 0, 200, 200)), mettre: i => { moi.emote = i; }, k: i => 'e' + i, comment: i => EMOTES[i].prix === null ? DANS_PASS : prixCourt({ p: EMOTES[i].prix, g: EMOTES[i].prix && enGongs(EMOTES[i].prix) }) } };
function montrerCollection(neuf = false) {
  const T = TOUT[catTout], l = T.l(), cle = catTout + (catTout === 'Tenues' ? moi.perso : ''), G = $('grilleTout'), groupes = T.r ? RARETES.map((q, r) => r) : [-1]; $('collectionTout').querySelector('h2').textContent = T.titre(); $('collectionTout').querySelector('b').textContent = `${l.filter(T.mien).length} / ${l.length}`;
  if (cle !== cleTout) { cleTout = cle; cellules.clear(); G.className = 'c' + catTout; G.replaceChildren(...groupes.flatMap(r => { const m = l.filter(i => r < 0 || T.r(i) === r), t = document.createElement('h3'); if (!m.length) return []; t.hidden = r < 0; if (r >= 0) t.style.setProperty('--r', RARETES[r].k); t.dataset.r = r; return [t, ...m.map(i => { const b = document.createElement('button'), s = document.createElement('small'); if (r >= 0) b.style.setProperty('--r', RARETES[r].k); b.append(T.dessin(i), ...(T.sansNom ? [] : [T.nom(i)]), s); b.addEventListener('click', () => toucherCase(i)); cellules.set(i, b); return b; })]; })); }
  if (neuf) G.scrollTop = 0; for (const t of G.querySelectorAll('h3')) if (+t.dataset.r >= 0) { const m = l.filter(i => T.r(i) === +t.dataset.r); t.textContent = `${RARETES[t.dataset.r].nom} : ${m.filter(T.mien).length} sur ${m.length}`; }
  for (const [i, b] of cellules) { const a = T.mien(i), t = T.mis(i) ? 'Sur toi' : a ? 'À toi' : T.comment(i); b.classList.toggle('gris', !a); b.setAttribute('aria-pressed', T.mis(i)); b.setAttribute('aria-label', `${T.nom(i)}, ${t}`); if (b.lastElementChild.textContent !== t) b.lastElementChild.textContent = t; }
}
function toucherCase(i, sur = false) {
  const T = TOUT[catTout]; if (T.mien(i)) return essayer(T.k(i));
  const k = T.k(i), a = infos(k), vieux = cellules.get(i).querySelector('canvas'), im = document.createElement('canvas'), encore = s => toucherCase(i, s); encore.sur = sur; im.width = vieux.width; im.height = vieux.height; if (!dejaDessine.has(vieux)) { dejaDessine.add(vieux); vieux.peindre(); } im.getContext('2d').drawImage(vieux, 0, 0); if (!sur) son.jouer('pouf', .4);
  const boutons = []; if (catTout === 'Tenues') { if (!aMoiSkin(moi.perso)) boutons.push([`Il te faut d’abord ${PERSOS[moi.perso].nom}`, null]); else if (a.gongs && a.prix) { boutons.push(boutonGongs('Débloquer', a.gongs, () => { aPayer = k; $('grand').close(); acheter('gongs'); }, encore)); if (HABITS.includes(+k.slice(1)) && !sur) boutons.push(['Acheter en pièces', () => { $('grand').close(); demander(k); }, `Aujourd’hui : ${a.prix} pièces`]); } else boutons.push(['Voir le Pass', () => { $('grand').close(); ouvrirPasse(); }, '', 'gong']); }
  else if (a.prix || a.gongs) boutons.push(['Acheter', () => { $('grand').close(); demander(k); }, prixCourt({ p: enBoutique(k) && a.prix, g: a.gongs }), 'gong']); else if (T.comment(i) === DANS_PASS) boutons.push(['Voir le Pass', () => { $('grand').close(); ouvrirPasse(); }, `Saison ${SAISON}. En boutique après.`, 'gong']); else boutons.push(['Joue pour le gagner', null, T.comment(i)]);
  if (cadeauBon(k)) boutons.unshift(boutonOffrir(k));
  ouvrirGrand({ figure: im, r: T.r ? T.r(i) : -1, nom: T.nom(i), texte: catTout === 'Tenues' ? `Pour ${PERSOS[moi.perso].nom}. ${T.comment(i)}.` : a.texte, boutons });
}
// Sur la page de test privée d'Iwan : à sa demande, tout ce qu'il avait est retiré, et il repart avec 10 000 pièces et 10 000 Gongs. Une seule fois. Jamais sur le site public.
const montrerTout = () => {
  if (moi.passe.vitrine || !surClaude()) return; Object.assign(moi.passe, { vitrine: 6, or: false, pris: [], prisOr: [], apres: [], recu: 0 });
  Object.assign(moi, { skins: [], habits: [], bans: [], cins: [], surs: [], bruits: [], danses: EMOTES.flatMap((e, i) => e.prix === 0 ? [i] : []), perso: 0, tenue: 0, portees: PERSOS.map(() => 0), ban: 0, cin: 0, sur: 0, emote: 0, packs: { sans: 0, n: 0 }, pieces: 10000, gongs: 10000 });
  garder(); direQui(); montrerPieces(); montrerPerso(); montrerPasse(); montrerMesSkins(); montrerRayon();
}; setTimeout(montrerTout, 0); setTimeout(montrerTout, 1500);
montrerPasse();
$('refuser').addEventListener('click', () => $('achat').close());
const titreAchat = 'Super, c’est à toi !';
function acheter(monnaie) {
  nouveauJour(); $('achat').close(); const k0 = aPayer; aPayer = ''; if (!k0) return; const a = infos(k0); if (a.tickets) { if (moi.tickets.n < a.tickets) return; moi.tickets.n -= a.tickets; garder(); montrerPieces(); return ouvrirPack(+k0.slice(1)); } const prix = monnaie === 'pieces' ? enBoutique(k0) && a.prix : a.gongs; if (a.aToi || a.manque || !prix || moi[monnaie] < prix) return; moi[monnaie] -= prix; if (k0 === 'l0') { const avantT0 = moi.tickets.n; moi.tickets.n += lotTickets; lotTickets = 1; garder(); montrerPieces(); montrerRayon(); montrerRoue(); return fete([[titreAchat, `${enTickets(moi.tickets.n - avantT0)} dans ta poche. Tu en as ${moi.tickets.n}.`, () => figureSvg('ticket', moi.tickets.n - avantT0)]]); }
  const prendre = (l, i) => { if (!moi[l].includes(i)) moi[l] = [...moi[l], i].sort((x, y) => x - y); };
  for (const k of k0[0] === 'p' ? dansPack(+k0.slice(1)) : [k0]) { const i = +k.slice(1); if (k[0] === 'T') { PERSOS.forEach((q, p) => prendre('habits', p * HAB + i)); porter(moi.perso, i); continue; } prendre(LISTES[k[0]], i); if (k[0] === 't') porter(i / HAB | 0, i % HAB); if (k[0] === 's') porter(i, moi.portees[i] || 0); if (k[0] === 'c') moi.cri = i; if (k[0] === 'b') moi.ban = i; if (k[0] === 'v') moi.cin = i; if (k[0] === 'n') moi.sur = i; } // Ce qu'on achète se porte tout de suite.
  garder(); direQui(); montrerPieces(); montrerPerso(); montrerMesSkins(); apercu = null; if (k0[0] === 'e') { moi.emote = +k0.slice(1); garder(); direQui(); montrerPieces(); }
  if (k0[0] === 'p') return reveler(itemsPack(+k0.slice(1)), a.nom); if (k0[0] === 's') return reveler([k0]);
  fete([[titreAchat, `Tu viens d’acheter ${{ t: 'la tenue', b: 'la bannière', v: 'la cinématique', n: 'le surnom', e: 'l’emote', c: 'le bruit' }[k0[0]]} « ${a.nom} ». C’est déjà sur toi.`, () => figureImage(imageDe(k0))]]); if (k0[0] === 'e') bouger(moi.emote);
}
// --- Offrir. On paie tout de suite. Le cadeau part quand les deux amis ont le jeu ouvert en même temps, sinon il attend sur cet appareil.
const boutonOffrir = k => ['Offrir', () => { $('grand').close(); ouvrirOffre(k); }, '', 'offrir'];
// Ce qu'il faut savoir d'un cadeau : nom, prix, s'il l'a déjà, s'il lui manque le skin.
function infosDon(c) {
  const i = +c.slice(1); if (c[0] === 'x') return { nom: SURPRISES_PACKS[i].nom, tickets: SURPRISES_PACKS[i].prix }; if (c[0] === 'r') return { nom: i > 1 ? `${i} tours de roue` : 'un tour de roue', tickets: ROUE.prix * i };
  if (c[0] !== 'p') { const q = infos(c); return { ...q, prix: enBoutique(c) ? q.prix : 0 }; }
  const P = packDe(i), somme = P.dans.reduce((n, q) => n + (q[0] === 'T' ? PRIX_TENUES[+q.slice(1)] : infos(q).prix), 0), prix = Math.ceil(somme / 10) * 5; return { nom: P.nom, prix, gongs: enGongs(prix), aToi: P.dans.every(q => infos(q).aToi) };
}
const itemsDon = c => { const P = packDe(+c.slice(1)); return P.dans.map(q => q[0] === 'T' ? 't' + (P.pose * HAB + +q.slice(1)) : q); };
const MONNAIES = { pieces: ['pièce', 'oui'], gongs: ['Gong', 'gong'], tickets: ['ticket', 'oui'] }, enM = (n, m) => `${n} ${MONNAIES[m][0]}${n > 1 ? 's' : ''}`, bourse = m => m === 'tickets' ? moi.tickets.n : moi[m], bouger1 = (m, n) => { if (m === 'tickets') moi.tickets.n += n; else moi[m] += n; };
const don = { k: '', a: '', sur: '' };
function ouvrirOffre(k) { Object.assign(don, { k, a: '', sur: '' }); amis.ouvrir(); amis.chercher(); montrerOffre(); if (!$('offre').open) $('offre').showModal(); }
function montrerOffre() {
  const k = don.k; if (!k) return; const q = infosDon(k), i = +k.slice(1), l = moi.amis.l.map(a => ({ ...a, e: amis.enLigne(a.code) })).sort((a, b) => !!b.e - !!a.e || a.nom.localeCompare(b.nom)), S = $('offreListe').scrollTop, pr = { pieces: q.prix || 0, gongs: q.gongs || 0, tickets: q.tickets || 0 }, ami = l.find(a => a.code === don.a);
  $('offreTitre').textContent = `Offrir ${k[0] === 't' ? `la tenue ${q.nom}` : k[0] === 'p' ? `le ${q.nom}` : k[0] === 'x' ? `la ${q.nom}` : q.nom}`; const possible = amisPossibles();
  $('offreTexte').textContent = !possible ? 'Les amis marchent sur le site du jeu, pas sur cette page de test. Ici, tu peux t’en envoyer un pour voir.' : !l.length ? 'Tu n’as pas encore d’ami ici. Ajoute-en un avec son code.' : k[0] === 't' ? `Pour qui ? Il faut que ton ami ait ${PERSOS[i / HAB | 0].nom}.` : 'Pour qui ?';
  $('offreTours').hidden = k[0] !== 'r'; if (k[0] === 'r') $('offreTours').replaceChildren(...TOURS.map(n => { const b = touche(`${n}`, () => { don.k = 'r' + n; don.sur = ''; montrerOffre(); }, enM(ROUE.prix * n, 'tickets')); b.setAttribute('aria-pressed', n === i); b.setAttribute('aria-label', `${n} tours, ${enM(ROUE.prix * n, 'tickets')}`); return b; }));
  $('offreListe').replaceChildren(...l.map(a => { const r = document.createElement('button'), n = document.createElement('span'), b = document.createElement('b'), s = document.createElement('small'); r.type = 'button'; r.className = 'ami la'; r.setAttribute('aria-pressed', a.code === don.a); b.textContent = a.nom; s.textContent = a.e ? 'En ligne' : 'Pas là : il l’aura quand vous serez tous les deux sur le jeu'; n.append(b, s); r.append(teteAmi(a), n); r.addEventListener('click', () => { don.a = a.code; don.sur = ''; son.jouer('clic', .5); montrerOffre(); }); return r; })); $('offreListe').scrollTop = S;
  const B = []; if (!possible) B.push(touche('Me l’envoyer pour essayer', () => { moi.cadeaux.recus.push({ id: secretCadeau(), de: 'Toi-même', c: k }); garder(); $('offre').close(); if (ecran !== 'accueil') va('accueil'); }, 'Gratuit, page de test seulement')); else if (!l.length) B.push(touche('Voir mes amis', () => { $('offre').close(); $('versAmis').click(); }));
  else for (const [m, [, c]] of Object.entries(MONNAIES)) { const p = pr[m]; if (!p) continue; const manque = p - bourse(m), b = touche(!ami ? enM(p, m) : manque > 0 ? `Il te manque ${enM(manque, m)}` : don.sur === m ? `Confirmer : ${enM(p, m)}` : `Offrir pour ${enM(p, m)}`, () => { if (don.sur !== m) { don.sur = m; return montrerOffre(); } envoyerCadeau(ami, k, m, p); }, !ami ? 'Choisis d’abord un ami' : don.sur === m ? `À ${ami.nom}` : ''); b.classList.add(c); b.disabled = !ami || manque > 0; B.push(b); }
  $('offreBoutons').replaceChildren(...B);
}
const secretCadeau = () => [...crypto.getRandomValues(new Uint8Array(8))].map(b => b.toString(16).padStart(2, '0')).join('');
function envoyerCadeau(a, k, m, p) {
  if (nouveauJour() && 'pst'.includes(k[0])) return $('offre').close(); // Minuit vient de passer : les prix du jour ont changé.
  if (bourse(m) < p || !moi.amis.l.some(q => q.code === a.code)) return; const E = moi.cadeaux.envois; if (E.length >= 50) { $('offreTexte').textContent = 'Trop de cadeaux attendent déjà. Laisse-les partir d’abord.'; return; }
  bouger1(m, -p); E.push({ id: secretCadeau(), a: a.code, nom: a.nom, c: k, p, m, parti: 0 }); garder(); montrerPieces(); montrerRoue(); $('offre').close(); son.jouer('attrape', .8); toast(a, amis.enLigne(a.code) ? `Cadeau envoyé à ${a.nom} !` : `C’est emballé ! ${a.nom} l’aura quand vous serez tous les deux sur le jeu.`); livrer(a.code); montrerAmis();
}
function livrer(code) { let n = 0; for (const q of moi.cadeaux.envois) if (q.a === code && amis.donner(code, q.id, q.c)) { q.parti = 1; n++; } if (n) garder(); }
setInterval(() => { for (const c of new Set(moi.cadeaux.envois.map(q => q.a))) livrer(c); if ($('offre').open && !don.sur) montrerOffre(); }, 9000);
// L'argent revient à celui qui offre.
function reprendre(q) { moi.cadeaux.envois = moi.cadeaux.envois.filter(x => x !== q); bouger1(q.m, q.p); garder(); montrerPieces(); montrerRoue(); }
// Chez celui qui reçoit. Réponse : 'ok', 'deja' (il l'a), 'sans' (tenue d'un skin qu'il n'a pas), 'non'.
function recevoirCadeau(a, m) {
  const C = moi.cadeaux, v = C.vus.find(q => q.id === m.id); if (v) return v.r; const q = cadeauBon(m.c) && infosDon(m.c), r = !q || C.recus.length >= 50 ? 'non' : q.manque ? 'sans' : q.aToi || (!'xr'.includes(m.c[0]) && C.recus.some(x => x.c === m.c)) ? 'deja' : 'ok';
  if (r === 'ok') C.recus.push({ id: m.id, de: a.nom, c: m.c }); C.vus = [...C.vus, { id: m.id, r }].slice(-400); garder(); return r;
}
function cadeauArrive(a, m) {
  const q = moi.cadeaux.envois.find(x => x.id === m.id && x.a === a.code); if (!q) return; const nom = infosDon(q.c).nom; if (m.r === 'ok') { moi.cadeaux.envois = moi.cadeaux.envois.filter(x => x !== q); garder(); toast(a, `${a.nom} a reçu ton cadeau : ${nom} !`); } else { reprendre(q); toast(a, `${m.r === 'deja' ? `${a.nom} a déjà ${nom}` : m.r === 'sans' ? `${a.nom} n’a pas ${PERSOS[+q.c.slice(1) / HAB | 0].nom}` : 'Le cadeau n’est pas passé'}. Tu récupères ${q.p > 1 ? 'tes' : 'ton'} ${q.p > 1 ? enM(q.p, q.m) : MONNAIES[q.m][0]}.`); } montrerAmis();
}
// Le paquet s'ouvre dans le menu. Le cadeau est donné et enregistré dès qu'on le touche : fermer le jeu au milieu ne fait rien perdre.
let paquet = false;
function ouvrirPaquet() {
  const q = moi.cadeaux.recus[0]; if (!q || paquet) return; paquet = true; const d = $('paquet'), c = d.firstElementChild, x = c.getContext('2d'); let k = toileEntiere(c), t0 = performance.now() / 1000, tu = 0, pose = false, fini = false; const ajuste = () => { k = toileEntiere(c); }; addEventListener('resize', ajuste); pleinEcran = true; d.showModal(); son.jouer('fumee', .5); if ('PG'.includes(q.c[0])) styleCase.image(q.c);
  const toucher = () => { if (tu || performance.now() / 1000 - t0 < .7) return; tu = performance.now() / 1000; const g = q.c[0], n = +q.c.slice(1), retirer = () => { moi.cadeaux.recus = moi.cadeaux.recus.filter(z => z !== q); }; let l = null; if (g !== 'x') retirer();
    if (g === 'r') moi.tickets.n += ROUE.prix * n; else if (g === 'p') { const mettre = (L, v) => { if (!moi[L].includes(v)) moi[L] = [...moi[L], v].sort((a, b) => a - b); }; for (const z of packDe(n).dans) if (z[0] === 'T') PERSOS.forEach((_, p) => mettre('habits', p * HAB + +z.slice(1))); else mettre(LISTES[z[0]], +z.slice(1)); } else if (g !== 'x') l = donnerCode([q.c]); garder(); montrerPieces(); montrerPerso(); montrerMesSkins(); son.jouer('roulement', .5); setTimeout(() => son.jouer('paf', .8), 450);
    setTimeout(() => { fini = true; paquet = pleinEcran = false; removeEventListener('resize', ajuste); d.close(); if (g === 'x') { retirer(); return ouvrirPack(n); } if (g === 'r') { ouvrirRoue(); $('roueTexte').textContent = `${n > 1 ? `${n} tours offerts` : 'Un tour offert'} par ${q.de}. À toi de jouer !`; return; } if (g === 'p') return reveler(itemsDon(q.c), `De la part de ${q.de}`);
      const double = /en double|^100 pièces$/.test(l[0][0]); if (double) fete(l); else reveler([q.c], `De la part de ${q.de}`); }, calmeVoulu() ? 300 : OUVRE * 1000); };
  c.onclick = toucher; d.oncancel = e => { e.preventDefault(); toucher(); };
  (function pas() { if (fini) return; const n = performance.now() / 1000; if (!pose && n - t0 > .48) { pose = true; son.jouer('impact', .6); } dessinerCadeau(x, c.width, c.height, n - t0, tu ? n - tu : -1, q.de, moi.cadeaux.recus.length); requestAnimationFrame(pas); })();
}
// On attend que le menu soit calme : le feu, les défis et les cadeaux du jour passent avant.
let menuCalme = 0; setInterval(() => { menuCalme = ecran === 'accueil' && premierePasse && !pleinEcran && !document.hidden && !document.querySelector('dialog[open]') ? menuCalme + 1 : 0; if (menuCalme > 2 && moi.cadeaux.recus.length) { menuCalme = 0; ouvrirPaquet(); } }, 450);
$('offreCroix').addEventListener('click', () => $('offre').close()); $('offre').addEventListener('click', e => { if (e.target === $('offre')) $('offre').close(); });
// --- Les codes cadeaux : js/codes.js. Un code sert une fois par joueur.
// Le code est peut-être plus récent que le jeu ouvert : on relit la liste en ligne avant de dire non.
const codeFrais = async mot => { const m = await import(`./codes.js?v=${Date.now()}`); return m.chercherCode(mot); };
const passOffert = l => l.find(c => VERSIONS[c]);
function donnerCode(l) { // Un cadeau par lettre, comme sur la roue. En plus : L tickets, e emote, et « normal » ou « premium » pour le Pass.
  return l.filter(c => !VERSIONS[c]).map(c => { const i = +c.slice(1); if (c[0] === 'L') { moi.tickets.n += i; return [enTickets(i), 'Pour les roues.', () => figureSvg('ticket', i), c]; } if (c[0] === 'e') { const deja = moi.danses.includes(i); if (deja) moi.pieces += 100; else moi.danses = [...moi.danses, i].sort((a, b) => a - b); return [deja ? '100 pièces' : `Emote ${EMOTES[i].nom} !`, deja ? `Tu avais déjà ${EMOTES[i].nom}.` : 'Elle est dans ton casier.', () => deja ? figureSvg('piece', 100) : figureImage(photoEmote(i, 0, 0)), c]; } const [t, d] = recevoir(c); return [t, d, () => c[0] === 'P' ? figureSvg('piece', i) : c[0] === 'G' ? figureSvg('gong', i) : figureImage(imageDe(c)), c]; });
}
$('codeForme').addEventListener('submit', async e => {
  e.preventDefault(); const dire = (t, bon) => { const a = $('codeAvis'); a.textContent = t; a.className = bon ? 'bon' : ''; son.jouer(bon ? 'attrape' : 'rate', .7); }, mot = propreCode($('codeMot').value), b = $('codeValider'); if (!mot) return dire('Écris d’abord un code.'); b.disabled = true; let q; try { q = await chercherCode(mot) || await codeFrais(mot); } catch { q = null; } b.disabled = false;
  if (!q) return dire(`« ${mot} » : ce code n’existe pas. Vérifie chaque lettre.`); if (moi.codes.includes(q.h)) return dire('Tu as déjà utilisé ce code.'); if (q.etat === 'fini') return dire('Trop tard, ce code n’est plus disponible.'); if (q.etat === 'tot') return dire('Ce code n’est pas encore disponible.');
  if (q.boite) { moi.codes.push(q.h); q.l.forEach((c, i) => moi.cadeaux.recus.push({ id: q.h.slice(0, 20) + i, de: '12 heures pile', c })); garder(); $('codeMot').value = ''; dire('Bravo ! Un cadeau arrive…', true); return; }
  const v = passOffert(q.l); if (v && dejaPris(v)) return dire('Tu as déjà le Pass.');
  moi.codes.push(q.h); const avant = moi.passe.or, l = donnerCode(q.l), noms = [...(v ? [`le Pass ${v}`] : []), ...l.map(x => x[0].replace(/ !$/, ''))]; let suite = () => l.length && fete(l);
  if (v) { moi.gongs += coutPass(v); acheterPass(v); const p = cadeaux, neufs = VERSIONS[v].direct.filter(t => !VERSIONS[avant]?.direct.includes(t)); suite = () => fetePass(v, [portrait(SKIN_ACHAT, false, 0, 2), ...neufs.map(t => portrait(moi.perso, false, t, 2))]).then(() => fete([...p, ...l])); }
  garder(); montrerPieces(); montrerRoue(); montrerPerso(); montrerMesSkins(); montrerPasse(); $('codeMot').value = ''; dire(`Tu as obtenu : ${noms.join(', ')} !`, true); const s = l.filter(x => x[3][0] === 's' && !x[0].includes('en double')).map(x => x[3]); if (s.length && !v) reveler(s, '', () => l.length > s.length && fete(l)); else suite();
});
$('confirmer').addEventListener('click', () => acheter('pieces')); $('confirmerG').addEventListener('click', () => acheter('gongs'));
montrerModes(); montrerEclats(); ticketDuJour(); montrerPieces(); montrerDefis(); montrerRoue(); montrerJours();
// Une partie finie rapporte des pièces, à condition d'avoir vraiment joué.
function payer() {
  const essaie = essaiEnCours(), ok = !essaie && finies >= MANCHES_MINI, p = $('finPieces'); if (ok) { finies = 0; moi.stats.parties++; joursAJour().p++; compterDefi('parties'); if (vue.podium[0]?.id === monId) compterDefi('premier'); if (vue.podium.slice(0, 3).some(j => j.id === monId)) compterDefi('podium'); gagnerXP(XP.partie); moi.pieces += Math.round(GAIN * bonusPass()); garder(); montrerPieces(); }
  $('finXP').textContent = xpPartie ? `+${xpPartie} XP pour le Pass des Nuits${xpPartie >= xpMax() ? ', le maximum par partie' : ''}` : ''; xpPartie = xpBrut = 0; p.classList.toggle('rien', !ok); p.classList.remove('la'); void p.offsetWidth; p.classList.add('la'); p.children[1].textContent = ok ? `+${Math.round(GAIN * bonusPass())} pièces` : 'Pas de pièces'; p.children[2].textContent = essaie ? vue.mode === 'fun' ? 'Le mode Fun ne rapporte rien, c’est juste pour rire.' : 'Le mode Test ne rapporte rien.' : ok ? `Tu en as ${moi.pieces}.` : `Joue au moins ${MANCHES_MINI} manches pour en gagner.`;
}
// Après chaque manche : qui a gagné, et les gagnants sur l'estrade.
function montrerVictoire(je) {
  if (!je && !surScene) return; surScene = !!je; $('jeu').dataset.scene = surScene ? 'oui' : ''; $('victoire').hidden = !surScene; $('emotes').hidden = true; if (!surScene) { son.couper(); return; } for (const e of EMOTES) if (e.libre || surClaude()) son.charger(e.son);
  const chasseur = vue.gagnant >= 0 && !vue.treize, g = gagnants(), bout = !!monde?.zone.bout, tenu = g.filter(j => (bout ? j.sauve : j.vivant) && j.eq !== vue.eqChasse), dev = vue.joueurs.find(j => j.id === vue.devant && j.id), noms = l => l.map(j => j.id === monId ? 'toi' : j.nom).join(', ').replace(/, ([^,]*)$/, ' et $1'), moiG = g.some(j => j.id === monId);
  $('victoire').className = chasseur ? 'rouge' : ''; $('viGenre').textContent = moiG ? 'Gagné !' : !je.id ? '' : je.eq === vue.eqChasse ? 'Perdu, il en restait' : bout ? 'Perdu, tu es resté dehors' : 'Perdu, on t’a trouvé'; $('viTitre').textContent = bout ? (chasseur ? 'L’horloge est bien gardée' : 'Rentrés à temps') : chasseur ? 'Le chasseur gagne' : tenu.length > 1 ? 'Jamais trouvés' : 'Jamais trouvé'; $('viTexte').textContent = bout && chasseur ? `Personne n’est passé. Bravo à ${noms(g)}` : chasseur ? `Tout le monde est trouvé par ${noms(g)}` : `Bravo à ${noms(tenu)}`; if (dev && g.length > 1) $('viTexte').textContent += `. Tirage au sort : ${dev.id === monId ? 'c’est toi qui danses' : `c’est ${dev.nom} qui danse`}`; { const seul = moiG && g.length === 1; $('emotes').hidden = !moi.danses.length || !(seul || dev?.id === monId); $('emotes').dataset.choix = seul ? '' : 'un'; $('emoteMot').textContent = seul ? 'Tu as gagné tout seul : danse autant que tu veux' : 'C’est toi ! Choisis ton emote'; } if (vue.treize) { const f = vue.gagnant < 0; $('viTitre').textContent = f ? 'Le chasseur s’échappe' : 'Le chasseur est tombé'; $('viTexte').textContent = f ? `Treize coups, et ${je.id && je.eq !== vue.eqChasse ? 'personne ne t’a eu' : 'il court encore'}` : 'Les cachés ont pris leur revanche'; if (!moiG) $('viGenre').textContent = 'Perdu au treizième coup'; } son.jouer(moiG ? 'attrape' : 'fin', .8);
  { const j = vue.joueurs.find(q => q.id === vue.devant) || g[0], d = j && dit(j, 'gagne', vue.manche + vue.graine); if (d) parler(j.id, d, 3.4, .7, () => [L * .6, Ht * .62]); }
}
const gagnants = () => vue.joueurs.filter(j => (vue.gagnant >= 0 ? j.eq === vue.eqChasse && j.vivant : j.eq !== vue.eqChasse && (monde?.zone.bout ? j.sauve : j.vivant)));
// Nombre de robots et difficulté : le même réglage partout (Jouer, Test, salon), gardé d'une fois sur l'autre.
const choixNiveau = [...document.querySelectorAll('.niveaux')];
for (const d of choixNiveau) NIVEAUX.forEach((v, i) => { const b = document.createElement('button'); b.className = 'petit'; b.textContent = v.nom; b.addEventListener('click', () => { moi.dif = i; robots.forEach(r => { r.n = v; }); garder(); montrerRobots(); }); d.append(b); });
function montrerRobots() { for (const d of choixNiveau) [...d.children].forEach((b, i) => b.setAttribute('aria-pressed', i === moi.dif)); $('texteNiveau').textContent = NIVEAUX[moi.dif].texte; }
montrerRobots(); $('partir1').addEventListener('click', () => { enTest = false; reglerMap(-1); solo(); });
for (const [id, k] of [['essaiRole', 'role']]) { const l = [...$(id).children], voir = () => l.forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === essai[k])); l.forEach(b => b.addEventListener('click', () => { essai[k] = +b.dataset.v; voir(); })); voir(); }
$('essaiSurprise').append(...Object.entries(SURPRISES).map(([k, v]) => new Option(v, k)));
$('listeMaps').append(...ZONES.map((z, i) => { const b = document.createElement('button'), g = document.createElement('small'); b.className = 'petit'; g.textContent = z.genre; b.hidden = !!z.secrete; b.append(z.nom, g); b.addEventListener('click', () => montrerMap(i)); return b; }));
function montrerMap(i) { if (i !== mapVue) demo = null; mapVue = i; const z = ZONES[i]; $('mapVue').textContent = z.nom; $('mapRegle').textContent = `${z.genre}. ${z.consigne}`; [...$('listeMaps').children].forEach((b, k) => b.setAttribute('aria-pressed', k === i)); $('ongletTest').scrollTop = 0; }
// Page de test seulement : les maps secrètes, minuit et le treizième coup sans attendre.
for (const [id, f] of [['essaiMinuit', P => { P.heure = () => true; P.presse = TROU + 7; }], ['essaiTreize', P => { P.forceTreize = true; P.presse = 9; }]]) $(id).addEventListener('click', () => { if (!surClaude()) return; enTest = true; reglerMap(mapVue); solo(1); f(partie); });
// Le bouton « Trou noir » à côté de Jouer : seulement sur la page de test privée d'Iwan, jamais sur le site public. On y est en quelques secondes.
$('trouNoir').addEventListener('click', () => { if (!surClaude()) return; coucher(); enTest = true; reglerMap(-1); solo(1); Object.assign(partie, { heure: () => true, presse: TROU + 5, attend: 1, reste: 2 }); });
const montrerTrou = () => { $('trouNoir').hidden = !surClaude(); }; montrerTrou(); for (const n of [0, 600, 1500, 4000]) setTimeout(montrerTrou, n);
function montrerSecrets() { const oui = surClaude(); $('essaisSecrets').hidden = !oui; ZONES.forEach((z, i) => { if (z.secrete) $('listeMaps').children[i].hidden = !oui; }); }
montrerMap(0); $('lancerMap').addEventListener('click', () => { enTest = true; reglerMap(mapVue); solo(essai.role, $('essaiSurprise').value); });
$('stop').addEventListener('click', () => { cmd.s = cmd.s ? 0 : 1; envoi = 0; va('jeu'); });
$('partir').addEventListener('click', () => accueil()); $('finMenu').addEventListener('click', () => accueil()); $('abandon').addEventListener('click', () => accueil());
$('pause').addEventListener('click', () => { const seul = vue && vue.votes[1] <= 1; $('stop').textContent = cmd.s ? 'Finalement, on continue' : seul ? 'Arrêter et voir le classement' : 'Voter pour arrêter'; $('essai').hidden = mode !== 'solo' || !enTest; if (mode === 'solo') { $('autreRole').textContent = partie.joueurs.find(j => j.id === monId).eq === 0 ? 'Rejouer en caché' : 'Rejouer en chasseur'; } va('menuPause'); }); $('reprendre').addEventListener('click', () => va('jeu'));
$('revanche').addEventListener('click', () => { if (!partie) return; completer(); partie.nouveauMatch(); });

let cleGens = '';
function salonAJour() {
  const g = mode === 'hote' ? partie.joueurs : vue?.joueurs || [], cle = g.map(j => j.id + j.nom + j.perso + '/' + j.sur).join() + mode + (vue?.mode || '') + (vue?.funs || '');
  if (cle === cleGens) return; cleGens = cle; $('leCode').textContent = codeActuel;
  $('gens').replaceChildren(...g.map(j => { const l = document.createElement('li'), s = document.createElement('span'); s.textContent = PERSOS[j.perso].nom; l.append(j.nom + (j.id === monId ? ' (toi)' : ''), s); if (surnomDe(j.sur)) { const u = document.createElement('small'); u.textContent = surnomDe(j.sur); u.style.color = couleurSurnom(j.sur); s.before(u); } return l; }));
  const h = mode === 'hote', mo = h ? moi : vue || moi; $('salonMode').textContent = `Mode : ${nomMode(mo.mode, mo.funs)}`; $('salonMode').disabled = !h; if (h) { partie.mode = moi.mode; partie.funs = moi.mode === 'fun' ? moi.funs : []; } $('lancer').hidden = $('reglesHote').hidden = !h; $('lienEnvoyer').hidden = !direct();
  $('consigne').textContent = h ? (g.length < 2 ? 'Donne ce code à tes amis. Ils ouvrent la même page et touchent « Rejoindre ».' : `${g.length} joueurs. ${g.length < MAX_JOUEURS ? `${MAX_JOUEURS - g.length} robot${MAX_JOUEURS - g.length > 1 ? 's' : ''} pour compléter.` : 'C’est complet !'} Lance la partie quand tout le monde est là.`) : "En attente. C'est le créateur de la partie qui lance.";
}

// L'hôte : fait entrer et sortir les joueurs, puis publie la photo.
function tenirHote(t) {
  const la = lien.autres();
  for (const a of la) { const e = a.etat; if (typeof e.n !== 'string') continue; absents.delete(a.id); let j = partie.joueurs.find(q => q.id === a.id); if (!j && ['attente', 'fin', 'match'].includes(partie.phase) && (partie.joueurs.length < MAX_JOUEURS || libererPlace())) j = partie.ajouter(a.id, e.n.slice(0, 10) || 'Ami', e.c, false, e.k, e.b, e.v, e.o, e.u); if (j) j.emo = e.o & 31; if (j && partie.phase === 'attente') { j.nom = partie.nomLibre(e.n.slice(0, 10) || 'Ami', j.id); j.perso = Math.max(0, Math.min(PERSOS.length - 1, e.c | 0)); j.tenue = Math.max(0, Math.min(TENUES.length - 1, e.k | 0)); j.ban = e.b & 127; j.cin = e.v & 63; j.sur = e.u & 255; } if (Array.isArray(e.i)) entrees.set(a.id, { mx: e.i[0], my: e.i[1], f: e.i[2], p: e.i[3], a: e.i[4], g: e.i[5], s: e.i[6], h: e.i[7], e: e.i[8], c: e.i[9], r: e.i[10] }); }
  // Une coupure de quelques secondes ne fait pas perdre sa place.
  for (const j of [...partie.joueurs]) if (!j.bot && j.id !== monId && !la.some(a => a.id === j.id)) { if (!absents.has(j.id)) absents.set(j.id, t); if (t - absents.get(j.id) < 5000) continue; partie.retirer(j.id); entrees.delete(j.id); if (lancee) annoncer(j.nom + ' est parti'); }
  if (lancee && partie.phase === 'fin' && partie.reste < 2 && partie.joueurs.length < MAX_JOUEURS) completer();
  if (lancee && partie.phase === 'attente') { lancee = false; va('salon'); son.musique('menu'); cleGens = ''; }
  if (t > envoi) { envoi = t + 50; lien.publier({ s: partie.photo() }); }
}
let attente = 0, cleEnvoi = '', photoAvant = null;
function tenirInvite(t) {
  const h = lien.autres().find(a => a.etat.h === 1);
  if (h?.etat.s && h.etat.s !== photoAvant) { photoAvant = h.etat.s; const v = lire(h.etat.s); if (v) { vue = v; recu = t; } }
  if (t - recu > 2500 && t > attente) { attente = t + 2600; if (ecran === 'jeu') annoncer('Partie en pause…'); }
  if (t - recu > 45000) return accueil('Le créateur de la partie ne répond plus.');
  const cle = [cmd.mx.toFixed(2), cmd.my.toFixed(2), cmd.f, cmd.p, (cmd.a ?? 9).toFixed(2), cmd.g, cmd.s, cmd.h, cmd.e, cmd.c, cmd.r].join();
  if (cle !== cleEnvoi && t > envoi) { envoi = t + 45; cleEnvoi = cle; lien.publier({ i: [+cmd.mx.toFixed(2), +cmd.my.toFixed(2), cmd.f, cmd.p, cmd.a === null ? null : +cmd.a.toFixed(2), cmd.g, cmd.s, cmd.h, cmd.e, cmd.c, cmd.r || 0] }); }
  if (!vue) return;
  if (vue.phase === 'attente') { if (ecran === 'jeu' || ecran === 'fin' || ecran === 'menuPause') { va('salon'); cleGens = ''; son.musique('menu'); } }
}

// --- Affichage ----------------------------------------------------------
// Sur un grand écran (iPad), 1,5 suffit : presque deux fois moins de points à calculer, et on ne voit pas la différence en bougeant.
let L = 0, Ht = 0, dpr = 1, dprMax = innerWidth * innerHeight > 6e5 ? 1.5 : 2, lent = 0;
function taille() { L = innerWidth; Ht = innerHeight; dpr = Math.min(dprMax, devicePixelRatio || 1); toile.width = Math.round(L * dpr); toile.height = Math.round(Ht * dpr); taille3D(L, Ht, dpr); } taille();
// Certains téléphones donnent la bonne mesure un peu après avoir tourné, ou après avoir rangé le clavier : on mesure encore.
const remesurer = () => { scrollTo(0, 0); if (innerWidth !== L || innerHeight !== Ht) taille(); }, tourne = () => { taille(); for (const n of [120, 400, 900]) setTimeout(remesurer, n); }; addEventListener('resize', tourne); addEventListener('orientationchange', tourne); globalThis.visualViewport?.addEventListener('resize', tourne); document.addEventListener('focusout', () => setTimeout(remesurer, 250));
// Le jeu se joue couché. Là où le téléphone le permet, on passe en plein écran et on bloque le sens. Ailleurs (iPhone, iPad), un écran demande de tourner.
const debout = matchMedia('(orientation:portrait)'), coucher = async () => { if (dansAppli() || !matchMedia('(pointer:coarse)').matches || !screen.orientation?.lock) return; try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation.lock('landscape'); } catch { } };
for (const id of ['jouer', 'partir1', 'lancer', 'rejoindre']) $(id).addEventListener('click', coucher); debout.addEventListener('change', () => { if (debout.matches) lacher(); });
function annoncer(m) { const a = $('annonce'); a.textContent = m; a.classList.remove('la'); void a.offsetWidth; a.classList.add('la'); }
const regle = k => vue.regle === k || vue.surprise === k || (k === 'glace' && vue.funs.includes('glisse')) || (k === 'nains' && vue.funs.includes('mini'));
const parId = id => vue.joueurs.find(j => j.id === id);

// Au cinéma muet, chaque bruit devient un mot.
const BRUITS = { coup: 'VLAN !', rate: 'CRAC !', pouf: 'POUF !', trouve: 'OH !', sonnerie: 'DRIIING !', clac: 'CLAC !', attrape: 'HA HA !', pas: 'tap tap' };
function evenements(je) {
  for (const e of vue.ev) {
    if (!Array.isArray(e) || !(e[0] > dernierEv)) continue; dernierEv = e[0];
    const [, type, x, y, a, b] = e, o = je && vis.get(je.id) || cible, d = Math.hypot(x - o.x, y - o.y), loin = Math.max(0, 1 - d / 620), pan = ((y - o.y) * Math.cos(vise.a) - (x - o.x) * Math.sin(vise.a)) / 320, moiMeme = je && a === je.id;
    const eff = (n, duree, val) => effets.push({ type: n, x, y, a: val, age: 0, duree });
    if (vue.regle === 'muet' && BRUITS[type] && d < 760 && (type !== 'pas' || (!moiMeme && Math.random() < .4))) eff('mot', 1.1, BRUITS[type]);
    if (type === 'pas') { son.jouer('pas', loin * (moiMeme ? .35 : .9), pan); const j = parId(a); if (!moiMeme && d < 400 && !(je && vue.phase === 'cache' && je.eq === vue.eqChasse) && !(j && je && j.eq === je.eq)) eff('pas', .7); }
    else if (type === 'pouf') { son.jouer('pouf', loin, pan); if (je && dansLaVue(monde, je, je.eq === vue.eqChasse, x, y) || !je?.vivant) eff('pouf', .5); }
    else if (type === 'coup') { son.jouer('coup', loin, pan); if (d < 420) eff('coup', .22, Number(b) || 0); }
    else if (type === 'rate') { son.jouer('rate', loin, pan); eff('mot', 1, moiMeme ? 'Raté !' : 'Oups'); if (monde) for (const m of monde.objets) if (!m.haut && Math.hypot(m.x - x, m.y - y) < 50) m.secoue = 1; }
    else if (type === 'attrape' && vue.arret) { if (moiMeme) compter('prises'); }
    else if (type === 'smiley') montrerSmiley(a, b | 0);
    else if (type === 'treize') { if (je?.vivant && je.eq === vue.eqChasse) compter('tenues'); }
    else if (type === 'minuit') { finies++; if (je) { compter('manches'); if (je.vivant && je.eq !== vue.eqChasse) compter('tenues'); } }
    else if (type === 'aiguille') { son.jouer('aiguille', moiMeme ? 1 : loin * .4, pan); if (moiMeme) { eff('mot', 1.2, 'Ding !'); annoncer('L’aiguille t’a dénoncé !'); } }
    else if (type === 'comete') son.jouer('comete', Math.max(.15, loin), pan);
    else if (type === 'impact') { son.jouer('impact', Math.max(.1, loin), pan); eff('seisme', .6); if (d < 260) choc = Math.max(choc, .5 * loin); }
    else if (type === 'attrape') { if (moiMeme) compter('prises'); if (moiMeme || (je && b === je.id)) vibrer('HEAVY'); son.jouer('attrape'); eff('attrape', 1.1); const q = parId(b); effets.at(-1).q = q ? q.perso : -1; effets.at(-1).te = q ? q.tenue : 0; choc = .35; annoncer(je && b === je.id ? 'Attrapé !' : je && a === je.id ? 'Tu l’as eu !' : (q ? q.nom : '') + ' est attrapé'); }
    else if (type === 'pouvoir') { if (je && b === je.id) { compterDefi('pouvoirs'); maManche().pouvoirs++; } son.jouer(String(a), Math.max(loin, b === je?.id ? 1 : 0), pan); if (a === 'sonar' || a === 'froid' || a === 'seisme') eff(a, .8); if (a === 'seisme') choc = .8; if (a === 'seisme' && monde) for (const m of monde.objets) if (!m.haut && Math.hypot(m.x - x, m.y - y) < 430) m.secoue = 1; }
    else if (type === 'corde') { eff('corde', .45, Number(a) || 0); effets.at(-1).b = Number(b) || 0; }
    else if (type === 'trouve') { if (moiMeme) { compterDefi('gadgets'); maManche().gadgets++; son.jouer('trouve'); const g = GADGETS[b]; if (g) annoncer(`${g[0]} : ${g[1]} !`); } else son.jouer('trouve', loin * .4, pan); }
    else if (type === 'clac' || type === 'zip') { son.jouer(type, moiMeme ? 1 : loin, pan); if (moiMeme || d < 420) eff('mot', 1, type === 'clac' ? 'Clac !' : 'Zioup !'); }
    else if (type === 'reve') setTimeout(() => { if (vue?.phase === 'chasse') annoncer('Le rêve change ! ' + (REVES[a] || '')); }, 2300);
    else if (type === 'frisson') { son.jouer('frisson', loin, pan); for (const m of monde?.objets || []) if (!m.haut && Math.hypot(m.x - x, m.y - y) < 4) m.secoue = .7; }
    else if (type === 'cles') son.jouer('cles', loin * loin, pan);
    else if (type === 'gardien') { son.jouer('gardien', Math.max(.12, loin), pan); if (d < 420) eff('mot', 1.2, 'Il a vu quelqu’un'); }
    else if (type === 'bouh') { if (moiMeme) sursaut(); else { son.jouer('bouh', loin * .7, pan); if (je) annoncer((parId(a)?.nom || 'Quelqu’un') + ' s’est fait avoir'); } }
    else if (type === 'portail') { son.jouer('portail', moiMeme ? .8 : loin, pan); if (d < 420) eff('pouf', .5); if (moiMeme) choc = Math.max(choc, .25); }
    else if (type === 'courant') { son.jouer('vent', .7); if (je?.vivant && vue.phase === 'chasse') annoncer(monde.zone.regle === 'courant' ? 'Le courant tourne' : 'Le vent tourne'); }
    else if (type === 'plop') { son.jouer('plop', loin, pan); eff('mot', 1, 'Plop !'); }
    else if (type === 'troc') { if (moiMeme || (je && b === je.id)) annoncer(moiMeme ? `Tu prends la place de ${parId(b)?.nom || 'quelqu’un'} !` : `${parId(a)?.nom || 'Quelqu’un'} prend ta place !`); }
    else if (type === 'aveugle') { if (moiMeme) { const f = $('blanc'); f.classList.remove('la'); void f.offsetWidth; f.classList.add('la'); } else eff('mot', 1, 'Ébloui !'); }
    else if (type === 'eclat') { if (moiMeme) trouverEclat(); }
    else if (type === 'sauve') { son.jouer('arrive', moiMeme ? 1 : .6); eff('pouf', .5); if (moiMeme) { compter('tenues'); annoncer('Tu es à l’abri !'); } else annoncer((parId(a)?.nom || 'Quelqu’un') + ' est dans l’horloge !'); }
    else if (type === 'ouste') { son.jouer('paf', moiMeme ? 1 : loin, pan); eff('mot', 1, 'OUSTE !'); if (moiMeme) choc = .6; }
    else if (type === 'conta') { son.jouer('deguise', .8); annoncer(moiMeme ? 'Tu es contaminé : attrape-les !' : (parId(a)?.nom || 'Quelqu’un') + ' chasse aussi !'); }
    else if (type === 'guet') { son.jouer('trahi'); choc = Math.max(choc, .4); if (je?.vivant) annoncer(je.eq === vue.eqChasse ? 'Ils sont là !' : 'Il t’a montré. Change de place !'); }
    else if (type === 'hante') { const pris = !b; if (moiMeme && b) compterDefi('meubles'); son.jouer(pris ? 'emporte' : 'depose', moiMeme ? .8 : loin * .8, pan); if (moiMeme || d < 420) eff('pouf', .5); }
    else if (type === 'pasici') { if (moiMeme) { son.jouer('vide'); eff('mot', .9, je?.tient >= 0 ? 'Pas ici' : 'Rien à prendre'); } }
    else if (type === 'satellite') { son.jouer('satellite'); if (je?.vivant) annoncer('Satellite : tout le monde est repéré'); }
    else if (type === 'main' && monde) { const i = a | 0, o = i >= 0 ? monde.objets[i] : null; rang = { o, k: 0, x0: x, y0: y, x1: (b % W + .5) * T, y1: (Math.floor(b / W) + .5) * T }; son.jouer('main', loin, pan); }
    else if (type === 'paf') { son.jouer('paf', loin, pan); choc = Math.max(choc, d < 200 ? .4 : 0); eff('mot', 1, 'Paf !'); }
    else if (type === 'vide') { if (moiMeme) { son.jouer('vide'); eff('mot', .9, 'Personne devant'); } }
    else if (type === 'grince') son.jouer('grince', loin * loin, pan);
    else if (type === 'toc') { son.jouer('toc', loin, pan); eff('mot', 1, 'Toc !'); }
    else if (type === 'sonnerie') { son.jouer('sonnerie', Math.max(.25, loin), pan); eff('pas', .8); }
    else if (type === 'couloir') { if (moiMeme) { eff('mot', 1, 'CLAC CLAC'); son.jouer('pas', 1); if (performance.now() > criT) { criT = performance.now() + 9000; annoncer('Le chasseur t’entend courir !'); } } else if (je && je.eq === vue.eqChasse) { son.jouer('echo', .5, pan); eff('echo', 1.6); } }
    else if (type === 'echo') { if (je && a === je.eq) { son.jouer('echo', .8, pan); eff('echo', 2.6); } }
    else if (type === 'ouverture') { son.jouer('ouverture'); if (monde.zone.regle === 'reve') setTimeout(() => annoncer(REVES[vue?.regle] || ''), 1900); if (je) annoncer(je.eq === vue.eqChasse ? 'Trouve-les !' : 'Le chasseur ouvre les yeux'); }
    else if (type === 'partez') { son.jouer('ouverture', .7); if (je && je.eq !== vue.eqChasse) annoncer('Cours te cacher !'); }
    else if (type === 'debut') { son.jouer('debut'); if (a !== 1) carton(); }
    else if (type === 'cri') { const n = b & 15, q = CRIS[n]; if (moiMeme && je.eq !== vue.eqChasse) { compterDefi('bruits'); maManche().bruits++; if (b >> 4 === POINTS.risque) compterDefi('risques'); } if (q) { if (moiMeme || son.reglages.cris !== false) son.jouer('cri' + n, moiMeme ? .9 : Math.max(.22, 1 - d / 1300), pan); eff('mot', 1.6, q.mot); } }
    else if (type === 'entendu') { son.jouer('entendu', Math.max(.16, loin), pan); if (d < 460) annoncer('Elle a entendu'); }
    else if (type === 'brouille') { if (moiMeme) { annoncer('Pouvoir brouillé !'); son.jouer('brouilleur', .8); } else if (d < 500) eff('mot', 1, 'Bzzzt'); }
    else if (type === 'emote') { if (a === monId) compterDefi('emotes'); if (b >= 0 && b < EMOTES.length) { gestes.set(a, { e: b | 0, t: performance.now() / 1000 }); if (a === monId && vue.phase === 'fin' && $('emotes').dataset.choix) $('emotes').hidden = true; if (a === vue.devant) jouerEmote(b | 0, a === monId ? .85 : .7); } }
    else if (type === 'fin') { finies++; if (je) { const tenu = a < 0 && je.vivant && je.eq !== vue.eqChasse && !monde.zone.bout, d = () => moi.defis; compter('manches'); if (tenu && !vue.treize) { compter('tenues'); } if (je.eq !== vue.eqChasse && !essaiEnCours()) { d().serie = tenu ? d().serie + 1 : 0; auMoins('serie', d().serie); } if (je.gain > 0) compterDefi('points', je.gain); if (a >= 0 && je.eq === a) compterDefi('rafle'); } gestes.clear(); son.jouer(a < 0 ? 'gong' : je && je.eq === a ? 'attrape' : 'fin'); if (a < 0) { choc = .7; if (!monde.zone.bout) annoncer(vue.treize ? (je?.vivant && je.eq !== vue.eqChasse ? 'Tu t’es échappé !' : 'Il s’est échappé') : je?.vivant && je.eq !== vue.eqChasse ? '12 heures pile ! Tu as tenu' : '12 heures pile ! Temps écoulé'); } const g = vue.manche; setTimeout(() => { if (vue?.phase === 'fin' && vue.manche === g) classement(monde.zone.bout ? (a < 0 ? 'L’horloge est partie' : 'Personne n’est rentré') : vue.treize ? (a < 0 ? 'Le chasseur s’est échappé' : 'Le chasseur est tombé') : a < 0 ? (je?.vivant && je.eq !== vue.eqChasse ? 'Tu as tenu jusqu’au bout' : '12 heures pile') : 'Tout le monde est trouvé'); }, 6800); }
    else if (type === 'victoire') son.jouer('victoire');
  }
}

let coeur = 0;
// L'annonce de la zone : son style et sa règle.
function carton() { const i = $('iris'); i.classList.remove('la'); void i.offsetWidth; i.classList.add('la'); const z = monde.zone, c = $('carton'); $('cGenre').textContent = z.genre; $('cNom').textContent = z.nom; $('cRegle').textContent = z.consigne; $('cSurprise').textContent = vue.surprise ? 'Surprise : ' + SURPRISES[vue.surprise] : ''; $('cSurprise').hidden = !vue.surprise; c.classList.remove('la'); void c.offsetWidth; c.classList.add('la'); }
let guetVu = 0;
let rang = null, nBouges = 0, dansTunnel = false, enRecre = false, criT = 0;
function rangement(dt) { if (!rang) return null; rang.k += dt / 1.7; if (rang.k >= 1) { const v = vis.get(monId); if (v) son.jouer('pose', Math.max(0, 1 - Math.hypot(rang.x1 - v.x, rang.y1 - v.y) / 620)); rang.k = .9999; const r = rang; rang = null; return r; } return rang; }
let choc = 0, cleGad = '', plein = 0, cogneT = 0;
// Entre deux manches : le classement bouge, puis une roulette tire la zone suivante.
function classement(titre) {
  $('victoire').hidden = true;
  $('clTitre').textContent = titre; // Les points restent secrets jusqu'à la remise des trophées.
  const fini = vue.suivante < 0 || (vue.total && vue.manche >= vue.total), r = $('clRoue'), bande = r.firstElementChild; $('clSuite').textContent = fini ? 'C’était la dernière manche. Place aux trophées !' : 'Prochaine zone'; r.hidden = !!fini; $('classement').hidden = false;
  if (!fini) { const n = 16, noms = Array.from({ length: n }, () => { const l = ZONES.filter(z => vue.mode === 'horloge' ? z.bout : !z.secrete); return l[Math.floor(Math.random() * l.length)].nom; }); noms.push(ZONES[vue.suivante].nom); bande.replaceChildren(...noms.map(x => { const d = document.createElement('div'); d.textContent = x; return d; })); bande.style.transition = 'none'; bande.style.transform = 'none'; r.classList.remove('gagne'); void bande.offsetWidth; setTimeout(() => { bande.style.transition = 'transform 2.7s cubic-bezier(.12,.72,.16,1)'; bande.style.transform = `translateY(${-n * 48}px)`; for (let i = 0; i < 11; i++) setTimeout(() => son.jouer('roulette', .7), 2300 * (i / 11) ** 2.1); setTimeout(() => { r.classList.add('gagne'); son.jouer('arrive'); }, 2650); }, 1900); }
}
function sursaut() { choc = 1; if (son.reglages.sursauts === false) { annoncer('Attrapé ! Tu te réveilles ailleurs'); son.jouer('toc'); return; } son.jouer('bouh', 1); const b = $('bouh'), bx = b.getContext('2d'); bx.clearRect(0, 0, 288, 324); bx.drawImage(portrait(regle('oreille') ? 'dame' : 'gardien'), 0, 0, 288, 324); b.classList.remove('la'); void b.offsetWidth; b.classList.add('la'); }
function tableau(je, chasse) {
  // Entre deux messages de l'hôte, chaque appareil continue le décompte tout seul.
  const passe = mode === 'invite' ? Math.min(3, (performance.now() - recu) / 1000) : 0, s = Math.max(0, Math.ceil(vue.reste - passe)), role = !je ? 'Spectateur' : je.sauve ? 'À l’abri' : je.vivant && monde.zone.bout ? (chasse ? 'Garde l’horloge' : 'Rentre dans l’horloge') : !je.vivant ? (fantomeOui(je) ? 'Fantôme' : 'Attrapé') : vue.treize ? (chasse ? 'Attrape le chasseur !' : 'Cours !') : chasse ? 'Tu chasses' : 'Cache-toi', pv = je && PERSOS[je.perso][chasse ? 'chasse' : 'proie'][1];
  coupsDeMinuit(passe); const cle = [vue.phase, vue.treize, s, role, pv, vue.votes, vue.manche, vue.apres].join();
  if (cle !== cleHaut) {
    cleHaut = cle; $('role').textContent = role; $('role').className = chasse && je?.vivant ? 'chasse' : ''; $('chrono').textContent = vue.phase === 'match' ? '' : s; $('quoi').textContent = { cache: vue.apres ? (chasse ? 'avant de chercher' : 'pour te cacher') : monde.zone.bout ? 'avant qu’il ouvre les yeux' : 'avant la chasse', chasse: monde.zone.bout ? 'avant la fermeture' : vue.treize ? (chasse ? 'pour l’attraper' : 'à tenir') : vue.apres ? (chasse ? 'pour les trouver' : 'à tenir') : 'avant minuit', minuit: '', fin: 'avant la manche suivante' }[vue.phase] || ''; $('chrono').className = vue.phase === 'chasse' && s <= 8 ? 'vite' : '';
    $('scores').textContent = vue.votes[0] ? `${vue.votes[0]} vote sur ${vue.votes[1]} pour arrêter` : ''; $('manche').textContent = `Manche ${vue.manche}${vue.total ? ' sur ' + vue.total : ''}${vue.apres ? ' · trou noir' : vue.mode === 'fun' ? ' · Fun' : ''}`; $('jeu').classList.toggle('proie', !chasse); $('pouvoir').lastElementChild.textContent = pv || ''; $('pouvoir').classList.toggle('long', (pv || '').length > 9); $('yeux').querySelector('strong').textContent = s; $('jeu').classList.toggle('chasse', chasse);
  }
  { const n = vue.phase === 'cache' ? Math.ceil(vue.attend - (vue.attend ? passe : 0)) : 0, d = $('depart'); if (d.textContent !== String(n)) { d.textContent = n; d.hidden = n <= 0; if (n > 0 && n <= 3) { son.jouer('tic', 1); d.classList.remove('la'); void d.offsetWidth; d.classList.add('la'); } } } $('yeux').hidden = !(vue.phase === 'cache' && chasse && !vue.attend); $('pouvoir').firstElementChild.style.height = (je ? je.cd / (regle('turbo') ? 4 : recharge(je.perso, je.eq === vue.eqChasse) / (vue.funs.includes('turbo') ? 3 : 1)) * 100 : 100) + '%';
  const fig = !!je?.vivant && vue.phase === 'chasse' && je.fige > .05; const loin = !fig && !!je?.vivant && chasse && vue.phase === 'chasse' && monde.zone.bout && je.garde > .9; if ((fig || loin) === $('fige').hidden) $('fige').hidden = !(fig || loin); if (loin) $('fige').textContent = `Éloigne-toi de l’horloge ! ${Math.max(1, Math.ceil(GARDE - je.garde))}`; if (fig) $('fige').textContent = je.fige > .9 ? 'La cloche te sonne…' : 'Étourdi…';
  { const c = $('crier'), a = Math.ceil((criFin - performance.now()) / 1000), n = a > 0 ? a : ''; c.hidden = moi.cri < 0 || !je?.vivant || vue.phase !== 'chasse'; if (c.lastElementChild.textContent !== String(n)) { c.lastElementChild.textContent = n; c.classList.toggle('attend', !!n); } }
  { const f = fantomeOui(je); $('pouvoir').hidden = !je?.vivant || vue.phase === 'fin'; $('attraper').hidden = !f && $('pouvoir').hidden; const m = f ? (je.tient >= 0 ? 'Poser' : 'Prendre') : 'Attraper'; if ($('attraper').textContent !== m) $('attraper').textContent = m; if ($('jeu').classList.contains('fantome') !== f) { $('jeu').classList.toggle('fantome', f); if (f && !moi.vuFantome) { moi.vuFantome = 1; garder(); } if (f) setTimeout(() => { if (vue && fantomeOui(parId(monId))) annoncer('Fantôme ! Traverse les murs'); }, 600); } } const gad = je?.vivant && vue.phase !== 'fin' ? je.gad : [], cg = gad.join();
  if (cg !== cleGad) { cleGad = cg; for (const i of [0, 1]) { const b = $('gadget' + i), g = gad[i]; b.hidden = !g; if (g) { const x = b.firstElementChild.getContext('2d'); x.clearRect(0, 0, 144, 144); x.drawImage(portrait(g), 0, 18, 288, 288, 0, 0, 144, 144); b.lastElementChild.textContent = GADGETS[g][0]; } } }
  // Deux gadgets en poche et une boîte sous le nez : on dit pourquoi ça ne marche pas.
  if (gad.length > 1 && performance.now() > plein && vue.choses.some(c => c.t === 'boite' && Math.hypot(c.x - je.x, c.y - je.y) < 46)) { plein = performance.now() + 2500; effets.push({ type: 'mot', x: je.x, y: je.y, a: 'Poches pleines', age: 0, duree: 1.2 }); son.jouer('vide'); }
  // Quelques secondes avant le trou noir : tout grésille.
  if ($('jeu').classList.contains('alerte') !== vue.alerte) { $('jeu').classList.toggle('alerte', vue.alerte); if (vue.alerte) { son.jouer('alarme'); $('approche').firstElementChild.textContent = vue.chutes ? 'Il revient dans' : 'Le trou noir s’ouvre dans'; } $('approche').hidden = !vue.alerte; }
  if (vue.alerte) { const n = Math.max(1, Math.ceil(vue.reste - passe - TROU)), b = $('approche').lastElementChild; if (b.textContent !== String(n)) { b.textContent = n; $('jeu').style.setProperty('--approche', Math.min(1, (7 - n) / 6)); son.jouer('coeur'); if (n < 4) { son.jouer('coupH', .7); choc = Math.max(choc, .25); } b.classList.remove('la'); void b.offsetWidth; b.classList.add('la'); } }
  if (vue.phase === 'chasse' && (s > 5 || vue.treize) && s <= 8 && s !== ticAvant && s > 0) son.jouer('tic', s <= 3 ? 1 : .6); ticAvant = s;
}

// Au début d'une partie : une carte par joueur, avec son skin, sa bannière et sa cinématique.
let cartes = null;
function presenter(t) {
  const oui = vue.phase === 'cache' && vue.attend > PRET; if (!oui) { if (cartes) { cartes = null; $('presentation').hidden = true; $('cartes').replaceChildren(); } return false; }
  const js = vue.joueurs, cle = js.map(j => j.id).join() + L + Ht;
  if (cartes?.cle !== cle) { const d = Math.min(2, dpr), l = Math.min((L - 60) / js.length - 10, (Ht - 120) * .66, 260), h = Math.min(Ht - 118, l * 1.62); cartes = { cle, t: cartes?.t ?? t, vus: 0, l: js.map(() => { const c = document.createElement('canvas'); c.width = l * d; c.height = h * d; c.style.width = l + 'px'; c.style.height = h + 'px'; return c; }) }; $('cartes').replaceChildren(...cartes.l); $('presentation').hidden = false; $('passer').hidden = mode !== 'solo'; }
  js.forEach((j, i) => { const u = t - cartes.t - i * .28; if (u <= 0) return; if (cartes.vus === i) { cartes.vus++; son.jouer('pouf', .7); } const c = cartes.l[i]; carte(c.getContext('2d'), c.width, c.height, j, portrait(j.perso, false, j.tenue), u, j.id === monId); }); return true;
}
$('presentation').addEventListener('pointerdown', e => { e.stopPropagation(); if (mode === 'solo' && partie?.attend > PRET && cartes && performance.now() / 1000 - cartes.t > .6) partie.attend = PRET + .001; });
// Attrapé, ou simple spectateur : les flèches changent le joueur qu'on suit. S'il se fait attraper, on passe au suivant.
// Attrapé, on devient un fantôme : on vole où on veut jusqu'à la fin de la manche.
const fantomeOui = je => !!je && !je.vivant && !je.sauve && !vue.funs.includes('conta') && !vue.treize && (vue.phase === 'cache' || vue.phase === 'chasse');
let regardeId = null, regardeRang = 0, cleRegard = '';
function regarder(je) {
  const l = vue.joueurs.filter(j => j.vivant), oui = !je?.vivant && !fantomeOui(je) && vue.phase !== 'fin' && l.length > 0; if ($('regarde').hidden === oui) $('regarde').hidden = !oui; if (!oui) { if (vue.phase === 'fin' || je?.vivant) regardeId = null; cleRegard = ''; return l[0]; }
  let j = l.find(q => q.id === regardeId); if (!j) { j = regardeId === null ? l.find(q => q.eq !== vue.eqChasse) || l[0] : l[regardeRang % l.length]; regardeId = j.id; } regardeRang = l.indexOf(j);
  const c = [j.id, j.nom, j.eq === vue.eqChasse, l.length].join(); if (c !== cleRegard) { cleRegard = c; $('regardeNom').textContent = j.nom; $('regardeRole').textContent = j.eq === vue.eqChasse ? 'Le chasseur' : 'Caché'; $('regarde').classList.toggle('rouge', j.eq === vue.eqChasse); $('regardeG').hidden = $('regardeD').hidden = l.length < 2; }
  return j;
}
function changerRegard(n) {
  if (!vue || $('regarde').hidden) return; const l = vue.joueurs.filter(j => j.vivant); if (l.length < 2) return; const i = l.findIndex(j => j.id === regardeId), j = l[(i + n + l.length) % l.length], v = vis.get(j.id); regardeId = j.id; if (v) { cible.x = v.x; cible.y = v.y; vise.a = v.dir; } son.jouer('clic', .7);
}
$('regardeG').addEventListener('click', () => changerRegard(-1)); $('regardeD').addEventListener('click', () => changerRegard(1)); addEventListener('keydown', e => { if (e.repeat || ecran !== 'jeu') return; if (e.key === 'ArrowLeft') changerRegard(-1); if (e.key === 'ArrowRight') changerRegard(1); });
// Il passe à deux pas de ma cachette : une voix sursaute. Seul le caché l'entend, chez lui. Une fois par passage, et jamais deux fois la même de suite.
const VOIX_PEUR = 6; let pretVoix = true, finVoix = 0, derniereVoix = -1;
function toutPres(d) {
  if (vue.phase !== 'chasse') { finVoix = 0; pretVoix = true; return; } if (d > 270) pretVoix = true; const n = performance.now(); if (d > 160 || !pretVoix || n < finVoix || !son.reglages.cris) return;
  pretVoix = false; finVoix = n + 9000; let i; do i = Math.floor(Math.random() * VOIX_PEUR); while (i === derniereVoix); derniereVoix = i; son.jouer('voix' + i, .75); vibrer('LIGHT');
}
function dessinerPartie(t, dt) {
  if (!monde || monde.graine !== vue.graine) { monde = partie ? partie.monde : nuit?.neuf.graine === vue.graine ? nuit.neuf : faireMonde(vue.graine); vis = new Map(); traces = []; effets = []; rang = null; nBouges = 0; oublier(); debutBulles(); }
  cadrer(monde.zone); if (vue.choses.some(c => c.t === 'eclat') && (essaiEnCours() || !eclatsManquants().length || eclatVu === vue.graine + '/' + vue.manche)) vue.choses = vue.choses.filter(c => c.t !== 'eclat'); // On ne montre le morceau qu'à celui à qui il manque.
  // Les meubles déjà rangés par la main : l'hôte les a déplacés, les invités rattrapent.
  if (mode === 'invite') for (; nBouges < vue.bouges.length; nBouges++) { const [i, c] = vue.bouges[nBouges]; if (c < 0) prendreMeuble(monde, i); else bougerMeuble(monde, i, c % W, Math.floor(c / W)); }
  const je = parId(monId), chasse = !!je && je.eq === vue.eqChasse, peut = vue.phase === 'chasse' || (vue.phase === 'cache' && !vue.attend && !chasse);
  for (const j of vue.joueurs) {
    let v = vis.get(j.id); if (!v || Math.hypot(v.x - j.x, v.y - j.y) > 130) { v = { x: j.x, y: j.y, dir: j.dir, pas: v?.pas || 0, tr: 0, mv: 0 }; vis.set(j.id, v); }
    const ax = v.x, ay = v.y;
    if (mode !== 'invite') { const q = partie.joueurs.find(p => p.id === j.id) || j, k = q.ax === undefined || Math.hypot(q.x - q.ax, q.y - q.ay) > 30 ? 1 : reste * 60; v.x = k === 1 ? q.x : q.ax + (q.x - q.ax) * k; v.y = k === 1 ? q.y : q.ay + (q.y - q.ay) * k; v.dir = j.id === monId ? j.dir : v.dir + Math.atan2(Math.sin(j.dir - v.dir), Math.cos(j.dir - v.dir)) * (1 - Math.exp(-dt * 11)); v.mv = j.mv; }
    else if (j.id === monId && j.vivant && peut && j.fige <= 0 && !['bond', 'glissade', 'glisse'].includes(j.eff)) {
      // Mon personnage répond tout de suite, puis se recale doucement sur l'hôte.
      const f = Math.min(1, Math.hypot(cmd.mx, cmd.my)), vit = vitesse(chasse, j.eff, f, j.allure) * 1, glace = regle('glace'), x0 = v.x, y0 = v.y; [v.vx, v.vy] = elan(v, vit ? cmd.mx / f * vit : 0, vit ? cmd.my / f * vit : 0, dt, glace); if (Math.hypot(v.vx, v.vy) > 3) { [v.x, v.y] = marcher(monde, v.x, v.y, v.vx * dt, v.vy * dt); if (glace && dt) { v.vx = (v.x - x0) / dt; v.vy = (v.y - y0) / dt; } } if (vit && (!chasse || cmd.a === null)) v.dir = Math.atan2(cmd.my, cmd.mx); if (chasse && cmd.a !== null) v.dir = vise.a; v.mv = vit ? f : 0;
      const e = Math.hypot(j.x - v.x, j.y - v.y), k = 1 - Math.exp(-dt * (e > 50 ? 9 : f ? .8 : 5)); v.x += (j.x - v.x) * k; v.y += (j.y - v.y) * k;
    } else if (j.id === monId && fantomeOui(j)) {
      const f = Math.min(1, Math.hypot(cmd.mx, cmd.my)); if (f > .08) { [v.x, v.y] = flotter(v.x, v.y, cmd.mx * VOL * dt, cmd.my * VOL * dt); v.dir = Math.atan2(cmd.my, cmd.mx); } v.mv = f > .08 ? f : 0; const k = 1 - Math.exp(-dt * (f ? .8 : 5)); v.x += (j.x - v.x) * k; v.y += (j.y - v.y) * k;
    } else { const k = 1 - Math.exp(-dt * 15); v.x += (j.x - v.x) * k; v.y += (j.y - v.y) * k; v.dir += Math.atan2(Math.sin(j.dir - v.dir), Math.cos(j.dir - v.dir)) * (1 - Math.exp(-dt * 11)); v.mv = j.mv; }
    if (v.mv && regle('courant') && mode === 'invite' && j.id === monId && peut && !['deguise', 'carapace'].includes(j.eff)) [v.x, v.y] = deplacer(monde, v.x, v.y, Math.cos(vue.courant) * COURANT * dt, Math.sin(vue.courant) * COURANT * dt);
    v.chaud = Math.max(0, Math.min(1, (v.chaud ?? .4) + (v.mv > .3 ? v.mv * .75 : -.42) * dt));
    v.pas += v.mv * dt * 13; v.tr += Math.hypot(v.x - ax, v.y - ay);
    if (v.tr > 24 && j.vivant) { v.tr = 0; v.cote = !v.cote; if (!['deguise', 'rikiki'].includes(j.eff)) traces.push({ id: j.id, x: v.x, y: v.y + 9, dir: v.dir, c: v.cote, eq: j.eq, age: 0 }); }
  }
  traces = traces.filter(p => (p.age += dt) < 14); effets = effets.filter(e => (e.age += dt) < e.duree); for (const o of monde.objets) if (o.secoue) o.secoue = Math.max(0, o.secoue - dt * 2.5);
  // Se cogner dans un meuble : il bouge un peu, et on l'entend. Seulement chez moi.
  if (je?.vivant && vue.phase !== 'fin' && Math.hypot(cmd.mx, cmd.my) > .5) { const v = vis.get(monId); for (const o of monde.objets) if (!o.haut && !(o.secoue > 0) && Math.hypot(o.x - v.x, o.y - v.y) < 29 && (o.x - v.x) * cmd.mx + (o.y - v.y) * cmd.my > 14 && performance.now() > cogneT) { cogneT = performance.now() + 450; o.secoue = .32; son.jouer('cogne', .5); } }
  // Le temps et les boutons d'abord : même si un effet échoue, ils restent justes.
  son.changerAmbiance(monde.zone.style); son.manche(vue.graine); if (vue.phase === 'chasse' && !vue.arret) { noter(t, vue.joueurs, vis); frole(je, chasse); } tableau(je, chasse); evenements(je); placerBulles(t); if (tuto) suivreTuto(dt); if (!vue) return; if (vue.phase === 'minuit') return dessinerMinuit(t, dt); if (nuit) sortirDeLaNuit(); if (vue.phase === 'decolle') return dessinerEnvol(t, je, dt); if (film?.genre === 'envol') finFilm(); if (vue.arret?.qui[1]) return dessinerRalenti(t, je, dt); if (film && film.genre === 'ralenti') finFilm(); if (vue.arret && !vue.arret.qui.length) silence(t, je); else if (film?.genre === 'treize') finFilm(); if (je?.vivant || vue.phase === 'fin') regarder(je); if (presenter(t)) return;
  const jv = je && vis.get(je.id), tout = !je || !je.vivant || vue.phase === 'fin', oeil = jv ? { x: jv.x, y: jv.y, dir: jv.dir } : null;
  const spectre = fantomeOui(je); if (spectre) regarder(je); const suivi = je?.vivant || spectre ? jv : vis.get(regarder(je)?.id) || cible, saute = estChasseur !== vue.graine;
  if (saute) { elanCam.v = elanCam.tour = 0; estChasseur = vue.graine; { const q = je?.vivant ? je : regarder(je) || je; vise.a = q ? q.dir + (monde.zone.bout ? 0 : 1.5) : 0; } vise.haut = .3; /* De côté : l'horloge du départ ne bouche pas la caméra. */ }
  if (saute || Math.hypot(suivi.x - cible.x, suivi.y - cible.y) > 260) { cible.x = suivi.x; cible.y = suivi.y; } else { const k = 1 - Math.exp(-dt * 24); cible.x += (suivi.x - cible.x) * k; cible.y += (suivi.y - cible.y) * k; }
  const gens = [], silhouettes = [];
  const montre = (j, v, leurre) => {
    const ami = !!je && j.eq === je.eq, c = j.eq === vue.eqChasse, deg = j.eff === 'deguise', net = tout || ami || (j.eff !== 'invisible' && dansLaVue(monde, oeil, chasse, v.x, v.y));
    // Sans mur entre nous, on le voit, même au bord de la lampe. Et il ne s'efface qu'après un instant : avant, il clignotait en courant.
    if (net) v.vuT = t; else if (j.eff !== 'invisible' && oeil) { const d = Math.hypot(v.x - oeil.x, v.y - oeil.y); if (d < (monde.zone.style === 'cahier' ? 200 : 700) && voit(monde, oeil.x, oeil.y, v.x, v.y)) v.vuT = t; }
    const garde = j.eff !== 'invisible' && t - (v.vuT ?? -9) < .8, vu = tout || ami || deg || (['arcade', 'argile', 'muet'].includes(monde.zone.style) ? net || garde : j.eff !== 'invisible');
    if (!tout && !ami && !leurre && enfume(vue.choses, oeil, v)) return;
    if (!vu) return;
    gens.push({ id: leurre ? 'leurre' + j.id : j.id, x: v.x, y: v.y, dir: v.dir, pas: v.pas, mv: v.mv, perso: j.perso, net, garde, echelle: regle('nains') ? .45 : regle('geants') ? 1.4 : 1, chaud: v.chaud || 0, lampe: c || (vue.funs.includes('noir') && !deg), eff: j.eff, lent: j.allure < .8, tenue: j.tenue, bulle: j.bulle, fige: j.fige > 0 && vue.phase === 'chasse', alpha: j.eff === 'invisible' ? .38 : 1, objet: deg ? j.dg : -1, moi: j.id === monId && !leurre, peur: !c && vue.phase === 'chasse' && vue.reste < 60 && Math.hypot(v.x - (oeil?.x ?? 0), v.y - (oeil?.y ?? 0)) < 170 && chasse, nom: !net || (deg && !ami && !tout) ? '' : j.id === monId && !leurre ? '' : j.nom, sur: surnomDe(j.sur), surK: couleurSurnom(j.sur), couleur: c ? '#ff9484' : '#8fe6d2' });
  };
  for (const j of vue.joueurs) if (j.vivant) { montre(j, vis.get(j.id)); if (je?.vivant && je.eff === 'rayons' && j.eq !== je.eq) silhouettes.push(vis.get(j.id)); }
  // Seuls les fantômes voient les fantômes, avec le meuble qu'ils portent.
  if (spectre) for (const j of vue.joueurs) if (!j.vivant && !j.sauve) { const v = vis.get(j.id), o = monde.objets[j.tient], c = { x: v.x, y: v.y, dir: v.dir, pas: 0, mv: 0, perso: j.perso, tenue: j.tenue, net: true, echelle: 1, chaud: .3, lampe: false, eff: '', alpha: .4, moi: false, nom: '' }; gens.push({ ...c, id: j.id, mv: 0, objet: -1, spectre: Math.sin(t * 2.6 + v.x * .01) * 5 + 14, nom: j.id === monId ? '' : j.nom, sur: '', couleur: '#d9ccff' }); if (o) gens.push({ ...c, id: 'tient' + j.id, x: v.x + Math.cos(v.dir) * 24, y: v.y + Math.sin(v.dir) * 24, objet: Math.max(0, OBJETS.indexOf(o.t)), spectre: 24 + Math.sin(t * 3) * 3 }); }
  // Son regard : pendant une seconde, le chasseur voit tout le monde.
  const oeilLa = vue.apres && vue.phase === 'chasse' && !vue.treize ? guet(vue.reste) : null; if (oeilLa?.ouvert && chasse && je.vivant) for (const j of vue.joueurs) if (j.vivant && j.eq !== je.eq) silhouettes.push(vis.get(j.id));
  if ((oeilLa ? 1 : 0) !== guetVu) { guetVu = oeilLa ? 1 : 0; if (oeilLa) { son.jouer('yeux', .8); annoncer(chasse ? 'Il ouvre les yeux pour toi…' : 'Il ouvre les yeux…'); } }
  $('jeu').classList.toggle('guette', !!oeilLa?.ouvert);
  for (const e of effets) if (e.type === 'attrape' && e.q >= 0) gens.push({ id: 'envol' + e.x + e.y, x: e.x, y: e.y, dir: 0, pas: t * 20, mv: 1, perso: e.q, tenue: e.te, envol: e.age / e.duree, net: true, peur: true, alpha: 1, objet: -1, nom: '' });
  for (const l of vue.leurres) { const j = parId(l.id); if (j) montre({ ...j, eff: '', fige: 0, vivant: true }, { x: l.x, y: l.y, dir: l.dir, pas: t * 13, mv: 1 }, true); }
  const flair = je?.eff === 'flair' ? traces.filter(p => p.eq !== je.eq && p.age < 8).map(p => ({ ...p, a: 1 - p.age / 8 })) : [];
  const total = vue.treize ? TREIZE : vue.phase === 'cache' ? monde.zone.cache || CACHE : vue.apres ? TROU : monde.zone.duree || CHASSE;
  // La peur monte quand le gardien approche : l'image se casse et le cœur s'emballe.
  choc = Math.max(0, choc - dt * 1.8); if (vue.phase !== 'fin' && !$('classement').hidden) $('classement').hidden = true;
  const g = vue.gardien, dg = oeil ? Math.min(g?.etat ? Math.hypot(g.x - oeil.x, g.y - oeil.y) : 999, ...vue.mannequins.map(q => Math.hypot(q.x - oeil.x, q.y - oeil.y) + (q.bouge ? 40 : 130))) : 999, peur = tout ? 0 : Math.max(0, Math.min(1, 1 - (dg - 60) / 340)); if (peur > .05 && t > coeur) { coeur = t + 1.15 - peur * .75; son.jouer('coeur', .25 + peur * .75); }
  if (vue.phase === 'fin' && FIN - vue.reste > 1.3) { // L'estrade remplace la map jusqu'à la manche suivante.
    if (!surScene) montrerVictoire(je || {}); $('scene3d').style.visibility = ''; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, toile.width, toile.height);
    victoire3D(t, gagnants().map(j => ({ id: j.id, perso: j.perso, tenue: j.tenue, devant: j.vivant, seul: j.id === vue.devant, emote: gestes.get(j.id) })), vue.gagnant >= 0 && !vue.treize, !$('classement').hidden); son.tendre(0); son.danger(0); return;
  }
  if (surScene) montrerVictoire(null);
  // Seuls les cachés entendent le chasseur approcher.
  { const c = vue.joueurs.find(j => j.eq === vue.eqChasse && j.vivant), v = c && vis.get(c.id), proche = je?.vivant && !chasse && vue.phase === 'chasse' && v && oeil; toutPres(proche ? Math.hypot(v.x - oeil.x, v.y - oeil.y) : 1e9); son.danger(proche ? Math.max(0, Math.min(1, (420 - Math.hypot(v.x - oeil.x, v.y - oeil.y)) / 320)) : 0); }
  const plat = monde.zone.style === 'cahier', tunnel = regle('tunnel') && vue.phase === 'chasse' && vue.reste % 11 > 7, recre = regle('couloir') && vue.phase === 'chasse' && vue.reste % 30 < 7, image = { spectre, slime: vue.funs.includes('glisse'), lampes: vue.funs.includes('noir'), guet: oeilLa, zoom: zoomDoux = zoomDoux ? zoomDoux + (moi.zoom - zoomDoux) * (1 - Math.exp(-dt * 10)) : moi.zoom, choc, tunnel, recre, fleche: ['surveillance', 'argile', 'muet'].includes(monde.zone.style), main: rangement(dt), regle: vue.regle, courant: vue.courant, m: monde, t, cible, vise, saute, oeil, chasse, gens, traces: flair, effets, silhouettes, choses: vue.choses, mannequins: vue.mannequins, tout, reste: vue.phase === 'fin' ? 0 : vue.reste, total, gardien: g, peur, eff: je?.eff, fige: je?.fige > 0, encre: traces }; $('scene3d').style.visibility = plat ? 'hidden' : ''; if (plat) dessinerCahier(ctx, L, Ht, dpr, image, dessus); else dessiner3D(ctx, dpr, image, dt);
  if (recre !== enRecre) { enRecre = recre; if (recre) { son.jouer('recre', .8); annoncer('Ça sonne ! Courez, c’est permis'); } else if (vue.phase === 'chasse') annoncer('Fin de la sonnerie. On marche !'); }
  if (tunnel !== dansTunnel) { dansTunnel = tunnel; if (tunnel) son.jouer('tunnel', .8); }
  if (regle('courant') && vue.phase !== 'fin') flecheCourant(ctx, dpr, vue.courant - (monde.zone.style in FIXES && monde.zone.style !== 'surveillance' && monde.zone.style !== 'arcade' ? 0 : vise.a + Math.PI / 2), t, L, Ht);
  plan(je, oeil);
  son.tendre(vue.treize ? 1 : vue.phase === 'chasse' ? Math.max(0, Math.min(1, 1 - (vue.reste - 3) / 12)) : 0);
}

// --- Les moments où tout s'arrête ---------------------------------------
let film = null, nuit = null;
function ouvrirFilm(genre, t, plus = {}) { film = { genre, t, fait: new Set(), ...plus }; $('jeu').dataset.film = 'oui'; const f = $('film'); f.dataset.genre = genre; f.hidden = false; ecrire('', '', ''); $('filmPasser').hidden = mode !== 'solo' || genre === 'treize'; $('filmPasser').textContent = genre === 'minuit' || genre === 'envol' ? '' : 'Touche l’écran pour passer'; $('filmPasser').classList.remove('sur'); f.querySelector('p').dataset.genre = ''; lacher(); }
function finFilm() { film = null; $('reagir').hidden = $('smileys').hidden = true; $('reactions').replaceChildren(); $('jeu').dataset.film = ''; $('film').hidden = true; }
function ecrire(a, b, c) { const p = $('film').querySelector('p'); [a, b, c].forEach((x, i) => { p.children[i].textContent = x; }); p.dataset.la = ''; void p.offsetWidth; p.dataset.la = 'oui'; }
// Le temps écoulé dans la scène. Chez l'hôte, c'est celui de la partie ; un invité compte tout seul, pour que l'image ne saccade pas.
const passe2 = (t, total, r) => mode === 'invite' ? (t - film.t) * (film.v || 1) : total - r;
const une = (cle, oui, f) => { if (oui && !film.fait.has(cle)) { film.fait.add(cle); f(); } };
$('film').addEventListener('pointerdown', e => { e.stopPropagation(); if (mode !== 'solo' || !partie || !film || performance.now() / 1000 - film.t < .6) return; if (film.genre === 'ralenti') partie.arret = .001; else if (film.genre === 'minuit' || film.genre === 'envol') { const n = performance.now(); if (n - (film.touche || 0) < 2200 && n - film.touche > 250) partie.reste = .001; else { film.touche = n; const q = $('filmPasser'); q.textContent = 'Touche encore une fois pour passer'; q.classList.add('sur'); } } });
// Les cinq secondes après une capture : la scène rejouée de côté, des rires, et un titre. Ces rires-là ne rapportent rien.
function dessinerRalenti(t, je, dt) {
  const [ia, ib] = vue.arret.qui, a = parId(ia), b = parId(ib); if (!a || !b) return; const n = vue.graine % 9973 + vue.manche * 7 + b.score + Math.round(b.x);
  if (film?.cle !== ia + ib + vue.graine) { ouvrirFilm('ralenti', t, { cle: ia + ib + vue.graine, titre: titre(vue, monde, a, b, n), ...cadrage(monde, a, b) }); garderPrise(a, b); $('film').classList.remove('choix'); $('smileys').hidden = true; $('reagir').classList.remove('ouvert'); $('reagir').hidden = false; son.jouer('ralenti'); son.danger(0); son.tendre(0); ecrire('Ralenti', '', ''); }
  const u = passe2(t, RALENTI, vue.arret.r), rire = (k, v) => son.reglages.cris !== false && son.jouer('cri' + k, v), pa = moment(ia, u) || { ...a, pas: 0 }, pb = moment(ib, u) || { ...b, pas: 0 }, touche = u >= CHOC;
  une('r1', u > 1.1, () => rire(1, .3));
  une('choc', touche, () => { son.jouer('paf', .9); son.jouer('attrape', .8); choc = .6; if (ia === monId || ib === monId) vibrer('HEAVY'); const p = dit(b, 'pris', n); ecrire(`${ib === monId ? 'Tu es attrapé' : b.nom + ' est attrapé'}${ia === monId ? ' par toi !' : ''}`, film.titre, p && `« ${p} »`); if (p) voix(b.perso, .5); });
  une('r2', u > CHOC + .25, () => rire(0, .85)); une('r3', u > CHOC + .6, () => rire(2, .6)); une('r4', u > CHOC + 1, () => rire(1, .7));
  const v = .42 * (1 - Math.max(0, Math.min(1, (u - CHOC + .4) / .8)) * .55), ec = Math.hypot(pa.x - pb.x, pa.y - pb.y), w = v * Math.min(1, 160 / (ec || 1)), x = pb.x + (pa.x - pb.x) * w, y = pb.y + (pa.y - pb.y) * w, k = Math.max(0, Math.min(1, (u - CHOC) / 1.9)), gens = [[a, pa], [b, pb]].map(([j, p]) => ({ id: 'film' + j.id, x: p.x, y: p.y, dir: p.dir, pas: p.pas, mv: touche ? 0 : p.mv, perso: j.perso, tenue: j.tenue, net: true, echelle: 1, chaud: .8, lampe: j.eq === vue.eqChasse, eff: '', alpha: p.eff === 'invisible' && !touche ? .4 : 1, objet: p.eff === 'deguise' && !touche ? p.dg : -1, moi: false, peur: j === b && u > CHOC - .9, nom: '' })); if (touche) Object.assign(gens[1], { envol: k * .11 });
  choc = Math.max(0, choc - dt * 1.8); const ef = touche ? [{ type: 'attrape', x: b.x, y: b.y, age: u - CHOC, duree: 2 }] : u > CHOC - .5 ? [{ type: 'coup', x: pa.x, y: pa.y, a: pa.dir, age: (u - CHOC + .5) * .4, duree: .22 }] : [];
  const image = { film: { d: film.d * (1.12 - .3 * Math.min(1, u / CHOC)), monte: k }, zoom: 1, choc, regle: '', courant: vue.courant, m: monde, t, cible: { x, y }, vise: { a: film.a + (u - 2.5) * .035, haut: .34 }, saute: u < .05, oeil: null, chasse: false, gens, traces: [], effets: ef, silhouettes: [], choses: vue.choses, mannequins: [], tout: true, reste: vue.reste, total: vue.treize ? TREIZE : monde.zone.duree || CHASSE, gardien: null, peur: 0, eff: '', fige: false, encre: [], main: null };
  const plat = monde.zone.style === 'cahier'; $('scene3d').style.visibility = plat ? 'hidden' : ''; if (plat) dessinerCahier(ctx, L, Ht, dpr, image, dessus); else dessiner3D(ctx, dpr, image, dt);
}
// --- Le film de la partie : quinze secondes, debout comme un téléphone, avec les meilleurs moments. ---
// Une capture : on garde d'abord celles où je suis. Un frôlement : le chasseur est passé tout près, sans me voir.
function garderPrise(a, b) { const n = [a.id, b.id].includes(monId) ? 3 : 1, p = { note: n + Math.random(), graine: vue.graine, f: copierFilm(), a: { ...a }, b: { ...b }, ch: vue.eqChasse, titre: film.titre, cam: { a: film.a, d: film.d } }; souvenirs.prises.push(p); souvenirs.prises.sort((x, y) => y.note - x.note).splice(2); }
let pres = null;
function frole(je, chasse) {
  if (!je?.vivant || chasse) { pres = null; return; } const c = vue.joueurs.find(j => j.eq === vue.eqChasse && j.vivant), v = vis.get(monId), w = c && vis.get(c.id); if (!w) return; const d = Math.hypot(v.x - w.x, v.y - w.y);
  if (d < 190 && (!pres || d < pres.d)) pres = { d, x: w.x, y: w.y }; if (pres && d > pres.d + 55) { if (d < 330 && pres.d > 24 && (!souvenirs.frole || pres.d < souvenirs.frole.d)) { const a = { ...c, x: w.x, y: w.y, dir: w.dir }, b = { ...je, x: v.x, y: v.y, dir: v.dir }; souvenirs.frole = { d: pres.d, graine: vue.graine, f: copierFilm(), a, b, ch: vue.eqChasse, cam: cadrage(monde, a, b) }; } pres = null; }
}
let tournage = null, filmPret = null; const FW = 720, FH = 1280, calqueFilm = document.createElement('canvas'); calqueFilm.width = FW; calqueFilm.height = FH;
const FORMATS = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'];
function preparerFilm() {
  const S = souvenirs, g = gala?.l[0], l = [['carte', 2.4]]; if (S.prises[0]) l.push(['prise', 4.1, S.prises[0]]); if (S.frole) l.push(['frole', 3, S.frole]); if (S.trou) l.push(['yeux', 2.6]); if (l.length < 4 && S.prises[1]) l.push(['prise', 3.6, S.prises[1]]); l.push(['fin', 3.4]);
  arreterFilm(); filmPret = null; son.couper(); tournage = { u: 0, l, total: l.reduce((n, q) => n + q[1], 0), rang: -1, moi: { nom: nomDe(), perso: moi.perso, tenue: moi.tenue, ban: moi.ban, cin: moi.cin, sur: moi.sur }, g: g || { nom: nomDe(), perso: moi.perso, tenue: moi.tenue, id: monId }, morceaux: [], rec: null, son: null, mondes: new Map() };
  taille3D(FW / 16 * 9, FH / 16 * 9, 16 / 9); $('filmEnvoyer').hidden = $('filmRevoir').hidden = true; $('filmTexte').textContent = 'Ça tourne ! Attends la fin, je l’enregistre.'; dessinerScene(performance.now() / 1000, 0);
  try { const f = typeof MediaRecorder === 'undefined' ? null : FORMATS.find(k => MediaRecorder.isTypeSupported(k)), v = $('filmToile').captureStream?.(30); if (f && v) { const s = son.flux(); if (s) v.addTrack(s.piste); const T = tournage, r = new MediaRecorder(v, { mimeType: f, videoBitsPerSecond: 6e6 }); T.rec = r; T.son = s; r.ondataavailable = e => { if (e.data.size) T.morceaux.push(e.data); }; r.onstop = () => { s?.fin(); for (const p of v.getTracks()) p.stop(); if (T.jete) return; const mp4 = f.includes('mp4'); filmPret = new File(T.morceaux, `12-heures-pile.${mp4 ? 'mp4' : 'webm'}`, { type: mp4 ? 'video/mp4' : 'video/webm' }); $('filmEnvoyer').hidden = false; $('filmTexte').textContent = 'Il est prêt. Envoie-le ou garde-le.'; }; r.start(500); } } catch (e) { console.warn('film', e.message); }
}
function arreterFilm() { if (!tournage) return; const T = tournage; tournage = null; if (T.rec?.state === 'recording') { T.jete = !T.fini; T.rec.stop(); } son.musique('silence'); taille(); }
function dessinerMonFilm(t, dt) { if (!tournage) return; const T = tournage; T.u += dt; $('filmJauge').style.width = Math.min(100, T.u / T.total * 100) + '%'; if (T.u >= T.total) { T.fini = true; if (!T.rec) $('filmTexte').textContent = 'Ton navigateur ne sait pas enregistrer de vidéo. Tu peux filmer ton écran en touchant « Revoir ».'; $('filmRevoir').hidden = false; return arreterFilm(); } dessinerScene(t, dt); }
function dessinerScene(t, dt) {
  const T = tournage, x = $('filmToile').getContext('2d'), c = calqueFilm.getContext('2d'); let d = 0, k = 0; while (k < T.l.length - 1 && T.u >= d + T.l[k][1]) d += T.l[k++][1]; const [genre, duree, S] = T.l[k], u = T.u - d, neuf = T.rang !== k; T.rang = k; if (neuf) T.fait = new Set(); const une = (n, oui, f) => { if (oui && !T.fait.has(n)) { T.fait.add(n); f(); } };
  const ecrit = (m, y, s, coul = '#fff6da', large = FW * .88) => { if (!m) return; x.save(); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; let q = s; x.font = `400 ${q}px Ranchers, Impact, sans-serif`; const mots = m.split(' '), l = ['']; for (const w of mots) { const e = l.at(-1) ? l.at(-1) + ' ' + w : w; if (x.measureText(e).width > large && l.at(-1)) l.push(w); else l[l.length - 1] = e; } const L1 = Math.max(...l.map(v => x.measureText(v).width)); if (L1 > large) { q *= large / L1; x.font = `400 ${q}px Ranchers, Impact, sans-serif`; } x.lineWidth = q * .2; x.strokeStyle = '#1d0f14'; x.fillStyle = coul; l.forEach((v, i) => { const Y = y + (i - (l.length - 1) / 2) * q * 1.02; x.strokeText(v, FW / 2, Y); x.fillText(v, FW / 2, Y); }); x.restore(); }, saute = Math.min(1, u * 5), monde3 = () => { x.drawImage($('scene3d'), 0, 0, FW, FH); x.drawImage(calqueFilm, 0, 0); };
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.fillStyle = '#0c2224'; x.fillRect(0, 0, FW, FH); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, FW, FH);
  // Une scène rejouée. muet : on prépare seulement la map, pendant la carte du début, pour ne pas avoir de trou au montage.
  const scene = (prise, S, u, muet = false) => {
    const v = prise ? Math.min(4.6, u * 1.12 + .4) : CHOC * .02 + u * .98, m = T.mondes.get(S.graine) || faireMonde(S.graine); T.mondes.set(S.graine, m); cadrer(m.zone); if (!muet) { une('air', true, () => son.musique(prise ? 'suspense' : 'silence')); son.tendre(.8); }
    avecFilm(S.f, () => {
      const pa = moment(S.a.id, v) || { ...S.a, pas: 0 }, pb = moment(S.b.id, v) || { ...S.b, pas: 0 }, touche = prise && v >= CHOC, w = Math.min(.45, 90 / (Math.hypot(pa.x - pb.x, pa.y - pb.y) || 1)), X = pb.x + (pa.x - pb.x) * w, Y = pb.y + (pa.y - pb.y) * w, k = touche ? Math.min(1, (v - CHOC) / 1.9) : 0; if (!muet) une('choc', touche, () => { son.jouer('paf', .9); son.jouer('attrape', .9); son.jouer('cri0', .8); }); if (!prise && !muet) { une('c1', u > .3, () => son.jouer('coeur')); une('c2', u > 1, () => son.jouer('coeur')); une('c3', u > 1.6, () => son.jouer('coeur')); une('c4', u > 2.1, () => son.jouer('trouve')); }
      const gens = [[S.a, pa], [S.b, pb]].map(([j, p], i) => ({ id: 'film' + j.id, x: p.x, y: p.y, dir: p.dir, pas: p.pas, mv: touche ? 0 : p.mv, perso: j.perso, tenue: j.tenue, net: true, echelle: 1, chaud: .8, lampe: !i, eff: '', alpha: 1, objet: p.eff === 'deguise' && !touche ? p.dg : -1, moi: false, peur: i === 1 && (prise ? v > CHOC - .9 : true), nom: '' })); if (touche) gens[1].envol = k * .11;
      dessiner3D(c, 16 / 9, { film: { d: S.cam.d, large: true, monte: k }, zoom: 1, choc: touche && v < CHOC + .3 ? .5 : 0, regle: '', courant: 0, m, t, cible: { x: X, y: Y }, vise: { a: S.cam.a + (u - 2) * .05, haut: .34 }, saute: neuf || muet, oeil: null, chasse: false, gens, traces: [], effets: touche ? [{ type: 'attrape', x: S.b.x, y: S.b.y, age: v - CHOC, duree: 2 }] : [], silhouettes: [], choses: [], mannequins: [], tout: true, reste: 30, total: 60, gardien: null, peur: 0, eff: '', fige: false, encre: [], main: null }, dt);
      if (muet) return; monde3(); if (prise) { if (!touche) ecrit(`${S.a.id === monId ? T.moi.nom : S.a.nom} arrive…`, 150, 70); else ecrit(S.titre, 190, 82, '#ffd45e'); } else ecrit(u < 2 ? 'Il est juste là…' : 'Il n’a rien vu.', 160, 84, u < 2 ? '#fff6da' : '#8fe6d2');
    });
  };
  if (genre === 'carte') {
    une('a', true, () => { son.musique('partie'); son.jouer('gong'); }); une('pre', u > .5, () => { const q = T.l[1]; if (q[2]) scene(q[0] === 'prise', q[2], .2, true); }); une('b', u > .25, () => son.jouer('pouf')); x.fillStyle = '#123f41'; x.fillRect(0, 0, FW, FH); x.save(); x.translate(FW / 2, FH * .46); for (let i = 0; i < 12; i++) { x.rotate(Math.PI / 6); x.fillStyle = i % 2 ? '#17504f' : '#1d5f5c'; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, 1200, t * .12, t * .12 + Math.PI / 6); x.fill(); } x.restore();
    const w = 470, h = 760; T.carte ??= Object.assign(document.createElement('canvas'), { width: w, height: h }); carte(T.carte.getContext('2d'), w, h, T.moi, portrait(T.moi.perso, false, T.moi.tenue), Math.max(.01, u - .2), true); x.drawImage(T.carte, (FW - w) / 2, FH * .46 - h / 2); ecrit('La partie de ' + T.moi.nom, 130, 84, '#ffd45e'); ecrit('12 heures pile', FH - 120, 62);
  } else if (genre === 'prise' || genre === 'frole') { scene(genre === 'prise', S, u);
  } else if (genre === 'yeux') { une('y', true, () => { son.musique('silence'); son.jouer('yeux'); }); une('y2', u > 1.2, () => son.jouer('coeur')); yeuxNoirs(t, 1 + u * .75); monde3(); if (u > .9) ecrit('Je te vois.', FH * .72, 92, '#ffe2b0'); }
  else { une('f', true, () => { son.musique('aura'); son.jouer('sacre'); son.jouer('cymbale'); }); victoire3D(t, [{ id: 'vedette', perso: T.g.perso, tenue: T.g.tenue, devant: true, seul: true, emote: T.emote ??= { e: T.g.id === monId ? monEmote() & 15 : 0, t } }], false, false); monde3(); ecrit(T.g.id === monId ? `${T.moi.nom} gagne !` : `${T.g.nom} gagne`, 150, 92, '#ffd45e'); const g = Math.min(1, Math.max(0, (u - 1) * 3)); if (g) { x.globalAlpha = g; x.fillStyle = 'rgba(12,34,36,.86)'; x.fillRect(0, FH - 300, FW, 300); ecrit('12 heures pile', FH - 190, 108, '#fff6da'); ecrit('Cache-toi bien.', FH - 86, 50, '#8fe6d2'); x.globalAlpha = 1; } }
  if (!saute || (k && u < .16)) { x.globalAlpha = 1 - u / .16; x.fillStyle = '#fff6da'; x.fillRect(0, 0, FW, FH); x.globalAlpha = 1; }
}
$('versFilm').addEventListener('click', () => { va('monFilm'); preparerFilm(); }); $('filmRevoir').addEventListener('click', () => preparerFilm()); $('filmRetour').addEventListener('click', () => { arreterFilm(); if (gala) { va('fin'); son.musique('menu'); } else accueil(); });
$('filmEnvoyer').addEventListener('click', async () => { if (!filmPret) return; try { if (await partager({ titre: '12 heures pile', fichier: filmPret })) return; } catch { } if (dansAppli()) return; const a = document.createElement('a'); a.href = URL.createObjectURL(filmPret); a.download = filmPret.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); });
// L'horloge s'envole avec ceux qui sont rentrés. Le chasseur court derrière, trop tard.
function dessinerEnvol(t, je, dt) {
  if (film?.genre !== 'envol') { ouvrirFilm('envol', t); son.tendre(0); son.danger(0); son.musique('silence'); montrerVictoire(null); }
  const u = passe2(t, DECOLLE, vue.reste), E = ENVOL, dedans = vue.joueurs.filter(j => j.sauve), ch = parId(vue.joueurs.find(j => j.eq === vue.eqChasse)?.id), dire = (g, a, b, c) => { $('film').querySelector('p').dataset.genre = g; ecrire(a, b, c); }, [hx, hy] = monde.horloge;
  une('claque', u > E.claque, () => { son.jouer('clac'); son.jouer('gong'); choc = .5; dire('regle', 'Les portes se ferment', dedans.length > 1 ? `${dedans.length} rentrés à temps` : `${dedans[0]?.id === monId ? 'Toi' : dedans[0]?.nom || ''}, et personne d’autre`, ''); });
  une('feu', u > E.feu, () => { son.jouer('seisme'); son.jouer('montee'); }); une('part', u > E.part, () => { dire('', '', '', ''); son.jouer('sacre'); son.jouer('bond'); }); une('cloches', u > E.part + 1.2, () => son.jouer('cloche'));
  une('fin', u > E.loin - .9, () => dire('titre2', '', je?.sauve ? 'Tu es sauvé !' : je && je.eq === vue.eqChasse ? 'Elle est partie sans toi' : je ? 'Raté, elle est partie' : 'Sauvés !', '')); une('loin', u > E.loin, () => son.jouer('comete'));
  const k = Math.max(0, Math.min(1, (u - .6) / 3.4)), a = Math.PI * .96, d = 260 - 150 * k, base = { net: true, echelle: 1, chaud: .5, eff: '', alpha: 1, objet: -1, moi: false, nom: '', lampe: false }, gens = dedans.map((j, i) => ({ ...base, id: 'vole' + j.id, x: hx, y: hy, dir: Math.PI * .72 + .3 * Math.sin(i * 2), pas: t * 9 + i, mv: .3, perso: j.perso, tenue: j.tenue, peur: true, bord: Math.PI * .72 + (i - (dedans.length - 1) / 2) * .85 }));
  if (ch) gens.push({ ...base, id: 'garde' + ch.id, x: hx + Math.cos(a) * d, y: hy + Math.sin(a) * d, dir: a + Math.PI, pas: t * (k < 1 ? 14 : 2), mv: k > 0 && k < 1 ? 1 : 0, perso: ch.perso, tenue: ch.tenue, lampe: true, peur: k >= 1 });
  choc = Math.max(0, choc - dt * 1.8); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, toile.width, toile.height); $('scene3d').style.visibility = '';
  dessiner3D(ctx, dpr, { envolee: u, zoom: 1.35, choc, regle: '', courant: 0, m: monde, t, cible: { x: hx, y: hy + 200 }, vise: { a: -Math.PI / 2, haut: .2 }, saute: false, oeil: null, chasse: false, gens, traces: [], effets: [], silhouettes: [], choses: [], mannequins: [], tout: true, reste: 0, total: 90, gardien: null, peur: 0, eff: '', fige: false, encre: [], main: null }, dt);
}
// La bulle aux trois petits points : on la touche, et on envoie un smiley que tout le monde voit.
// Au premier contact du doigt, sans attendre qu'il se relève : le ralenti est court.
const toucherNet = (b, f) => { b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); f(); }); b.addEventListener('click', e => { e.stopPropagation(); if (!e.detail) f(); }); };
$('smileys').addEventListener('pointerdown', e => e.stopPropagation()); toucherNet($('reagir'), () => { $('smileys').hidden = !$('smileys').hidden; $('reagir').classList.toggle('ouvert', !$('smileys').hidden); son.jouer('bulle', .5); });
$('smileys').append(...SMILEYS.map((s, i) => { const b = document.createElement('button'); b.innerHTML = dessinSmiley(i); b.setAttribute('aria-label', s.nom); toucherNet(b, () => { cmd.r = (Math.floor((cmd.r || 0) / 16) + 1) * 16 + i; envoi = 0; b.classList.remove('la'); void b.offsetWidth; b.classList.add('la'); }); return b; }));
let rangSmiley = 0;
function montrerSmiley(id, i) {
  const j = parId(id); if (!j || !SMILEYS[i] || $('reactions').children.length > 11) return; const f = document.createElement('figure'), n = document.createElement('figcaption'), k = rangSmiley++; f.innerHTML = dessinSmiley(i); n.textContent = id === monId ? 'Toi' : j.nom; f.append(n);
  f.style.left = `${[4, 64, 17, 58, 9, 68][k % 6]}%`; f.style.top = `${[52, 48, 30, 26, 22, 60][k % 6]}%`; f.addEventListener('animationend', () => f.remove()); $('reactions').append(f); son.jouer(SMILEYS[i].son, id === monId ? .8 : .45);
}
// Les douze coups : l'horloge compte les dernières secondes. Le douzième tombe pile à zéro.
const PAS = .45; let coupN = 0;
function coupsDeMinuit(passe) {
  const r = vue.reste - passe; if (vue.phase !== 'chasse' || vue.treize || vue.arret || r > PAS * 12) { if (r > PAS * 12 || vue.phase !== 'chasse') coupN = 0; return; }
  const n = Math.min(12, 12 - Math.floor(Math.max(0, r - .02) / PAS)); if (n <= coupN) return; coupN = n; sonner(n);
}
function sonner(n) { const c = $('coup12'); c.textContent = n; c.classList.remove('la'); void c.offsetWidth; c.classList.add('la'); son.jouer('coupH', .4 + n * .05); }
// Le silence après le douzième coup, puis le treizième : les rôles s'inversent.
function silence(t, je) {
  if (film?.genre !== 'treize') { ouvrirFilm('treize', t); $('film').hidden = true; if (coupN < 12) sonner(12); son.tendre(0); son.danger(0); } const u = passe2(t, SILENCE, vue.arret.r);
  une('dong', u > 1.3, () => { $('film').hidden = false; son.jouer('treize'); choc = 1; ecrire('Le treizième coup', '13', ''); });
  une('roles', u > 2.2, () => { const p = $('film').querySelector('p'); p.children[2].textContent = !je?.vivant ? 'Les cachés chassent le chasseur !' : je.eq === vue.eqChasse ? 'Tu as la lampe. Attrape-le !' : 'Ils ont la lampe. Cours !'; });
}
// Minuit pour de vrai : le trou noir, l'espace, l'horloge, la chute.
// Le film du trou noir. Un seul message à la fois, toujours au même endroit, et avant la chute : qui cherche, et combien de temps.
const COMPTE = ['Un', 'Deux', 'Trois', 'Quatre', 'Cinq', 'Six', 'Sept', 'Huit', 'Neuf', 'Dix', 'Onze', 'Douze'], quand = i => ACTES.compte + 5.6 * (i / 11) ** .8;
function debutNuit(t) {
  const l = vue.joueurs, neuf = partie?.prochain || faireMonde(vue.prochaine), i = l.findIndex(j => j.id === monId && j.vivant), k = l.findIndex(j => j.id === regarder(parId(monId))?.id && j.vivant), total = dureeFilm(vue.chutes);
  nuit = { ancien: monde, neuf, n: vue.chutes, total, t: t - Math.max(0, total - vue.reste), moi: i >= 0 ? i : k >= 0 ? k : Math.max(0, l.findIndex(j => j.vivant)), chasseur: l.findIndex(j => j.eq === vue.eqChasse) };
  cadrer(neuf.zone); nuit.sol = l.map((j, i) => pointChute(neuf, i, l.length)); cadrer(monde.zone);
  const autres = l.map((j, i) => i).filter(i => l[i].vivant && i !== nuit.moi).sort((a, b) => (a === nuit.chasseur) - (b === nuit.chasseur)); if (autres.length > 3) autres.unshift(...autres.splice(vue.graine % autres.length)); nuit.cibles = [0, 1, 2].map(i => autres[Math.min(i, autres.length - 1)] ?? nuit.moi);
  souvenirs.trou = true; ouvrirFilm('minuit', nuit.t); son.tendre(0); son.musique('silence'); son.danger(0); $('scene3d').style.visibility = '';
}
function dessinerMinuit(t, dt) {
  if (!nuit) debutNuit(t);
  const u = instant(mode === 'invite' ? t - film.t : nuit.total - vue.reste, nuit.n), A = ACTES, l = vue.joueurs, moiJ = parId(monId), encore = nuit.n > 1, nom = i => l[i]?.nom || '', p = $('film').querySelector('p');
  const dire = (genre, a, b, c) => { p.dataset.genre = genre; ecrire(a, b, c); }, rien = () => dire('', '', '', ''), midi = new Date().getHours() >= 6 && new Date().getHours() < 18;
  // 1. Le noir. Deux yeux.
  une('0', u > .05, () => { son.jouer('treize'); dire('titre', '', midi ? 'Il est midi pile' : 'Il est minuit pile', ''); });
  une('noir', u > 1 && u < A.ouvre, () => { rien(); son.jouer('yeux'); }); une('noir2', u > 2.2 && u < A.ouvre, () => son.jouer('coeur'));
  // 2. Il compte jusqu'à douze, et la map part avec.
  une('ouvre', u > A.ouvre, () => { rien(); son.jouer('gong'); son.jouer('trou'); son.musique('abime'); }); son.tendre(u < A.noir ? Math.max(0, Math.min(1, (u - A.ouvre) / (A.face - A.ouvre))) : 1);
  COMPTE.forEach((m, i) => une('n' + i, u > quand(i) && u < quand(i) + .6, () => { dire('compte', i ? '' : encore ? ENCORE[nuit.n % ENCORE.length] : 'Il compte jusqu’à douze', m, ''); son.jouer('tic', 1); son.jouer('coupH', .25 + i * .06); if (i > 8) son.jouer('coeur'); }));
  // 3. Il cherche. Un par un.
  une('cherche', u > A.vide, () => { rien(); son.jouer('yeux'); });
  A.cherche.forEach((c, i) => une('q' + i, u > c && u < c + .8, () => { dire('nom', 'Il cherche', i && nuit.cibles[i] === nuit.cibles[i - 1] ? 'Qui d’autre ?' : `${nom(nuit.cibles[i])} ?`, ''); son.jouer('aiguille'); }));
  une('trouve', u > A.trouve, () => { son.jouer('grince'); son.jouer('coeur'); dire('nom rouge', 'Il a trouvé', `${nom(nuit.moi)}.`, ''); });
  // 4. Seul face à lui.
  une('face', u > A.face, () => { rien(); son.jouer('yeux'); son.musique('silence'); }); [.5, 1.2, 1.8, 2.3, 2.7].forEach((d, i) => une('b' + i, u > A.face + d && u < A.noir, () => son.jouer('coeur')));
  une('regard', u > A.face + .7, () => dire('murmure', '', nuit.moi === l.indexOf(moiJ) ? 'Je te vois.' : 'Je le vois.', '')); une('avale', u > A.noir - .75, () => son.jouer('aspire'));
  // 5. Plus rien. Puis tout.
  une('rien', u > A.noir, () => { rien(); son.musique('silence'); }); une('boum', u > A.implose, () => { son.jouer('sacre'); son.jouer('seisme'); });
  // 6. Trois coups : où tu tombes, qui cherche, combien de temps.
  const ch = l[nuit.chasseur], chasse = ch?.id === monId, perdu = moiJ && !moiJ.vivant, qui = chasse ? 'C’est toi qui cherches' : `${ch?.nom || 'Le chasseur'} cherche`, temps = perdu ? 'Toi, tu es déjà attrapé. Tu reviens à la manche suivante.' : chasse ? '12 secondes les yeux fermés, puis 30 pour les trouver.' : '12 secondes pour te cacher, puis 30 à tenir.';
  A.coups.forEach((c, i) => une('c' + i, u > c, () => { son.jouer('gong'); if (encore) { if (i === 1) dire('regle', '', qui, temps); } else if (!i) dire('regle', 'La manche n’est pas finie', 'Elle continue chez lui', ''); else if (i === 1) dire('regle', 'Dans le trou noir', qui, ''); else if (perdu) dire('regle', 'Tu es déjà attrapé', 'Regarde qui s’en sort', 'Tu reviens à la manche suivante.'); else dire('regle', chasse ? '12 secondes les yeux fermés' : '12 secondes pour te cacher', chasse ? '30 secondes pour les trouver' : '30 secondes à tenir', ''); }));
  // 7. La chute.
  une('chute', u > A.chute, () => { son.tendre(1); son.musique('abime'); son.jouer('chute'); rien(); }); une('lieu', u > A.chute + .7, () => dire('regle', 'Personne ne vient jamais ici', nuit.neuf.zone.nom, nuit.neuf.zone.consigne)); une('lieu2', u > A.pose - .2, rien);
  une('pose', u > A.pose, () => { son.jouer('gong'); son.jouer('seisme'); }); une('fin', u > A.fin, () => { son.musique('silence'); son.jouer('impact'); son.jouer('paf', .7); });
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, toile.width, toile.height);
  const e = minuit3D(t, u, nuit.ancien, nuit.neuf, vue.joueurs, dt, nuit) || 0, blanc = u >= A.implose && u < A.implose + 1.1 ? (1 - (u - A.implose) / 1.1) ** 2 : e * .22; if (tonnerre() && t > (film.tonne || 0)) { film.tonne = t + .55; son.jouer('eclair', .35 + .4 * Math.random()); } if (blanc > .02) { ctx.globalAlpha = Math.min(1, blanc); ctx.fillStyle = '#fff6da'; ctx.fillRect(0, 0, toile.width, toile.height); ctx.globalAlpha = 1; }
  // Les bords de l'image se ferment et battent, de plus en plus vite. Un éclair les efface.
  if (u > A.ouvre && u < A.noir || u > A.implose) { const k = u < A.noir ? Math.min(1, .3 + (u - A.ouvre) / 6) : u < A.chute ? .5 : Math.max(0, 1 - (u - A.chute) / (A.fin - A.chute)), f = 1 + Math.min(1.4, u * .12), b = Math.max(0, Math.sin(u * f * 3)) ** 6, W1 = toile.width, H1 = toile.height, R1 = Math.hypot(W1, H1) / 2, g = ctx.createRadialGradient(W1 / 2, H1 / 2, R1 * (.52 - .1 * b), W1 / 2, H1 / 2, R1); g.addColorStop(0, 'rgba(12,2,20,0)'); g.addColorStop(.6, `rgba(26,3,24,${.5 * k})`); g.addColorStop(1, `rgba(${40 + 60 * b | 0},2,16,${.92 * k})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W1, H1); }
}
const ENCORE = ['Il a encore faim', 'Il revient te chercher', 'Tu croyais que c’était fini ?', 'Il recompte les joueurs', 'Il ne dort jamais'];
function sortirDeLaNuit() { nuit = null; finFilm(); finNuit(); son.musique('partie'); }
// --- Les personnages parlent : une bulle au-dessus de la tête, et une petite voix qui baragouine.
let bulles = [];
// Une phrase : celle du personnage, ou celle du caractère si c'est un robot. Une fois sur deux, pour ceux qui ont les deux.
const dit = (j, quand, n) => { const a = repliquePerso(j.perso, quand, n), b = j.bot ? repliqueRobot(traitDe(j.id), quand, n >> 1) : ''; return a && b ? (n % 2 ? a : b) : a || b; };
const VOIX = [300, 520, 420, 150, 760, 340, 480, 220], voix = (perso, v = .6) => son.baragouin(VOIX[perso % 8] || 330, v);
function parler(id, texte, duree, retard = 0, place = null) { bulles.push({ id, texte, t: performance.now() / 1000 + retard, duree, place, el: null }); }
function debutBulles() { viderBulles(); }
function viderBulles() { for (const b of bulles) b.el?.remove(); bulles = []; }
let parleManche = '';
function placerBulles(t) {
  const cle = vue.graine + '/' + vue.manche; if (vue.phase === 'cache' && vue.attend && vue.attend <= PRET && !vue.apres && parleManche !== cle) {
    parleManche = cle; const n = vue.graine % 9973 + vue.manche, l = vue.joueurs.filter(j => dit(j, 'cache', 0)), c = l.find(j => j.eq === vue.eqChasse), p = l.filter(j => j !== c), q = [c, p[n % (p.length || 1)]].filter(Boolean); const j = q[n % (q.length || 1)]; if (j) parler(j.id, dit(j, j.eq === vue.eqChasse ? 'chasse' : 'cache', n), 3.4, 2.5);
  }
  bulles = bulles.filter(b => {
    if (t < b.t) return true; if (t > b.t + b.duree || film || ecran !== 'jeu') { b.el?.remove(); return false; }
    if (!b.el) { b.el = document.createElement('p'); b.el.textContent = b.texte; $('paroles').append(b.el); b.el.className = 'la'; const j = parId(b.id); if (j) voix(j.perso); b.l = b.el.offsetWidth; b.h = b.el.offsetHeight; }
    const v = vis.get(b.id), p = b.place ? b.place() : v && placeEcran(v.x, 66, v.y, L, Ht); if (!p) { b.el.style.opacity = 0; return true; } b.el.style.opacity = 1; const x = Math.max(10, Math.min(L - b.l - 10, p[0] - 16)), y = Math.max(74, Math.min(Ht - b.h - 90, p[1] - b.h - 8)); b.el.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`; return true;
  });
}

// Le petit plan : les murs, moi et mes amis. Jamais les adversaires.
let planGraine = -1; const fondPlan = document.createElement('canvas'); fondPlan.width = 144; fondPlan.height = 96;
function plan(je, oeil) {
  const c = $('plan').getContext('2d');
  if (planGraine !== monde.graine) { planGraine = monde.graine; const f = fondPlan.getContext('2d'); fondPlan.width = W * 4; for (let i = 0; i < monde.mur.length; i++) { f.fillStyle = monde.mur[i] ? '#f7ecce' : monde.eau[i] ? '#3f9ab8' : monde.vue[i] ? '#8f7a63' : ''; if (monde.mur[i] || monde.eau[i] || monde.vue[i]) f.fillRect(i % W * 4, Math.floor(i / W) * 4, 4, 4); } }
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 144, 96); c.translate(-Math.round(Math.max(0, Math.min(W * 4 - 144, (oeil || cible).x / 10 - 72))), 0); // Une zone plus large que le plan défile avec moi.
  c.drawImage(fondPlan, 0, 0); if (!oeil) return;
  for (const j of vue.joueurs) if (j.vivant && j.eq === je.eq && j.id !== monId) { const v = vis.get(j.id); c.fillStyle = '#5fcdb4'; c.beginPath(); c.arc(v.x / 10, v.y / 10, 3, 0, 7); c.fill(); }
  c.fillStyle = '#ff6a55'; for (const q of vue.choses) if (q.t === 'boite') c.fillRect(q.x / 10 - 2, q.y / 10 - 2, 4, 4);
  c.save(); c.translate(oeil.x / 10, oeil.y / 10); c.rotate(vise.a); c.fillStyle = '#ffd45e'; c.strokeStyle = '#1d1a1c'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(7, 0); c.lineTo(-5, 5); c.lineTo(-2.5, 0); c.lineTo(-5, -5); c.closePath(); c.stroke(); c.fill(); c.restore();
}

// --- La remise des trophées. Du dernier au premier, puis les points et les statistiques, enfin dévoilés.
const ENTREES = [12, 7.2, 5, 3.2, 2.1, 1]; let gala = null;
function finMatch() {
  montrerVictoire(null); payer(); gestes.clear(); va('fin'); son.tendre(0); son.musique('suspense'); cmd.s = 0; $('classement').hidden = true; $('revanche').hidden = mode === 'invite';
  const ordre = vue.podium.length ? vue.podium : [...vue.joueurs].sort((a, b) => b.score - a.score).map(j => ({ id: j.id, prises: 0, pris: 0, tenus: 0, bruits: 0 })), l = ordre.map(p => ({ ...parId(p.id), ...p })).filter(j => j.nom), g = l[0];
  gala = { l, t: performance.now() / 1000, fait: new Set(), panneau: false }; $('fin').dataset.etape = 'gala'; delete $('fin').dataset.danse; direGala('Remise des trophées', '');
  $('finTitre').textContent = g.id === monId ? 'Tu gagnes la partie !' : `${g.nom} gagne la partie`;
  $('finScores').replaceChildren(...l.map((j, i) => { const li = document.createElement('li'), im = document.createElement('canvas'), n = document.createElement('span'), s = document.createElement('small'), b = document.createElement('b'), r = document.createElement('i'); im.width = im.height = 72; im.getContext('2d').drawImage(portrait(j.perso, false, j.tenue), 40, 0, 208, 208, 0, 0, 72, 72); r.textContent = i + 1; s.textContent = `${j.prises} attrapé${j.prises > 1 ? 's' : ''} · pris ${j.pris} fois · tenu ${j.tenus}`; n.append(j.id === monId ? `${j.nom} (toi)` : j.nom, s); b.textContent = vue.mode === 'fun' ? '' : j.score; if (j.id === monId) li.className = 'moi'; li.append(r, im, n, b); return li; }));
  const record = (cle, titre) => { const m = Math.max(...l.map(j => j[cle])); if (m < 1) return []; const q = l.filter(j => j[cle] === m), d = document.createElement('div'), a = document.createElement('small'), b = document.createElement('b'); a.textContent = titre; b.textContent = `${q.slice(0, 2).map(j => j.id === monId ? 'Toi' : j.nom).join(' et ')}${q.length > 2 ? '…' : ''} (${m})`; d.append(a, b); return [d]; };
  $('finRecords').replaceChildren(...record('prises', 'A attrapé le plus'), ...record('pris', 'Attrapé le plus de fois'), ...record('tenus', 'Le mieux caché'), ...record('bruits', 'Le plus bruyant'));
  $('finEmotes').replaceChildren(...(g.id === monId ? moi.danses.map(i => boutonEmote(i)) : [])); for (const e of EMOTES) if (e.libre || surClaude()) son.charger(e.son);
}
function direGala(a, b) { const d = $('finAnnonce'); d.children[0].textContent = a; d.children[1].textContent = b; d.classList.remove('la'); void d.offsetWidth; d.classList.add('la'); }
$('fin').addEventListener('pointerdown', e => { if (!gala || gala.panneau || e.target.closest('button')) return; const u = performance.now() / 1000 - gala.t; if (u > .8 && u < ENTREES[0] + 2.4) gala.t -= ENTREES[0] + 2.4 - u; });
function dessinerGala(t) {
  const G = gala, u = t - G.t, l = G.l, une = (k, oui, f) => { if (oui && !G.fait.has(k)) { G.fait.add(k); f(); } }, passe = ENTREES[0] + 2.3 < u; evenements(null);
  for (let r = l.length - 1; r >= 0; r--) une('r' + r, u > ENTREES[r], () => { if (passe && r) return; const j = l[r], moiJ = j.id === monId; if (r) { son.jouer('socle', .6 + .4 * (1 - r / 6)); son.jouer('trouve', .5); direGala(`${r + 1}e place`, moiJ ? 'C’est toi' : j.nom); } else { son.musique('aura'); son.jouer('sacre'); son.jouer('cymbale'); son.jouer('cri8', .7); direGala('Et le trophée va à…', moiJ ? 'Toi !' : `${j.nom} !`); } });
  { const k = Math.max(0, Math.min(1, u / 11.6)); if (u < ENTREES[0]) son.tendre(k); if (u > ENTREES[0] - .45 && u < ENTREES[0]) son.musique('silence'); const f = $('fin'); f.style.setProperty("--bat", `${(1.05 - k * .62).toFixed(2)}s`); f.classList.toggle('coeur', u < ENTREES[0] - .3); f.classList.toggle('sacre', u > ENTREES[0]); }
  une('roule', u > 8.7, () => { if (!passe) { son.jouer('roulement'); son.jouer('montee'); direGala('Et le premier, c’est…', ''); } }); une('emote', u > ENTREES[0] + 1, () => { $('fin').dataset.danse = 'oui'; }); une('couronne', u > ENTREES[0] + 1.7, () => son.jouer('trouve'));
  if (!G.panneau && u > ENTREES[0] + (l[0].id === monId ? 5.2 : 4.2)) { G.panneau = true; $('fin').dataset.etape = 'stats'; const p = $('finPieces'); p.classList.remove('la'); void p.offsetWidth; p.classList.add('la'); son.jouer('point'); setTimeout(() => { if (gala === G && ecran === 'fin') offrir(); }, l[0].id === monId ? 14000 : 7000); }
  $('scene3d').style.visibility = ''; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, toile.width, toile.height);
  const noms = ceremonie3D(t, u, l.map((j, r) => ({ id: j.id, perso: j.perso, tenue: j.tenue, entree: ENTREES[r], emote: gestes.get(j.id) })), G.panneau) || [];
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; noms.forEach((p, r) => { if (!p || u < ENTREES[r] + .5) return; const n = l[r].id === monId ? 'Toi' : l[r].nom.replace(/^Bot /, ''), s = Math.max(12, Math.min(22, Ht * .042)); ctx.font = `700 ${s}px Cabin, sans-serif`; ctx.lineWidth = 5; ctx.strokeStyle = '#17131c'; ctx.fillStyle = r ? '#fff6da' : '#ffd95e'; ctx.strokeText(n, p[0], p[1]); ctx.fillText(n, p[0], p[1]); });
}

// Derrière l'onglet Jeu : une vraie partie de robots, sur une map tirée au hasard. La caméra suit mon personnage.
let derniereDemo = -1;
function nouvelleDemo() {
  const l = ZONES.map((z, i) => i).filter(i => i !== derniereDemo && !ZONES[i].premiere && !ZONES[i].secrete && !['cahier', 'horreur', 'surveillance', 'noir', 'thermique', 'muet', 'train'].includes(ZONES[i].style)), P = new Partie(), autres = PERSOS.map((p, i) => i).filter(i => i !== moi.perso).sort(() => Math.random() - .5); P.sansFilm = true; P.minuitFait = true; derniereDemo = onglet === 'Test' ? mapVue : l[Math.floor(Math.random() * l.length)];
  P.ajouter('demo0', 'a', moi.perso, true, moi.tenue); for (let i = 1; i < 4; i++) P.ajouter('demo' + i, 'b', autres[i], true, 0);
  P.choisir(derniereDemo); P.chefVoulu = 1; P.nouveauMatch(); P.minuitFait = true; P.phase = 'chasse'; P.reste = P.monde.zone.duree || CHASSE; const la = []; for (const j of P.joueurs) { [j.x, j.y] = P.caseLoin(la, 260); la.push(j); }
  demo = { P, robots: P.joueurs.map(j => new Robot(j.id)), reste: 0, pas: [0, 0, 0, 0], cible: { ...P.joueurs[0] }, vise: { a: P.joueurs[0].dir, haut: .5 }, angle: Math.random() * 6.28, saute: true, entrees: new Map() };
}
function fondJeu(t, dt) {
  if (!demo || demo.P.phase !== 'chasse') nouvelleDemo(); const { P, robots: l, cible: c, vise: v } = demo; cadrer(P.monde.zone);
  if (ecran === 'accueil') { demo.reste = Math.min(.1, demo.reste + dt); while (demo.reste >= 1 / 60 && P.phase === 'chasse') { demo.reste -= 1 / 60; for (const r of l) demo.entrees.set(r.id, r.jouer(P, 1 / 60)); P.avancer(1 / 60, demo.entrees); } }
  const suivi = P.joueurs.find(j => j.eq === 1 && j.vivant) || P.joueurs[0], k = 1 - Math.exp(-dt * 1.6), large = L > Ht * 1.05; const entier = onglet === 'Test', plat = ZONES[P.zone].style === 'cahier'; if (entier) { c.x = P.monde.mur.length / 24 * T / 2; c.y = 12 * T; } else if (demo.saute) { c.x = suivi.x; c.y = suivi.y; } else { c.x += (suivi.x - c.x) * k; c.y += (suivi.y - c.y) * k; }
  const gens = P.joueurs.filter(j => j.vivant).map((j, i) => { const n = P.joueurs.indexOf(j); demo.pas[n] += j.mv * dt * 13; return { id: j.id, x: j.x, y: j.y, dir: j.dir, pas: demo.pas[n], mv: j.mv, perso: j.perso, net: true, echelle: 1, chaud: 0, lampe: j.eq === 0, eff: j.eff, tenue: j.tenue, alpha: j.eff === 'invisible' ? .38 : 1, objet: j.eff === 'deguise' ? j.dg : -1, moi: false, nom: '', couleur: '#fff' }; });
  const vue = { menu: large ? [entier ? -.25 : -.2, entier ? .05 : .04] : [0, entier ? .24 : .2], entier, recul: large ? 420 : 470, angle: entier ? -Math.PI / 2 + Math.sin(t * .25) * .3 : demo.angle + t * .05, choc: 0, regle: '', m: P.monde, t, cible: c, vise: v, saute: demo.saute, oeil: null, chasse: false, gens, traces: [], effets: [], silhouettes: [], choses: lire(P.photo()).choses, mannequins: [], tout: true, reste: P.reste, total: 60, gardien: null, peur: 0, eff: '', fige: false, encre: [], main: null };
  $('scene3d').style.visibility = plat ? 'hidden' : ''; if (plat) dessinerCahier(ctx, L, Ht, dpr, vue, dessus); else dessiner3D(ctx, dpr, vue, dt); demo.saute = false;
}

let avantT = 0, attenteMenu = 1;
// La carte graphique a lâché (mémoire pleine, appli mise de côté) : on attend qu'elle revienne, sinon on relance la page.
let perdu = false; $('scene3d').addEventListener('webglcontextlost', e => { e.preventDefault(); perdu = true; garder(); dprMax = Math.max(1, dprMax - .5); setTimeout(() => { if (perdu && !document.hidden) location.reload(); }, 5000); });
$('scene3d').addEventListener('webglcontextrestored', () => setTimeout(() => { perdu = false; oublierPhotos(); taille(); }, 60));
function boucle(ms) {
  requestAnimationFrame(boucle); const brut = (ms - avantT) / 1000 || 0, dt = Math.min(.1, brut), t = ms / 1000; avantT = ms; if (perdu) return; lireCommandes(dt);
  // Si l'appareil peine, on dessine un peu moins fin plutôt que de saccader : en jeu, mais aussi pendant les films et au menu.
  if (brut < .25 && ecran !== 'feu') lent = lent * .97 + brut * .03; if (lent > (['jeu', 'histoire', 'fin'].includes(ecran) ? .026 : .034)) { if (dprMax > 1) { dprMax -= .5; lent = 0; taille(); } else { lent = 0; alleger(); } }
  if (partie) {
    entrees.set(monId, cmd); if (!(mode === 'solo' && debout.matches)) reste += dt; // Seul et téléphone debout : la partie attend.
    while (reste >= 1 / 60) { reste -= 1 / 60; cadrer(partie.monde.zone); for (const r of robots) entrees.set(r.id, r.jouer(partie, 1 / 60)); for (const j of partie.joueurs) { j.ax = j.x; j.ay = j.y; } partie.avancer(1 / 60, entrees); }
    if (mode === 'hote') tenirHote(ms); if (!partie) return; vue = lire(partie.photo());
  } else if (mode === 'invite') tenirInvite(ms);
  if (ecran === 'salon' || (ecran === 'perso' && avant === 'salon')) { if (ecran === 'salon') salonAJour(); if (vue && vue.phase !== 'attente' && vue.phase !== 'match') { va('jeu'); son.musique('partie'); } }
  const enJeu = vue && vue.phase !== 'attente' && ['jeu', 'fin', 'menuPause'].includes(ecran);
  if (grandAnime && $('grand').open) grandAnime(t);
  if (ecran === 'monFilm') { if (vue && vue.phase !== 'match' && vue.phase !== 'attente') { arreterFilm(); va('jeu'); son.musique('partie'); } else return dessinerMonFilm(t, dt); }
  if (ecran === 'histoire') return dessinerHistoire(t, dt); if (ecran === 'feu') return dessinerFeu(t); if (ecran === 'amis') return;
  if (!enJeu && pleinEcran) return; if (!enJeu && ecran === 'roue') return dessinerLaRoue(t, dt);
  if (!enJeu) { son.danger(0); // Derrière un menu, le décor se contente de quelques images par seconde.
    if (ecran === 'accueil' && ['Gongs', 'Skins', 'Boutique'].includes(onglet)) return; // Ces pages prennent tout l'écran.
    attenteMenu += dt; const casier = ecran === 'perso' || (onglet !== 'Test' && ['Skins', 'Boutique', 'Espace'].includes(fond)); if (attenteMenu < (ecran === 'accueil' ? 1 / 31 : casier && ecran === 'perso' ? .05 : .25)) return; $('scene3d').style.visibility = ''; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, toile.width, toile.height); if (carteVue && ecran === 'accueil') { const c = $('apercuCarte'), k = carteVue; if (k.fin && t > k.fin) carteVue = null; else { if (c.hidden) { const d = Math.min(2, dpr), r0 = Ht * .74; c.width = r0 * .62 * d; c.height = r0 * d; c.hidden = false; } carte(c.getContext('2d'), c.width, c.height, { nom: nomDe(), ban: k.ban, cin: k.cin, sur: k.sur ?? moi.sur }, portrait(moi.perso, false, moi.tenue), (t - k.t) % 5); } } if (!carteVue && !$('apercuCarte').hidden) $('apercuCarte').hidden = true; { const c = $('apercuRoue'), oui = roueVue && ecran === 'accueil'; if (oui) { if (c.hidden) { c.hidden = false; const d = Math.min(2, dpr); c.width = c.clientWidth * d; c.height = c.clientHeight * d; } dessinerRoue(c.getContext('2d'), c.width, c.height, roueVue.cases, (t - roueVue.t) * .8, styleCase); } else if (!c.hidden) c.hidden = true; } { const c = $('apercuPack'), oui = packVu && ecran === 'accueil' && fond === 'Boutique'; if (oui) { if (c.hidden) { c.hidden = false; const d = Math.min(2, dpr); c.width = c.clientWidth * d; c.height = c.clientHeight * d; } montrerPack(c.getContext('2d'), c.width, c.height, packVu.l, t - packVu.t); return attenteMenu = 0; } else if (!c.hidden) c.hidden = true; } if (casier) casier3D(t, fond === 'Boutique' && ecran !== 'perso' && dansVu('s') ? +dansVu('s').slice(1) : fond === 'Boutique' && ecran !== 'perso' && dansVu('t') ? (dansVu('t').slice(1) / HAB | 0) : moi.perso, fond === 'Boutique' && ecran !== 'perso' && (dansVu('t') || dansVu('s')) ? (dansVu('t') || 't0').slice(1) % HAB : moi.tenue, apercu, fond === 'Boutique' && ecran !== 'perso', fond === 'Espace' && ecran !== 'perso' ? 'espace' : ''); else fondJeu(t, attenteMenu); attenteMenu = 0; return; }
  if (vue.phase === 'match' && ecran !== 'fin') finMatch(); if (vue.phase !== 'match' && ecran === 'fin') { gala = null; son.couper(); va('jeu'); son.musique('partie'); }
  if (ecran === 'fin' && gala) return dessinerGala(t);
  dessinerPartie(t, dt);
}
$('histoire').addEventListener('click', () => { if (conte && !conte.joue) { conte.joue = true; $('histToucher').hidden = true; } }); $('histPasser').addEventListener('click', e => { e.stopPropagation(); finirHistoire(); }); $('revoirHistoire').addEventListener('click', () => { $('tiroir').close(); ouvrirHistoire(() => va('accueil')); conte.joue = true; $('histToucher').hidden = true; });
// Tant que l'animation du studio joue, le jeu attend derrière : rien ne s'ouvre dans son dos.
const apresStudio = f => { const a = globalThis.studio?.attend; if (a) a.push(f); else f(); };
if (preparer($('scene3d'))) { taille(); remplirMenus(); apresStudio(() => { premiereFois(); premierePasse = true; if (ecran === 'accueil') va('accueil'); }); } else { $('avis').textContent = 'Cet appareil ne sait pas afficher la 3D. Mets ton navigateur à jour.'; va('enligne'); }
requestAnimationFrame(boucle);
document.fonts?.ready.then(refaireSol); garder(); setTimeout(() => { if (amisPossibles() && (moi.amis.vu || moi.amis.l.length || moi.amis.attente.length)) amis.ouvrir(); montrerAmis(); }, 2500); // Tant qu'on n'a jamais ouvert « Mes amis », personne n'a notre code : le jeu ne se connecte à rien.
// Le bouton retour d'Android : il ferme la fenêtre ouverte, sinon il remonte d'un écran. Tuto, visite et nom sont obligatoires : il n'y fait rien.
brancherAppli({
  pause: son.dormir,
  retour() {
    if (tuto || etapeV >= 0 || ['bienvenue', 'nommer', 'histoire', 'feu'].includes(ecran)) return true; const d = [...document.querySelectorAll('dialog[open]')].at(-1); if (d) { d.close(); return true; }
    if (ecran === 'jeu') { $('pause').click(); return true; } if (ecran === 'menuPause') { $('reprendre').click(); return true; } if (ecran === 'accueil') { if (onglet === 'Jeu') return false; ouvrirOnglet('Jeu'); return true; }
    const b = document.querySelector(`#${ecran} [data-va=retour], #${ecran} [data-va=accueil]`); if (b) b.click(); else va('accueil'); return true;
  } });
// Changer d'appareil sans compte : la partie tient dans un texte. On le copie ici, on le colle là-bas.
{ const d = $('sauve'), T = $('sauveTexte'), avis = (t, bon) => { $('sauveAvis').textContent = t; $('sauveAvis').className = bon ? 'bon' : ''; }; let prete = null;
  const page = async colle => { prete = null; avis(''); T.value = ''; T.readOnly = !colle; $('sauveTitre').textContent = colle ? 'Reprendre une partie' : 'Copier ma partie'; $('sauveDit').textContent = colle ? 'Colle ici le texte copié sur ton autre appareil.' : 'Garde ce texte, puis colle-le sur ton autre appareil. Ne le donne à personne : il contient toute ta partie.'; for (const k of ['sauveCopier', 'sauveEnvoyer']) $(k).hidden = colle; $('sauveReprendre').hidden = !colle; $('sauveReprendre').textContent = 'Vérifier'; if (!d.open) d.showModal(); if (!colle) { garder(); T.value = await enTexte(); } };
  $('sauveSortir').addEventListener('click', () => page(false)); $('sauveEntrer').addEventListener('click', () => page(true)); $('bienvenueColler').addEventListener('click', () => page(true)); $('sauveFermer').addEventListener('click', () => d.close());
  $('sauveCopier').addEventListener('click', async () => { T.select(); let ok = false; try { await navigator.clipboard.writeText(T.value); ok = true; } catch { try { ok = document.execCommand('copy'); } catch { } } avis(ok ? 'Copié.' : 'Touche le texte, puis « Copier ».', ok); });
  $('sauveEnvoyer').addEventListener('click', async () => { try { if (!await partager({ titre: 'Ma partie de 12 heures pile', texte: T.value })) avis('Le partage ne marche pas ici. Utilise « Copier ».'); } catch { avis('Le partage ne marche pas ici. Utilise « Copier ».'); } });
  T.addEventListener('input', () => { if (prete) { prete = null; $('sauveReprendre').textContent = 'Vérifier'; } avis(''); });
  $('sauveReprendre').addEventListener('click', async () => {
    if (prete) { const g = prete; $('sauveReprendre').disabled = true; avis('On range tout, le jeu redémarre.', true); await remplacer(g); sansStudio(); return location.reload(); }
    const g = await depuisTexte(T.value); if (!g) { son.jouer('rate', .5); return avis('Ce texte ne va pas. Il en manque peut-être un bout : recopie-le en entier.'); }
    prete = g; $('sauveReprendre').textContent = 'Remplacer ma partie'; avis(`C’est la partie de ${nomPropre(String(g.nom || '')) || 'quelqu’un sans nom'}, avec ${Math.max(0, g.pieces | 0)} pièces. ${vuAide ? 'Celle de cet appareil sera effacée.' : ''}`, true);
  }); }
let veille; const garderAllume = async () => { try { if (!veille || veille.released) veille = await navigator.wakeLock?.request('screen'); } catch { } };
document.addEventListener('click', garderAllume);
apresStudio(() => { const c = new URLSearchParams(location.search).get('code'); if (c && /^[a-z]{4}$/i.test(c)) { $('code').value = c.toUpperCase(); $('avis').textContent = 'On t’attend ! Mets ton nom, puis touche « Rejoindre ».'; if (['bienvenue', 'nommer'].includes(ecran)) { apresTuto = 'enligne'; $('bienvenueInvite').hidden = false; } else va('enligne'); } });
globalThis.studio?.pret(!vuHistoire);
const sansStudio = () => { try { if (!globalThis.studio || studio.fini) sessionStorage.setItem('minuitpile-studio', '1'); } catch { } }; // Avant une relance automatique.
// Une nouvelle version est en ligne : l'appareil garde parfois l'ancienne en mémoire. On retélécharge tout, puis on relance. Site public seulement.
const VERSION = '1798662158';
{ let vue1 = false, enCoursMaj = false; const majLue = v => { try { if (v) sessionStorage.setItem('minuitpile-maj', v); return sessionStorage.getItem('minuitpile-maj'); } catch { return v || 'non'; } };
  const mettreAJour = async v => { if (enCoursMaj) return; enCoursMaj = true; garder(); majLue(v); const l = new Set([location.href.split('#')[0], ...performance.getEntriesByType('resource').map(r => r.name).filter(n => n.startsWith(location.origin) && /\.(js|css)(\?|$)/.test(n) && !/codes\.js\?|libs\//.test(n))]); await Promise.all([...l].map(u => fetch(u, { cache: 'reload' }).catch(() => { }))); sansStudio(); location.reload(); };
  const voirVersion = async () => { if (surClaude() || dansAppli() || document.hidden || enCoursMaj) return; let v; try { const r = await fetch('version.txt', { cache: 'no-store' }); if (!r.ok) return; v = (await r.text()).trim(); } catch { return; } const depart = !vue1; vue1 = true; if (!/^\d+$/.test(v) || +v <= +VERSION) return;
    if (depart && !partie && !lien && majLue() !== v) return mettreAJour(v); if (!partie && !lien && ecran === 'accueil') toast({ perso: moi.perso, tenue: moi.tenue }, 'Le jeu a été mis à jour.', ['Relancer', () => mettreAJour(v), 'oui'], ['Plus tard', () => { }]); };
  voirVersion(); setInterval(voirVersion, 180000); document.addEventListener('visibilitychange', () => setTimeout(voirVersion, 800)); }
// Accès pour les tests automatiques.
window.__mp = { get tuto() { return tuto; }, get souvenirs() { return souvenirs; }, get gala() { return gala; }, get conte() { return conte; }, get monde() { return monde; }, get vue() { return vue; }, get partie() { return partie; }, get ecran() { return ecran; }, get mode() { return mode; }, get lien() { return lien; }, vis: () => vis, cmd, vise, mesure, danger: son.niveauDanger, robots: () => robots };
