// Le ralenti d'une capture : on garde les deux dernières secondes, on les rejoue lentement, et on se moque gentiment.
import { OBJETS, rayon, voit } from './monde.js';
export const CHOC = 3; // Le moment où ça touche, dans les cinq secondes du ralenti.
const RECUL = 1.5; let film = [];
export const oublier = () => { film = []; };
// Pour le film de la partie : garder une copie de ces deux secondes, et les rejouer plus tard.
export const copierFilm = () => film.slice();
export const avecFilm = (f, fait) => { const av = film; film = f; try { return fait(); } finally { film = av; } };
export function noter(t, joueurs, vis) {
  const j = new Map(); for (const q of joueurs) { const v = vis.get(q.id); if (v && q.vivant) j.set(q.id, { x: v.x, y: v.y, dir: v.dir, pas: v.pas, mv: v.mv, eff: q.eff, dg: q.dg }); }
  film.push({ t, j }); while (film.length && t - film[0].t > 2.4) film.shift();
}
// Où était ce joueur, quand il restait « avant » secondes ?
function ou(id, avant) {
  if (!film.length) return null; const T = film.at(-1).t - avant; let i = film.length - 1; while (i > 0 && film[i].t > T) i--;
  const a = film[i].j.get(id), b = film[Math.min(i + 1, film.length - 1)].j.get(id) || a; if (!a) return b || null; const d = (film[i + 1]?.t ?? film[i].t + 1) - film[i].t, k = Math.max(0, Math.min(1, (T - film[i].t) / (d || 1))), m = Math.hypot(b.x - a.x, b.y - a.y) > 90 ? 0 : 1;
  return { ...a, x: a.x + (b.x - a.x) * k * m, y: a.y + (b.y - a.y) * k * m, pas: a.pas + (b.pas - a.pas) * k, dir: a.dir + Math.atan2(Math.sin(b.dir - a.dir), Math.cos(b.dir - a.dir)) * k };
}
// u : secondes depuis le début du ralenti. Plus on approche du choc, plus c'est lent.
export function moment(id, u) { const k = Math.min(1, u / CHOC); return ou(id, RECUL * (1 - k) ** 1.7); }
// La caméra se met là où on voit les deux, de côté si possible, sans mur ni gros meuble entre elle et eux.
export function cadrage(m, a, b) {
  const points = [[b, 90], [a, 60], [moment(b.id, 0), 70], [moment(b.id, 1.6), 60], [moment(a.id, 1.6), 40]].filter(q => q[0]); const s = Math.min(150, Math.hypot(a.x - b.x, a.y - b.y)), L = Math.atan2(b.y - a.y, b.x - a.x), x = b.x + (a.x - b.x) * .42, y = b.y + (a.y - b.y) * .42, veut = 135 + s * .7; let mieux = -1e9, choix = { a: L + 1.5, d: 90 };
  for (let i = 0; i < 32; i++) { const q = i * Math.PI / 16, d = Math.min(veut, rayon(m, x, y, q + Math.PI, veut + 20) - 16), X = x - Math.cos(q) * d, Y = y - Math.sin(q) * d, cote = Math.abs(Math.sin(q - L)); if (d < 40) continue;
    const px = -Math.sin(q) * 15, py = Math.cos(q) * 15, note = d + points.reduce((n, [p, v]) => n + (voit(m, X, Y, p.x, p.y) ? v * .5 : 0) + (voit(m, X + px, Y + py, p.x + px, p.y + py) ? v * .4 : 0) + (voit(m, X - px, Y - py, p.x - px, p.y - py) ? v * .4 : 0), 0) + cote * 130 - m.objets.filter(o => !o.haut && Math.hypot(o.x - (x + X) / 2, o.y - (y + Y) / 2) < d * .42).length * 9; if (note > mieux) { mieux = note; choix = { a: q, d }; } }
  return choix;
}
const TRAHI = { plante: 'Trahi par une plante', chaise: 'La chaise n’a rien pu faire', lampe: 'Caché derrière une lampe. Allumée.', vase: 'Un vase ne cache pas une oreille', caisse: 'Mal emballé', gramophone: 'Balancé par un gramophone', ours: 'L’ours a parlé', parapluies: 'Un parapluie, c’est contre la pluie', cheval: 'Le cheval est parti sans lui', ballons: 'Les ballons ont tout vu', popcorn: 'Mort de faim', tonneau: 'Le fond du tonneau', buste: 'Le buste avait une meilleure pose', crane: 'Il aurait dû se servir de sa tête', cactus: 'Caché contre un cactus. Aïe.', caddie: 'Passage en caisse', conserves: 'Mis en boîte', valise: 'Départ annulé', poubelle: 'Sorti les poubelles', champignon: 'Un champignon, c’est petit', buisson: 'Le buisson éternuait', pupitre: 'Au tableau !', squelette: 'Le squelette faisait moins de bruit', cartable: 'Zéro de conduite', chandelier: 'Éclairé à la bougie', balai: 'Balayé', theiere: 'L’heure du thé', poire: 'Pris pour une poire', bouee: 'Même la bouée a coulé', mouette: 'La mouette rigole encore', sablier: 'Plus de sable, plus de temps', engrenage: 'Pris dans l’engrenage', clochette: 'Il s’est fait sonner les cloches', transat: 'Fin des vacances', telescope: 'Repéré à l’œil nu', lanterneau: 'Lui, une lumière ? Pas ce soir', meteorite: 'Tombé de haut' };
// Le titre dépend de ce qui s'est vraiment passé. n : le même nombre donne le même titre partout.
export function titre(vue, m, a, b, n) {
  const l = [], reste = vue.reste, duree = 60 - reste, avant = ou(b.id, .12) || b, proche = m.objets.filter(o => !o.haut).map(o => [Math.hypot(o.x - avant.x, o.y - avant.y), o.t]).sort((x, y) => x[0] - y[0])[0], choix = q => q[Math.abs(n) % q.length];
  if (vue.treize) return choix(['L’arroseur arrosé', 'La roue tourne', 'Et là, il a moins rigolé', 'Treize, ça porte malheur']);
  if (reste < 6) return choix([`À ${Math.max(1, Math.ceil(reste))} seconde${reste > 1 ? 's' : ''} de minuit. Aïe.`, 'Si près du bol de soupe', 'Il avait déjà préparé son discours']);
  if (avant.eff === 'deguise') return choix(['Un meuble qui transpire', `« Je suis ${['rideau', 'vitrine', 'ours'].includes(OBJETS[avant.dg]) ? 'un objet' : 'un meuble'}, je vous jure »`, 'Très bon déguisement. Mauvais acteur.']);
  if (avant.eff === 'invisible') return choix(['Invisible, mais pas silencieux', 'On ne le voyait pas. On l’a senti.']);
  if (avant.eff === 'rikiki') return 'Petit, mais pas assez';
  if (duree < 6) return choix(['Record battu. Le mauvais.', 'Il n’a pas eu le temps d’avoir peur', 'Ça valait bien douze secondes de cachette']);
  if (proche && proche[0] < 64 && TRAHI[proche[1]] && n % 4) return TRAHI[proche[1]];
  if ((avant.mv || 0) < .15) return choix(['Immobile. Comme une cible.', 'Il pensait à autre chose', 'Quelqu’un dormait', 'Il a dit : « Il me verra jamais »']);
  if (Math.abs(Math.atan2(Math.sin(avant.dir - Math.atan2(a.y - b.y, a.x - b.x)), Math.cos(avant.dir - Math.atan2(a.y - b.y, a.x - b.x)))) < .9) return choix(['Il a couru. Vers le chasseur.', 'Demi-tour conseillé', 'Bonjour ! Au revoir !']);
  return choix(['Il courait vite. L’autre aussi.', 'Presque. Non, même pas.', 'Trois pas de trop', 'Ses lacets témoigneront', 'La lampe a gagné', 'Plan A : raté. Il n’y avait pas de plan B.']);
}
