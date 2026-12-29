// Les défis du jour : une réserve de plus de mille, cinq par jour, les mêmes pour tout le monde. Un défi ne revient qu'une fois toute la réserve passée. Et les exploits, qui donnent des bannières.
import { hasardDuJour } from './boutique.js';
import { PERSOS } from './regles.js';
// Une ACTION (quoi compter), dans une CONDITION (où, avec qui, comment). effort : le nombre de manches qu'il faut à peu près, qui décide de la difficulté et des pièces.
const fois = n => n > 1 ? `${n} fois` : 'une fois', s = n => n > 1 ? 's' : '';
const ACTIONS = {
  manches: [[2, 3, 4, 5, 6, 8, 10], n => n, n => `Joue ${n} manches`],
  tenues: [[1, 2, 3, 4, 5], n => n * 3, n => n > 1 ? `Tiens jusqu’au bout ${n} fois` : 'Tiens jusqu’au bout d’une manche'],
  prises: [[2, 3, 4, 5, 6, 8, 10], n => n * 2, n => `Attrape ${n} joueurs`],
  gadgets: [[2, 3, 4, 5, 6, 8, 10], n => n * .8, n => `Ramasse ${n} gadgets`],
  pouvoirs: [[3, 5, 7, 9, 12, 15], n => n * .7, n => `Utilise ton pouvoir ${n} fois`],
  bruits: [[3, 5, 7, 9, 12, 15, 20], n => n * .6, n => `Fais ${n} bruits`],
  risques: [[1, 2, 3, 4, 6], n => n * 1.8, n => `Réussis ${n} bruit${s(n)} à 4 points`],
  calme: [[1, 2, 3], n => n * 4, n => `Tiens ${n > 1 ? n + ' manches' : 'une manche'} sans utiliser ton pouvoir`],
  leger: [[1, 2, 3], n => n * 4, n => `Tiens ${n > 1 ? n + ' manches' : 'une manche'} sans ramasser de gadget`],
  bruyant: [[1, 2, 3], n => n * 4, n => `Tiens ${n > 1 ? n + ' manches' : 'une manche'} en faisant au moins 2 bruits`],
  meubles: [[1, 2, 3, 4, 6], n => n * 1.6, n => `En fantôme, déplace ${n > 1 ? n + ' meubles' : 'un meuble'}`],
  doubles: [[1, 2], n => n * 8, n => `Chasseur : attrape 2 joueurs dans une manche${n > 1 ? `, ${n} fois` : ''}`],
  triples: [[1], n => n * 12, () => 'Chasseur : attrape 3 joueurs dans une manche'],
  points: [[20, 30, 40, 50, 60, 80, 100], n => n / 8, n => `Gagne ${n} points`] };
// Trois familles de maps, par leur nom.
export const FAMILLES = { dehors: ['La fête foraine', 'Le vieux port', 'La patinoire', 'La petite planète', 'Sous la mer', 'La forêt thermique', 'Le labyrinthe'], etrange: ['Le cahier', 'Le rêve', 'Le film muet', 'Dans le tableau', 'La borne', 'La maison de poupée', 'Le bal des mannequins'], dedans: ['La brocante', 'Le muséum', 'Le supermarché', 'Le train de nuit', 'L’heure de colle', 'L’hôtel Sans Retour', 'L’usine à bonbons'] };
// facteur : à quel point la condition rallonge le défi. genre : jamais deux du même genre le même jour.
const CONDITIONS = [
  { cle: '', texte: '', facteur: 1, genre: '' },
  { cle: 'dehors', texte: 'sur une map en plein air', facteur: 2.4, genre: 'map' }, { cle: 'etrange', texte: 'sur une map étrange', facteur: 2.4, genre: 'map' }, { cle: 'dedans', texte: 'sur une map à l’intérieur', facteur: 2.4, genre: 'map' },
  { cle: 'horloge', texte: 'en mode Horloge', facteur: 1.1, genre: 'mode' }, { cle: 'habille', texte: 'avec une tenue', facteur: 1, genre: 'habit' }, { cle: 'expert', texte: 'contre des robots Experts', facteur: 1.3, genre: 'niveau' },
  { cle: 'partie', texte: 'en une seule partie', facteur: 1.2, genre: 'partie' }, { cle: 'ami', texte: 'avec un ami', facteur: 1.2, genre: 'ami' },
  ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => ({ cle: 's' + i, texte: `avec ${PERSOS[i].nom}`, facteur: 1, genre: 'skin' }))]; // Les huit skins que tout le monde a. Un seul skin demandé par jour.
