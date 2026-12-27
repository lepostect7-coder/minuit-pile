// Les défis du jour : cinq par jour, les mêmes pour tout le monde, tirés de la date. Et les exploits, qui donnent des bannières.
import { hasardDuJour } from './boutique.js';
// quoi : ce qu'on compte (voir compterDefi dans main.js). n : combien. p : pièces. x : XP pour le Pass, à zéro : l'XP ne vient que des parties, sinon le niveau 100 arriverait bien avant 20 jours. d : 0 facile, 1 moyen, 2 corsé.
const D = (quoi, n, nom, p, x, d) => ({ quoi, n, nom, p, x, d });
export const DEFIS = [
  D('manches', 3, 'Joue 3 manches', 30, 0, 0), D('manches', 6, 'Joue 6 manches', 50, 0, 1), D('manches', 12, 'Joue 12 manches', 90, 0, 2),
  D('parties', 1, 'Va au bout d’une partie', 40, 0, 0), D('parties', 3, 'Va au bout de 3 parties', 100, 0, 2),
  D('tenues', 1, 'Ne te fais pas trouver une fois', 30, 0, 0), D('tenues', 3, 'Ne te fais pas trouver 3 fois', 60, 0, 1), D('tenues', 5, 'Ne te fais pas trouver 5 fois', 100, 0, 2),
  D('prises', 2, 'Attrape 2 joueurs', 40, 0, 0), D('prises', 5, 'Attrape 5 joueurs', 70, 0, 1), D('prises', 10, 'Attrape 10 joueurs', 110, 0, 2),
  D('rafle', 1, 'Chasseur : trouve tout le monde dans une manche', 90, 0, 2),
  D('gadgets', 3, 'Ramasse 3 gadgets', 30, 0, 0), D('gadgets', 8, 'Ramasse 8 gadgets', 60, 0, 1),
  D('pouvoirs', 4, 'Utilise 4 fois ton pouvoir', 30, 0, 0), D('pouvoirs', 12, 'Utilise 12 fois ton pouvoir', 70, 0, 1),
  D('roue', 1, 'Fais tourner la roue', 30, 0, 1),
  D('premier', 1, 'Finis premier d’une partie', 80, 0, 1), D('premier', 2, 'Finis premier de 2 parties', 120, 0, 2),
  D('zones', 4, 'Joue sur 4 maps différentes', 40, 0, 1), D('zones', 8, 'Joue sur 8 maps différentes', 90, 0, 2),
  D('peur', 1, 'Joue une manche sur une map qui fait peur', 50, 0, 1), D('peurtenue', 1, 'Reste caché jusqu’au bout sur une map qui fait peur', 100, 0, 2),
  D('expert', 1, 'Ne te fais pas trouver contre des robots Experts ou pires', 90, 0, 2),
  D('amis', 1, 'Joue une manche avec un ami', 50, 0, 1),
  D('habille', 3, 'Joue 3 manches avec une tenue', 30, 0, 0), D('perso', 2, 'Joue avec 2 skins différents', 40, 0, 1),
  D('immobile', 1, 'Survis à une manche sans aucun gadget en poche', 60, 0, 1), D('serie', 2, 'Pas trouvé 2 fois de suite', 80, 0, 2),
];
export const DEFIS_PAR_JOUR = 5, BONUS_DEFIS = { p: 100, x: 0 };
// Un facile, deux moyens, un corsé, et un au hasard. Jamais deux fois le même sujet, et rien de la veille.
export function defisDuJour(jour) {
  let l = [];
  for (let j = Math.max(0, jour - 40); j <= jour; j++) {
    const h = hasardDuJour(15485863 + j * 31), hier = l, m = DEFIS.map((d, i) => [h(), i]).sort((a, b) => a[0] - b[0]).map(q => q[1]).filter(i => !hier.includes(i)); l = [];
    for (const niveau of [0, 1, 1, 2, -1]) { const i = m.find(i => !l.includes(i) && (niveau < 0 || DEFIS[i].d === niveau) && !l.some(k => DEFIS[k].quoi === DEFIS[i].quoi)); if (i !== undefined) l.push(i); }
  }
  return l.sort((a, b) => DEFIS[a].p - DEFIS[b].p);
}
// Les exploits se gagnent une fois, pour toujours. stat : dans moi.stats. ban : la bannière offerte (voir presentation.js).
export const EXPLOITS = [
  { stat: 'manches', n: 10, nom: 'Jouer 10 manches', ban: 12 }, { stat: 'tenues', n: 10, nom: 'Jamais trouvé 10 fois', ban: 13 }, { stat: 'prises', n: 25, nom: 'Attraper 25 joueurs', ban: 14 },
  { stat: 'parties', n: 10, nom: 'Finir 10 parties', ban: 15 }, { stat: 'defis', n: 15, nom: 'Réussir 15 défis', ban: 16 }, { stat: 'manches', n: 200, nom: 'Jouer 200 manches', ban: 17 }];