const arrondi = e => Math.max(30, Math.min(120, Math.round((24 + e * 4.6) / 5) * 5));
const faire = (quoi, si, n, nom, effort, genre) => ({ quoi, si, n, nom, genre, p: arrondi(effort), x: 0, d: effort <= 5 ? 0 : effort <= 11 ? 1 : 2 });
const seul = (quoi, l, e, nom) => l.map(n => faire(quoi, '', n, nom(n), e(n), quoi));
export const DEFIS = [
  ...CONDITIONS.flatMap(c => Object.entries(ACTIONS).flatMap(([quoi, [l, e, nom]]) => l.map(n => {
    const effort = e(n) * c.facteur; if (effort > 25 || (c.cle === 'partie' && e(n) > 5.5) || (c.cle === 'partie' && (quoi === 'manches' || n < 2)) || (c.cle === 'ami' && !(['manches', 'tenues', 'prises'].includes(quoi) && n < 4)) || (c.cle === 'horloge' && ['calme', 'leger', 'bruyant', 'meubles'].includes(quoi) && n > 2)) return null;
    return faire(quoi, c.cle, n, `${nom(n)}${c.texte ? ' ' + c.texte : ''}`, effort, c.genre); }).filter(Boolean))),
  ...seul('parties', [1, 2, 3, 4], n => n * 6, n => n > 1 ? `Va au bout de ${n} parties` : 'Va au bout d’une partie'), ...seul('premier', [1, 2], n => n * 12, n => n > 1 ? `Finis premier de ${n} parties` : 'Finis premier d’une partie'), ...seul('podium', [1, 2, 3], n => n * 8, n => n > 1 ? `Finis ${n} fois dans les trois premiers` : 'Finis une partie dans les trois premiers'),
  ...seul('zones', [3, 4, 5, 6, 8, 10], n => n * 1.3, n => `Joue sur ${n} maps différentes`), ...seul('persos', [2, 3], n => n * 6, n => `Joue avec ${n} skins différents`), ...seul('rafle', [1], () => 16, () => 'Chasseur : trouve tout le monde dans une manche'), ...seul('serie', [2, 3, 4], n => n * 5, n => `Tiens ${n} manches de suite sans être trouvé`), ...seul('roue', [1], () => 1, () => 'Fais tourner la roue'), ...seul('peur', [1, 2, 3], n => n * 4, n => `Joue ${n > 1 ? n + ' manches' : 'une manche'} sur une map qui fait peur`)];
export const DEFIS_PAR_JOUR = 5, BONUS_DEFIS = { p: 100, x: 0 };
// Le calendrier : on vide toute la réserve avant qu'un défi revienne. Chaque jour un facile, deux moyens, un corsé et un au choix, tous différents, et rien qui ressemble aux deux semaines d'avant.
let calendrier = null;
export function planning() {
  if (calendrier) return calendrier; const h = hasardDuJour(20261230), reste = DEFIS.map((d, i) => [h(), i]).sort((a, b) => a[0] - b[0]).map(q => q[1]), dernier = new Map(), jours = [];
  for (let j = 0; reste.length >= DEFIS_PAR_JOUR; j++) {
    const l = [], hier = jours[j - 1]?.map(i => DEFIS[i].quoi) || [];
    for (const niveau of [2, 1, 1, 0, -1]) {
      let mieux = -1, note = -1e9; for (let r = 0; r < reste.length; r++) { const d = DEFIS[reste[r]], vieux = j - (dernier.get(d.quoi + d.si) ?? -99); let n = 0; if (niveau >= 0 && d.d !== niveau) n -= 40; if (l.some(i => DEFIS[i].quoi === d.quoi)) n -= 200; if (d.genre && l.some(i => DEFIS[i].genre === d.genre && (d.genre !== 'skin' || DEFIS[i].si !== d.si))) n -= 100; if (d.genre === 'skin' && l.filter(i => DEFIS[i].genre === 'skin').length > 2) n -= 30; if (d.genre === 'ami' && j - (dernier.get('ami') ?? -99) < 12) n -= 70; if (!d.si && l.filter(i => !DEFIS[i].si).length > 1) n -= 20; if (vieux < 14) n -= 60 - vieux; if (hier.includes(d.quoi)) n -= 10; if (n > note) { note = n; mieux = r; if (!n) break; } }
      const i = reste.splice(mieux, 1)[0]; l.push(i); dernier.set(DEFIS[i].quoi + DEFIS[i].si, j); if (DEFIS[i].si === 'ami') dernier.set('ami', j);
    }
    jours.push(l.sort((a, b) => DEFIS[a].p - DEFIS[b].p));
  }
  return calendrier = jours;
}
export const defisDuJour = jour => { const c = planning(); return c[(jour % c.length + c.length) % c.length]; };
// Les exploits se gagnent une fois, pour toujours. stat : dans moi.stats. ban : la bannière offerte (voir presentation.js).
export const EXPLOITS = [
  { stat: 'manches', n: 10, nom: 'Jouer 10 manches', ban: 12 }, { stat: 'tenues', n: 10, nom: 'Jamais trouvé 10 fois', ban: 13 }, { stat: 'prises', n: 25, nom: 'Attraper 25 joueurs', ban: 14 },
  { stat: 'parties', n: 10, nom: 'Finir 10 parties', ban: 15 }, { stat: 'defis', n: 15, nom: 'Réussir 15 défis', ban: 16 }, { stat: 'manches', n: 200, nom: 'Jouer 200 manches', ban: 17 }];
