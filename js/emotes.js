// Les emotes d'après-manche. La première est offerte à tout le monde, les autres s'achètent avec les pièces du jeu.
// Pour en ajouter une : une ligne dans EMOTES, un geste au même rang dans GESTES.
import { apresSaison } from './saison.js';
export const GAIN = 40, MANCHES_MINI = 3, DUREE = 4;
// son : un fichier du dossier sons/, fourni par Iwan. geste : son rang dans GESTES. prix 0 : offerte à tout le monde. duree : en secondes. boucle : le son tourne tant que l'emote dure.
// libre : on sait d'où vient le son et on a le droit de le mettre sur le site public. Sinon il ne sort que sur la page de test privée (et public.sh ne le copie pas).
// premier : la plus rare, les robots ne l'ont jamais. Seize emotes au plus. Jamais dans les packs ni la roue.
export const EMOTES = [
  { nom: 'Ouin ouin', prix: 0, geste: 3, son: 'pleure', libre: 1, texte: 'Un gros chagrin. Sans aucune raison, tu viens de gagner.' },
  { nom: 'Bravo', prix: 0, geste: 6, son: 'bravo', libre: 1, duree: 4.6, texte: 'Tu t’applaudis. Il faut bien que quelqu’un le fasse.' },
  { nom: 'Plongée', prix: 120, geste: 2, son: 'plongee', libre: 1, duree: 5.6, texte: 'Masque, tuba, et tout droit au fond.' },
  { nom: 'Six-sept', prix: 120, geste: 1, son: 'sixsept', libre: 1, duree: 5.58, boucle: 1, texte: 'Personne ne sait pourquoi. Tout le monde le fait.' },
  { nom: 'Va pleurer !', prix: 200, geste: 10, son: 'vapleurer', libre: 1, duree: 6.6, texte: 'Elle est petite, elle est en colère, et c’est contre toi.' },
  { nom: 'Choqué', prix: 2000, geste: 11, son: 'choque', libre: 1, duree: 11.1, boucle: 1, premier: 1, texte: 'Tu deviens en or et le ciel vient te chercher. Personne ne regardera les autres.' },
  { nom: 'Sieste', prix: 120, geste: 12, son: 'sieste', libre: 1, duree: 6.4, texte: 'Gagner, ça fatigue. Regarder les autres perdre aussi.' },
  { nom: 'Fou rire', prix: 150, geste: 4, son: 'fourire', libre: 1, texte: 'Il rit de toi. Avec toi, si tu insistes.' },
  { nom: 'Prout', prix: 150, geste: 13, son: 'prout', libre: 1, duree: 4.4, texte: 'C’était pas lui. C’est ce qu’il dit.' },
  { nom: 'Statue', prix: 250, geste: 14, son: 'statue', libre: 1, duree: 4.6, texte: 'Un monument à ta gloire. Les pigeons sont fournis.' },
  { nom: 'Solo de guitare', prix: 300, geste: 15, son: 'guitare', libre: 1, duree: 5, texte: 'Personne n’a demandé. Il joue quand même.' },
  { nom: 'Bombe', prix: 800, geste: 16, son: 'bombe', libre: 1, duree: 6.2, texte: '3, 2, 1. Il aurait dû descendre à 2.' },
  { nom: 'Mauvais sort', prix: 1000, geste: 17, son: 'sort', libre: 1, duree: 4.7, texte: 'Un sorcier l’a visé. Il voit tout plus grand maintenant.' },
  { nom: 'Tapis rouge', prix: 1500, geste: 18, son: 'tapis', libre: 1, duree: 6, texte: 'Pas d’autographe, pas de question, pas par là.' },
  // Le Pass, saison 1 : en boutique une fois la saison finie. prix null : pas en vente.
  { nom: 'Toupie', s: 1, prix: apresSaison(1, 600), geste: 19, son: 'toupie', libre: 1, duree: 6, texte: 'Il tourne, il décolle, il regrette.' },
  { nom: 'Chant de lune', s: 1, prix: apresSaison(1, 1200), geste: 20, son: 'lune', libre: 1, duree: 6.4, texte: 'Il chante à la lune. Le voisin, lui, voudrait dormir.' },
];
export const PREMIERE = EMOTES.findIndex(e => e.premier), dureeDe = i => EMOTES[i]?.duree || DUREE;
const TAU9 = Math.PI * 2 / 9, { sin, cos, abs, min, max, floor, PI } = Math, doux = k => { k = max(0, min(1, k)); return k * k * (3 - 2 * k); };
const env = (k, a = .25, b = .25, D = DUREE) => doux(k / a) * doux((D - k) / b), part = x => x - floor(x), saute = (p, s) => s * (p < .2 ? 1.25 * doux(p / .2) : p < .32 ? 1.25 - .25 * (p - .2) / .12 : 1);
// Chaque geste règle : m, où vont les deux mains (gauche de l'écran, puis droite) ; j, les jambes ; x y z rx ry rz, le corps ; h l, sa taille ; br, le buste.
// fx : ce qui apparaît autour, [quoi, x, y, z, taille, rotation, opacité]. Un quoi qui commence par « : » est un mot. fb : pareil, mais accroché au buste.
const GESTES = [
  // Bye bye : grand signe du bras, et le mot qui saute.
  k => { const v = sin(k * 9), p = part(k / 1.3), g = floor(k / 1.3) % 2; return { m: [[-13, 15, 9], [24 + v * 8, 52 - abs(v) * 3, 11]], rz: -.1 + v * .05, ry: -.12, br: [0, 0, -.07], y: abs(v) * 1.5, fx: p < .85 ? [[':BYE', g ? 24 : -22, 63 + p * 9, 12, saute(p, 15), g ? -.15 : .15, 1 - doux((p - .6) / .25)]] : [] }; },
  // Six-sept : les deux mains pèsent le pour et le contre, le chiffre grossit du côté qui monte.
  // Le son dit « six » de 0,05 à 0,62 s et « sept » de 0,80 à 1,45 s, puis recommence toutes les 1,86 s.
  (k, D) => { const q = k % 1.86, v = doux((q + .06) / .14) * doux((.76 - q) / .14) - doux((q - .7) / .14) * doux((1.72 - q) / .2), e = env(k, .25, .25, D); return { m: [[-17, 25 + v * 13, 17], [17, 25 - v * 13, 17]], rz: v * .17, br: [0, 0, v * .1], y: abs(v) * 5, j: [v * .45, -v * .45], fx: [[':6', -27, 40 + v * 15, 18, (15 + v * 7) * e, .1 + v * .2], [':7', 27, 40 - v * 15, 18, (15 - v * 7) * e, -.1 + v * .2]] }; },
  // Plongée : masque, tuba, nez bouché. Il coule dans une flaque et ressort d'un bond.
  k => {
    k *= DUREE / dureeDe(2); const sous = doux((k - .5) / 1.35) * (1 - doux((k - 2.75) / .28)), bond = k > 2.9 && k < 3.5 ? sin((k - 2.9) / .6 * PI) * 15 : 0, e = env(k, .3, .3), fx = [['flaque', 0, 1.1, 0, 27 * e * (1 + sin(k * 7) * .04)]];
    if (k > .7 && k < 2.9) for (let i = 0; i < 6; i++) { const p = part(k * .8 + i / 6); fx.push(['bulle', sin(i * 2.4 + k * 3) * 13, 2 + p * 48, 14 + cos(i * 1.7) * 6, (1.6 + i % 3) * (1 - doux((p - .85) / .15))]); }
    if (k > 2.8 && k < 3.6) for (let i = 0; i < 12; i++) { const p = (k - 2.8) / .8, q = i * PI / 6; fx.push(['larme', sin(q) * (12 + p * 34), 4 + p * 62 - p * p * 70, cos(q) * (12 + p * 22), 2.6 * (1 - p * .5)]); }
    return { m: [[-1, 34, 19], [14 + sin(k * 11) * 7, 62, 5]], y: -52 * sous + bond, ry: sin(k * 5) * .22, rz: sin(k * 8) * .09, fx, fb: [['masque', 0, 0, 0, e]] };
  },
  // Ouin ouin : il se frotte les yeux, les larmes partent en fontaine et la flaque grandit.
  k => {
    const v = sin(k * 21), e = env(k, .3, .3), fx = [['flaque', 0, 1.1, 5, (8 + min(1, k / 3) * 25) * e]], cri = [0, 1.2, 2.2, 3.3].filter(q => k >= q), n2 = cri.length, p2 = k - (cri.at(-1) || 0), fort = .45 + .55 * max(0, 1 - p2 / .7);
    if (k > .2) for (const s of [-1, 1]) for (let i = 0; i < 10; i++) { const p = part(k * 1.35 + i / 10 + (s > 0 ? .05 : 0)); if (k - .2 < p / 1.35) continue; fx.push(['larme', s * (8 + p * 25), 40 + p * 34 - p * p * 72, 15 + p * 5, (2.9 - p * .8) * e]); }
    if (p2 < .8) fx.push([':OUIN', n2 % 2 ? 23 : -23, 66 + p2 * 5, 10, saute(p2, n2 === 1 ? 16 : 13), n2 % 2 ? -.18 : .18, 1 - doux((p2 - .55) / .25)]);
    return { m: [[-6.5 + v * 1.8, 38 + v, 15], [6.5 + v * 1.8, 38 - v, 15]], rz: sin(k * 4.2) * .13, y: abs(sin(k * 10)) * 2.4 * fort, h: 1 - abs(sin(k * 10)) * .07 * fort, l: 1 + abs(sin(k * 10)) * .04, br: [-.24 * fort + .08 + sin(k * 10) * .07, 0, 0], fx, fb: [['dort', 0, 0, 0, 1]] };
  },
  // Mort de rire : il montre du doigt, puis s'écroule sur le côté et tape des pieds.
  k => {
    const c = doux((k - 1.35) / .3) * doux((DUREE - k) / .35), v = sin(k * 27), fx = [];
    for (let i = 0; i < 4; i++) { const p = part(k * .95 + i / 4), n = floor(k * .95 + i / 4) * 4 + i; if (k < .1 + (1 - i / 4) * .2) continue; fx.push([':HA', (n * 37 % 11 - 5) * 5.6, 44 + (1 - c) * 14 + p * 24, 16, saute(p, 10 + n % 3 * 2.5), (n % 5 - 2) * .14, 1 - doux((p - .6) / .4)]); }
    if (c > .5) for (const s of [0, 1]) { const p = part(k * 1.8 + s * .5); fx.push(['larme', 15 + p * 7 + s * 5, 24 + p * 14 - p * p * 34, 17, 2.1]); }
    const f = abs(sin(k * 13)); return { m: c > .5 ? [[-7, 20 + v, 16], [9 + f * 9, 26, 15]] : [[-6, 17 + v, 16], [9, 33 + v * 1.5, 29]], x: -23 * c, y: 13 * c + abs(v) * (1.5 + c), rz: -PI / 2 * c + v * .05, rx: -.1 * c, br: c > .5 ? [0, 0, v * .05] : [.12 + v * .07, 0, 0], j: [sin(k * 19) * 1.05 * c, -sin(k * 19) * 1.05 * c], fx, fb: k > .15 ? [['rit', 0, 0, 0, 1]] : [] };
  },
  // Trop facile : il bâille, s'assoit et dort. La bulle éclate, il se réveille.
  k => {
    const as = doux((k - .65) / .35) * doux((DUREE - k) / .3), dort = k > 1 && k < 3.45, s = sin(k * 3.6), fx = [], fb = [];
    if (dort || (k > .15 && k < .8)) fb.push(['dort', 0, 0, 0, 1]); if (dort) { for (let i = 0; i < 3; i++) { const p = part(k * .5 + i / 3); fx.push([':Z', 13 + p * 17 + sin(p * 7) * 3, 46 + p * 27, 12, 7 + p * 10, -.2 + sin(p * 6) * .2, 1 - doux((p - .7) / .3)]); } fb.push(['bulle', 6, 33, 19, (4.2 + s * 2.6) * doux((k - 1) / .4)]); }
    if (k >= 3.45 && k < 3.75) fx.push(['eclat', 7, 31, 22, 24], [':POP', 20, 52, 18, saute((k - 3.45) / .3, 12), -.15]);
    const ba = env(k, .2, 9) * (1 - doux((k - .75) / .25)); return { m: k < .85 ? [[-20, 46 + ba * 10, 4], [3, 34, 17]] : k < 3.45 ? [[-10, 12, 14], [10, 12, 14]] : [[-18, 50, 6], [18, 50, 6]], y: -7 * as + (k > 3.45 ? sin((k - 3.45) / .55 * PI) * 9 : 0), j: [-1.45 * as, -1.45 * as], br: [k < .85 ? -.2 * ba : dort ? .2 + s * .08 : 0, 0, dort ? .16 + s * .03 : 0], fx, fb };
  },
  // Bravo : les mains se touchent pour de vrai, avec un éclat à chaque coup.
  k => {
    const T = .56, p = part(k / T), n = floor(k / T), o = p < .55 ? 1 + 15 * sin(p / .55 * PI) : 1, fx = [], choc = p >= .55 && p < .95; // o : distance des mains au milieu
    if (choc) { const q = (p - .55) / .4; fx.push(['eclat', 0, 31, 27, 13 + q * 20, n * .5, 1 - q]); fx.push([':CLAP', n % 2 ? 21 : -21, 53 + q * 4, 16, saute(q * .6, 12.5), n % 2 ? -.18 : .18, 1 - doux((q - .6) / .4)]); }
    return { m: [[-1.8 - o, 30, 21 - o * .25], [1.8 + o, 30, 21 - o * .25]], br: [choc ? .1 : -.03, 0, .06], ry: .1, rz: .03, h: choc ? .965 : 1, fx };
  },
  // Popotin : demi-tour, penché en avant, et ça remue. Il se retourne pour vérifier qu'on regarde.
  k => {
    const e = env(k, .3, .3), v = sin(k * 12), p = part(k * 1.1), n = floor(k * 1.1), re = k > 2 && k < 2.7 ? sin((k - 2) / .7 * PI) : 0;
    return { m: [[-14, 14, 9], [14, 14, 9]], ry: (PI + v * .5 * (1 - re) - re * .9) * e, x: v * 7 * e * (1 - re), y: abs(v) * 5 * e, rx: -.2 * e, rz: -v * .15 * e, br: [.3 * e, 0, 0], j: [v * .3, -v * .3], fx: p < .85 && k > .3 ? [[':NA', n % 2 ? 25 : -25, 50 + p * 17, 14, saute(p, 14), n % 2 ? -.2 : .2, 1 - doux((p - .55) / .3)]] : [], queue: 14 };
  },
  // Poussière : trois coups sur une épaule, trois sur l'autre, puis bras croisés.
  k => {
    const c = k < 1.35 ? 0 : k < 2.7 ? 1 : 2, u = c ? k - 1.35 : k, p = part(u / .45), f = sin(p * PI), fx = []; if (c === 2) { const h = doux((k - 2.7) / .25); return { m: [[11, 25, 15], [-11, 29, 15]], rz: .05, br: [-.13 * h, sin(k * 3) * .1, 0], y: k > 3 && k < 3.2 ? 2 : 0, fx: [[':PFF', 22, 60, 12, saute((k - 2.7) / 1, 13), -.12, 1 - doux((k - 3.5) / .3)]] }; }
    const s = c ? 1 : -1; for (let i = 0; i < 7; i++) { const q = part(p + i * .06); if (u < .15) break; fx.push(['pouf', s * (15 + q * (17 + i * 2)), 31 + (i % 4) * 2.6 + q * 7 - q * q * 9, 9 + (i % 3) * 4, 3 + q * 5, i, .95 * (1 - q)]); }
    const main = [s * (8 + p * 11), 33 + f * 5, 13], repos = [-s * 15, 11, 5]; return { m: c ? [main, [15, 11, 5]] : [repos, main], ry: s * -.12, rz: s * -.04, br: [0, s * .2, s * -.1], fx };
  },
  // Pompes : de profil, avec le compte.
  k => {
    const e = env(k, .35, .35), r = k < .35 ? 0 : (k - .35) * 1.75, bas = .5 - .5 * cos(r * PI * 2), n = min(5, floor(r + .25) + 0), a = .44 * (1 - bas), fx = [];
    if (n > 0) { const p = part(r + .25); fx.push([':' + n, 0, 56, 14, saute(min(1, p * 1.6), 21), -.08]); } if (r > 1) for (const i of [0, 1, 2]) { const p = part(k * 1.5 + i / 3); fx.push(['larme', 20 + i * 4 + p * 7, 32 + p * 14 - p * p * 34, 12, 1.8]); }
    const haut = 13 + 26 * sin(a); return { m: [[-13, 26, haut * 1.02], [13, 26, haut * 1.02]], x: -27 * e, y: 12 * e, rx: .82 * e, rz: (-PI / 2 + a) * e, fx, j: [0, 0] };
  },
  // Va pleurer : une petite fille en colère. Elle tape du pied, montre l'écran du doigt et crie dessus. Les temps forts sont ceux du son.
  (k, D) => {
    const B = [.1, .53, .8, 1.92, 2.72, 3.22, 3.5, 4.33, 5.11, 5.61, 5.9], n = B.filter(b => k >= b).length, b = k - (B[n - 1] ?? -9), coup = max(0, 1 - b / .32), e = env(k, .3, .3, D), ph = k < 1.85 ? 0 : k < 2.65 ? 1 : k < 4.25 ? 2 : k < 5.05 ? 1 : 0, v = sin(k * 34) * coup, fx = [], cote = n % 2 ? 1 : -1;
    const M = [[.1, ':VA', .5], [.53, ':PLEURER !', 1.25], [2.72, ':VA', .6], [3.22, ':PLEURER !', 1.05], [5.11, ':VA', .6], [5.61, ':PLEURER !', .95]];
    M.forEach(([t0, m, d], i) => { const p = (k - t0) / d; if (p < 0 || p > 1) return; const s = floor(i / 2) % 2 ? 1 : -1; fx.push([m, s * (m === ':VA' ? 21 : 6), 66 + p * 5 + (m === ':VA' ? 0 : 3), 16, saute(p, m === ':VA' ? 17 : 15) + v * .8, s * .1 + v * .04, 1 - doux((p - .75) / .25)]); });
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const p = part(k * 1.5 + i / 3); fx.push(['pouf', s * (15 + p * 15), 44 + p * 9, 2, (2.5 + p * 5.5) * e, i, (1 - p) * .9]); }
    fx.push(['colere', 14, 55, 12, (8 + coup * 4) * e, v * .12, 1]);
    const doigt = [11, 33 + v * 2, 31], hanche = s => [s * 12, 17, 9], poing = s => [s * 17, 46 + v * 5, 12];
    return { m: ph === 0 ? [hanche(-1), doigt] : ph === 1 ? [hanche(-1), hanche(1)] : [poing(-1), poing(1)], z: (ph === 0 ? 13 : 3) * e + coup * 4, y: coup * (ph === 1 ? 3 : 6), rx: (ph === 0 ? .15 : .04) * e, rz: v * .05 + (ph === 1 ? cote * .06 : 0), ry: ph === 1 ? cote * .22 : 0, h: 1 - coup * .05, l: 1 + coup * .04,
      br: [(ph === 0 ? .16 : -.04) + coup * .1, 0, 0], j: ph === 1 ? [cote > 0 ? -.9 * coup : 0, cote < 0 ? -.9 * coup : 0] : [0, 0], fx, fb: [['couettes', 0, 0, 0, 1], ['fronce', 0, 0, 0, 1]], queue: 16 };
  },
  // Choqué : il se fige, devient en or, un projecteur s'allume au-dessus de lui et l'aspire doucement vers le ciel.
  (k, D) => {
    const or = k > .42, L = doux((k - .3) / .7), monte = doux((k - 1.1) / 3.4), part2 = doux((k - (D - 2.2)) / 2.1), y = monte * 46 + sin(k * 1.7) * 2.6 * monte + part2 * 330, q = part(k / 1.85), dong = max(0, 1 - q / .3), fx = [];
    fx.push(['rayon', 0, 360, 0, L], ['halo', 0, 1.2, 0, L * (1 + dong * .12)]);
    for (let i = 0; i < 14; i++) { const p = part(k * .32 + i / 14), a = i * 2.4 + k * .7; fx.push(['paillette', sin(a) * (10 + i % 4 * 6), 4 + p * 118, cos(a) * (8 + i % 3 * 6), (2.6 + i % 3) * L * sin(p * PI), a]); }
    if (k > .1 && k < 1.5) fx.push([':QUOI ?!', 0, 70, 14, saute((k - .1) / 1.4, 18), -.06, 1 - doux((k - 1.1) / .4)]);
    const fl = sin(k * 1.9) * 3, tr = sin(k * 46) * (k < 1.2 ? .02 : .006 + dong * .012), mains = doux((k - 1.5) / 1.2);
    return { or, m: [[-9 - mains * 15, 37 - mains * 6 + fl, 15 - mains * 8], [9 + mains * 15, 37 - mains * 6 - fl, 15 - mains * 8]], y, rx: -.2 * monte, ry: monte * sin(k * .8) * .25 + part2 * 5, rz: tr + sin(k * 1.3) * .06 * monte, br: [-.12 * monte, 0, 0], j: [.25 * monte + sin(k * 2.2) * .16 * monte, .1 * monte - sin(k * 2.2) * .16 * monte], h: k < .4 ? 1 + .1 * doux(k / .15) : 1 + dong * .02, l: 1, fx, fb: [['choc', 0, 0, 0, 1]], queue: 3 };
  },
  // Sieste : il s'assoit, pique du nez, et la bulle gonfle à chaque ronflement.
  (k, D) => {
    const as = doux((k - .1) / .45) * doux((D - k) / .3), dort = k > .45 && k < 5.75, n = [.6, 2.3, 4.25].filter(q => k >= q).length, u = k - [0, .6, 2.3, 4.25][n], ron = n ? sin(min(1, u / 1.15) * PI) : 0, fx = [], fb = [];
    if (dort) { fb.push(['dort', 0, 0, 0, 1]); fb.push(['bulle', 6, 33, 19, (2.6 + ron * 6.4) * doux((k - .5) / .3)]); for (let i = 0; i < 4; i++) { const p = part(k * .42 + i / 4); if (k < .6 + p) continue; fx.push([':Z', 14 + p * 19 + sin(p * 7) * 3, 44 + p * 30, 12, 7 + p * 12, -.2 + sin(p * 6) * .2, 1 - doux((p - .7) / .3)]); } if (n && u < 1) fx.push([':RON', -24, 52 + u * 9, 14, saute(u, 12), .14, 1 - doux((u - .7) / .3)]); }
    if (k >= 5.75 && k < 6.05) fx.push(['eclat', 7, 31, 22, 26], [':POP', 20, 52, 18, saute((k - 5.75) / .3, 13), -.15]);
    return { m: k > 5.75 ? [[-18, 50, 6], [18, 50, 6]] : [[-10, 12, 14], [10, 12, 14]], y: -7 * as + (k > 5.75 ? sin(min(1, (k - 5.75) / .5) * PI) * 10 : 0), j: [-1.45 * as, -1.45 * as], h: 1 + ron * .035, l: 1 + ron * .025, br: [dort ? .24 - ron * .16 : 0, 0, dort ? .17 - ron * .05 : 0], fx, fb };
  },
  // Prout : il vérifie que personne ne regarde, se penche, et fait comme si de rien n'était.
  (k, D) => {
    const e = env(k, .2, .3, D), pousse = doux((k - .55) / .25) * (1 - doux((k - 1.45) / .25)), v = k > .9 && k < 1.4 ? sin(k * 70) : 0, apres = doux((k - 1.7) / .3), fx = [];
    if (k > .9) for (let i = 0; i < 9; i++) { const p = (k - .92 - i * .06) / (1.9 + i * .1); if (p < 0 || p > 1) continue; fx.push(['nuage', 13 + p * (22 + i * 3) + sin(p * 5 + i) * 3, 13 + p * (10 + i * 3.4), -9 + (i % 3) * 8, (11 + i % 3 * 5) * (.5 + p), i * .9 + p, .9 * (1 - doux((p - .55) / .45))]); }
    if (k > .9 && k < 2) fx.push([':PROUT', 25, 38 + (k - .9) * 11, 16, saute((k - .9) / 1.1, 17), .12 + v * .05, 1 - doux((k - 1.65) / .35)]);
    if (k > 2) { const p = part(k * .9); fx.push(['note', -14 - p * 12, 40 + p * 18, 16, 6 * e, sin(p * 6) * .3, 1 - doux((p - .6) / .4)]); }
    if (k > 3 && k < 4.1) fx.push([':PAS MOI', -19, 68, 14, saute((k - 3) / 1.1, 11), .08, 1 - doux((k - 3.85) / .25)]);
    const loin = k < .55 ? sin(k * 11) * .55 : -.55 * apres; return { m: k < 1.6 ? [[-14, 16, 9], [15, 17, 3]] : [[-7, 13, -9], [7, 13, -9]], rz: .24 * pousse + v * .03, y: 1.5 * pousse, x: -4 * pousse, ry: -.3 * pousse, j: [0, .8 * pousse], br: [.12 * pousse - .08 * apres, loin, apres * sin(k * 3) * .06], fx, fb: [k > .75 && k < 1.6 ? ['rit', 0, 0, 0, 1] : ['rien', 0, 0, 0, 0]] };
  },
  // Statue : la pierre le prend, un pigeon s'installe, puis tout craque.
  (k, D) => {
    const dur = k > .85 && k < 3.75, tr = (k > .35 && k < 1.35) || k > 3.3 && k < 3.75 ? sin(k * 60) * .025 : 0, fx = [], c = k - 3.75;
    if (k > .3 && k < 1.6) for (let i = 0; i < 8; i++) { const p = part(k * 1.4 + i / 8), a = i * PI / 4; fx.push(['pouf', sin(a) * (15 + p * 13), 3 + p * 12 + (i % 3) * 9, cos(a) * 14 + 4, 4 + p * 6, i, (1 - p) * .9 * doux((1.6 - k) / .3)]); }
    if (k > .7 && k < 3.9) fx.push(['socle', 0, 0, 0, doux((k - .7) / .25) * (1 - doux((k - 3.72) / .15))]);
    if (k > 1.5 && k < 4.35) { const p = doux((k - 1.5) / .6), q = max(0, k - 3.6); fx.push(['pigeon', (1 - p) * 60 + q * 55, 60 + (1 - p) * 34 + q * 66 + (k > 2.2 && k < 3.5 ? abs(sin(k * 9)) * 1.2 : 0), 2, 1]); }
    if (k > 2.4 && k < 3.3) fx.push([':ROU', 24, 74, 10, saute((k - 2.4) / .9, 11), -.1, 1 - doux((k - 3) / .3)]);
    if (c > 0) { for (let i = 0; i < 16; i++) { const a = i * 2.4; fx.push(['caillou' + i % 2, sin(a) * (9 + c * (38 + i * 2)), 12 + (i % 5) * 9 + c * 48 - c * c * 130, cos(a) * (9 + c * 34) + 6, (3.4 + i % 3) * (1 - doux((c - .55) / .25))]); } if (c < .35) fx.push(['eclat', 0, 34, 22, 40 + c * 130, 0, 1 - c / .35]); }
    const hop = c > 0 ? sin(min(1, c / .5) * PI) * 13 : 0, s = doux((k - .3) / .4); return { mat: dur ? 'pierre' : '', m: c > 0 ? [[-20, 52, 5], [20, 52, 5]] : [[-13, 20, 8], [13 + s * 7, 22 + s * 32, 9]], y: 6 * doux((k - .7) / .25) * (1 - doux(c / .5)) + hop, rz: tr, ry: -.25 * s * (c > 0 ? 0 : 1), br: [-.08 * s, 0, 0], j: [0, 0], fx, queue: dur ? .001 : 9 };
  },
  // Solo : chaque coup de médiator tombe sur une attaque de la guitare.
  (k, D) => {
    const A = [.3, 1.4, 1.85, 2.2, 2.5, 3.6, 4.05, 4.45, 4.75], n = A.filter(q => k >= q).length, b = k - (A[n - 1] ?? -9), coup = max(0, 1 - b / .28), e = env(k, .2, .25, D), fx = [], long = k > 2.6 && k < 3.6 ? sin((k - 2.6) * PI) : 0;
    for (let i = 0; i < 7; i++) { const p = part(k * .7 + i / 7), s = i % 2 ? 1 : -1; if (k < p / .7) continue; fx.push(['note', s * (17 + p * 21 + i * 1.4), 28 + p * 44, 13, (6 + i % 3 * 2) * e, sin(p * 7 + i) * .35, 1 - doux((p - .65) / .35)]); }
    if (coup > 0 && n) fx.push(['eclat', -7, 21, 27, 10 + (1 - coup) * 22, n, coup]); fx.push(['spot0', -46, 0, -30, e], ['spot1', 46, 0, -30, e]);
    return { m: [[-7 + sin(k * 26) * 1.2, 20 - coup * 5 + (1 - coup) * 3, 21], [22, 34 + sin(k * 9) * 2, 15]], rz: .07 - long * .1 + sin(k * 6) * .05, rx: -.24 * long, y: coup * 4 + abs(sin(k * 8)) * 1.5, ry: -.12 + sin(k * 2) * .12, br: [-.1 - long * .16 + coup * .13, 0, sin(k * 8) * .06], j: [n % 2 ? -.5 * coup : 0, n % 2 ? 0 : -.5 * coup], fx, fb: [['guitare', 0, 0, 0, 1], long > .2 || k < .3 ? ['dort', 0, 0, 0, 1] : ['fronce', 0, 0, 0, 1]], queue: 12 };
  },
  // Bombe : elle gonfle à chaque bip, le compteur descend, et boum. Il retombe plein de suie, vexé, sans une égratignure.
  (k, D) => {
    const B = [.4, 1.15, 1.9], n = B.filter(q => k >= q).length, u = k - (B[n - 1] ?? 0), G = [.45, .75, 1.05, 1.4], g = G[max(0, n - 1)] + (n ? (G[n] - G[n - 1]) * doux(u / .22) : 0) * 1, b = k - 2.75, fx = [], r = 13 * (n ? g : .45 * doux(k / .2));
    if (b < 0) { const pal = max(0, 1 - u / .3) * (n ? 1 : 0); fx.push(['bombe', 0, r * .95, 0, r * (1 + pal * .06 + (k > 2.35 ? sin(k * 60) * .05 : 0))]); fx.push(['eclat', r * .62, r * 2.05, r * .2, 8 + sin(k * 40) * 3, k * 9]); if (n && u < .72) fx.push([':' + (4 - n), n % 2 ? 36 : -36, 50, 20, saute(u / .72, 30 + n * 5), n % 2 ? .12 : -.12, 1 - doux((u - .55) / .17)]);
      return { m: [[-15, 40 + sin(k * 30) * 2, 12], [15, 40 - sin(k * 30) * 2, 12]], y: r * 1.72 + pal * 5, rz: sin(k * (9 + n * 5)) * .06 * (1 + n * .5), br: [.16, 0, 0], j: [sin(k * 24) * .3, -sin(k * 24) * .3], fx, fb: [['choc', 0, 0, 0, 1]], queue: 22 }; }
    if (b < .6) { fx.push(['boum', 0, 34, 26, 34 + doux(b / .16) * 74, b * .5, 1 - doux((b - .22) / .3)]); fx.push([':BOUM !', 0, 30, 40, saute(b / .6, 27), sin(b * 50) * .05, 1 - doux((b - .45) / .15)]); }
    for (let i = 0; i < 14; i++) { const p = b / (1.5 + i % 4 * .3), a = i * 2.4; if (p > 1) continue; fx.push(['fumee', sin(a) * (10 + p * (34 + i % 3 * 9)), 8 + p * (22 + i % 5 * 11), cos(a) * (8 + p * 24) + 4, (8 + i % 3 * 4) * (.6 + p), i + p, .95 * (1 - doux((p - .5) / .5))]); }
    const vol = b < 1.25, y = vol ? 22 * (1 - b / 1.25) + sin(b / 1.25 * PI) * 50 : 0, pose = b - 1.25, choc = pose > 0 ? max(0, 1 - pose / .25) : 0;
    if (pose > 0) { for (let i = 0; i < 4; i++) { const a = k * 4 + i * PI / 2; fx.push(['etoile', sin(a) * 15, 63 + sin(a * 2) * 1.5, cos(a) * 11, 5]); } if (pose > .5 && pose < 1.5) { const p = pose - .5; fx.push(['fumee', p * 14, 33 + p * 16, 23, 5 + p * 6, p * 2, .9 * (1 - p)], [':KOF', 23, 48 + p * 8, 16, saute(p, 11), -.12, 1 - doux((p - .7) / .3)]); } }
    return { mat: k < D - .35 ? 'suie' : '', m: vol ? [[-22, 48 + sin(k * 30) * 5, 4], [22, 48 - sin(k * 30) * 5, 4]] : [[-14, 11, 6], [14, 11, 6]], y, rz: vol ? doux(b / 1.25) * PI * 2 : sin(k * 5) * .07 * (1 - doux((pose - 1.2) / .6)), h: 1 - choc * .28, l: 1 + choc * .16, br: pose > .5 && pose < .75 ? [.2, 0, 0] : [0, 0, 0], j: vol ? [sin(k * 22) * .7, -sin(k * 22) * .7] : [0, 0], fx, fb: k < D - .35 ? [['choc', 0, 0, 0, 1]] : [], queue: 5 };
  },
  // Mauvais sort : une boule violette tombe du ciel, et il rétrécit d'un coup.
  (k, D) => {
    const I = 1.35, t0 = doux(k / I), b = k - I, petit = b < 0 ? 0 : doux(b / .3) * (1 - doux((k - (D - .55)) / .35)), G = 1 - petit * .66, fx = [];
    if (b < 0) { const x = 46 * (1 - t0) * cos(k * 5), y = 150 - 106 * k / I, z = 30 * (1 - t0) * sin(k * 5) + 6; fx.push(['sortilege', x, y, z, 7 + sin(k * 30)]); for (let i = 1; i < 9; i++) { const q = max(0, k - i * .045), u = doux(q / I); fx.push(['magie', 46 * (1 - u) * cos(q * 5) + sin(i * 3) * 2, 150 - 106 * q / I, 30 * (1 - u) * sin(q * 5) + 6, 8 - i * .8, i + k * 3, 1 - i / 9]); } }
    else { if (b < .5) fx.push(['cercle', 0, 34, 24, 20 + b * 170, 0, 1 - b / .5]); for (let i = 0; i < 16; i++) { const p = b / (.9 + i % 4 * .22), a = i * 2.4; if (p < 1) fx.push(['magie', sin(a) * (6 + p * 44), 30 + cos(a * 1.7) * 26 * p + p * 10, cos(a) * 20 * p + 8, (4 + i % 3 * 2) * (1 - p * .4), a + p * 4, 1 - doux((p - .5) / .5)]); } for (let i = 0; i < 6; i++) { const p = b / .8, a = i * PI / 3; if (p < 1) fx.push(['pouf', sin(a) * (8 + p * 22), 4 + p * 10, cos(a) * 14 + 6, 5 + p * 7, i, .9 * (1 - p)]); } }
    if (b > .45 && b < 1.6) fx.push([':HÉ !', 15, 32 + (b - .45) * 5, 16, saute((b - .45) / 1.15, 9), -.12, 1 - doux((b - 1.35) / .25)]); if (b > 1.75 && k < D - .5) fx.push([':REMETS-MOI', 0, 36 + abs(sin(k * 14)) * 3, 16, saute((b - 1.75) / 1.2, 8), sin(k * 20) * .04]);
    const saut = b > .4 && k < D - .6 ? abs(sin(k * 14)) * 9 : 0; return { m: b < 0 ? [[-9, 34, 17], [11, 40, 15]] : [[-20, 46 + sin(k * 28) * 8, 9], [20, 46 - sin(k * 28) * 8, 9]], h: G * (b > 0 && b < .3 ? 1 + sin(b * 40) * .16 : 1), l: G * (b > 0 && b < .3 ? 1 - sin(b * 40) * .16 : 1), y: saut, br: [b < 0 ? -.2 * t0 : -.2 * petit, 0, 0], ry: b > 0 && b < .35 ? b / .35 * PI * 2 : 0, j: [sin(k * 14) * .5 * petit, -sin(k * 14) * .5 * petit], fx, fb: [[b < .45 ? 'choc' : 'fronce', 0, 0, 0, 1]], queue: 18 };
  },
  // Tapis rouge : la foule des deux côtés, les flashs, et lui au milieu qui prend la pose.
  (k, D) => {
    const e = env(k, .35, .35, D), fx = [['tapis', 0, .4, 0, e]], ph = k < 1.6 ? 0 : k < 3 ? 1 : k < 4.4 ? 2 : 3, u = k - [0, 1.6, 3, 4.4][ph], v = sin(k * 9);
    for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, l = i >> 1; fx.push([(s > 0 ? 'fanD' : 'fanG') + l, s * (38 + l * 17), abs(sin(k * (7 + i % 3) + i * 1.7)) * 4, 24 - l * 20, e]); const p = part(k * (1.7 + i % 3 * .33) + i * .37); if (p < .2 && k > .4) fx.push(['flash', s * (31 + l * 17), 30 + abs(sin(k * (7 + i % 3) + i * 1.7)) * 4, 36 - l * 20, 30 * (1 - p / .2) + 6, i, 1 - p / .25]); }
    if (k > .5 && k < 5.5) { const p = part(k / 1.2), n = floor(k / 1.2); fx.push([[':PAR ICI !', ':WOUAH', ':UNE PHOTO !', ':PAR LÀ !'][n % 4], n % 2 ? 32 : -26, 66 + p * 5, 14, saute(p, 9), n % 2 ? .1 : -.1, 1 - doux((p - .7) / .3)]); }
    const P = [{ m: [[-15, 15, 8 + v * 5], [15, 15, 8 - v * 5]], j: [v * .5, -v * .5], z: -30 + 30 * doux(k / 1.5), y: abs(v) * 2, rz: v * .05 }, { m: [[-14, 18, 5], [21 + v * 5, 52, 9]], ry: -.35, rz: -.05 }, { m: [[-13, 19, 7], [13, 19, 7]], ry: (u / 1.4) * PI * 2, y: 1 }, { m: [[-13, 19, 7], [7, 38, 21]], ry: .2, rz: .08, y: u < .3 ? sin(u / .3 * PI) * 6 : 0, br: [-.1, 0, 0] }][ph];
    return { ...P, fx, fb: [['lunettes', 0, 0, 0, 1]], queue: 6 };
  },
  // Toupie : il s'enroule, tourne de plus en plus vite, décolle, retombe et ne sait plus où est le sol.
  (k, D) => {
    const v = doux((k - .55) / 1.6), tour = k < .55 ? -.9 * doux(k / .5) : k < 3.4 ? -.9 + (k - .55) ** 2 * 5.2 : 0, haut = k < 3.4 ? doux((k - 1.7) / 1.4) * 44 : 44 * max(0, 1 - ((k - 3.4) / .32) ** 2), mal = k - 3.72, fx = [], choc = mal > 0 ? max(0, 1 - mal / .3) : 0, w = mal > 0 ? doux(mal / .4) * (1 - doux((k - (D - .6)) / .5)) : 0;
    if (k > .55 && k < 3.5) { for (let i = 0; i < 12; i++) { const p = part(k * 1.5 + i / 12), a = i * 2.1 + k * 13; fx.push(['pouf', sin(a) * (13 + p * 19 * v), 2 + p * (18 + haut), cos(a) * (13 + p * 15 * v), (3 + p * 6) * v, i, (1 - p) * .85]); } for (let i = 0; i < 6; i++) { const a = k * 15 + i * PI / 3; fx.push(['magie', sin(a) * 25, 14 + haut + i * 7, cos(a) * 21, 5 * v, a]); } }
    if (k > 1.8 && k < 3.3) fx.push([':WIIIIII', 0, 74 + haut * .3 + abs(sin(k * 16)) * 3, 12, saute((k - 1.8) / 1.5, 15), sin(k * 22) * .06]);
    if (mal > 0 && mal < .7) { for (let i = 0; i < 9; i++) { const a = i * TAU9, p = mal / .7; fx.push(['pouf', sin(a) * (12 + p * 26), 4 + p * 7, cos(a) * (10 + p * 20), 6 + p * 7, i, 1 - p]); } fx.push([':POF', 27, 46 + mal * 9, 16, saute(mal / .7, 15), -.14, 1 - doux((mal - .5) / .2)]); }
    if (mal > .2) for (let i = 0; i < 5; i++) { const a = k * 5 + i * PI * .4; fx.push(['etoile', sin(a) * 16, 66 + sin(a * 2) * 2, cos(a) * 12, 5.5 * w]); }
    if (mal > .8 && k < D - .3) fx.push([':OULA', -26, 62 + sin(k * 5) * 3, 14, saute((mal - .8) / 1, 12), .14]);
    const s = sin(k * 4.4) * w; return { m: k < .55 ? [[-3, 24, 19], [5, 28, 19]] : k < 3.4 ? [[-9 - v * 15, 32 + v * 6, 8], [9 + v * 15, 32 + v * 6, 8]] : [[-19, 26 + s * 13, 8], [19, 26 - s * 13, 8]], ry: tour, y: haut + (k < .55 ? -2 * doux(k / .4) : 0), x: s * 9, z: cos(k * 4.4) * w * 4, rz: s * .3, rx: cos(k * 4.4) * w * .14, h: 1 - choc * .3 + (k > .55 && k < 3.4 ? v * .06 : 0), l: 1 + choc * .18 - (k > .55 && k < 3.4 ? v * .06 : 0), br: [mal > 0 ? .1 * w : 0, 0, s * .2], j: [s * .5, -s * .5], fx, fb: [[k < 1.2 ? 'fronce' : 'choc', 0, 0, 0, 1]], queue: 20 };
  },
  // Chant de lune : la lune se lève derrière lui, il hurle deux fois, et le voisin répond.
  (k, D) => {
    const e = env(k, .4, .4, D), H = [[1, 1.55], [2.95, 1.75]], i = k < 2.75 ? 0 : 1, p = (k - H[i][0]) / H[i][1], cri = p > 0 && p < 1 ? sin(p ** .6 * PI) : 0, fx = [['lune', 0, 30 + 40 * doux(k / 1.1), -34, (46 + cri * 7) * e]], fin = k - 5;
    for (let n = 0; n < 9; n++) { const a = n * 2.4, q = part(k * .25 + n / 9); fx.push(['paillette', sin(a) * (30 + n * 5), 26 + n * 8 + q * 10, -26 + cos(a) * 9, (3 + n % 3) * e * sin(q * PI), a]); }
    if (cri > .05) { for (let n = 0; n < 5; n++) { const q = part(k * 1.1 + n / 5); fx.push(['note', 9 + q * 34, 58 + q * 40 + sin(q * 7 + n) * 4, 12, (5 + n % 3 * 2) * cri, sin(q * 6) * .3, 1 - doux((q - .65) / .35)]); } fx.push([i ? ':AOUUUUUH' : ':AOUUUH', -4, 92 + sin(k * 9) * 1.5, 14, saute(p, i ? 16 : 13), sin(k * 11) * .05, 1 - doux((p - .85) / .15)]); }
    if (fin > 0) { fx.push([':IL EST MINUIT !', 10, 78 + sin(k * 30) * max(0, 1 - fin / .4) * 2, 20, saute(fin / 1, 11), .06, 1 - doux((k - (D - .3)) / .3)]); }
    const tete = -.5 * cri, honte = fin > 0 ? doux(fin / .25) * (1 - doux((k - (D - .4)) / .35)) : 0; return { m: honte ? [[-7, 40, 16], [7, 40, 16]] : cri > .1 ? [[-9, 47 + cri * 3, 14], [9, 47 + cri * 3, 14]] : [[-14, 14, 9], [14, 14, 9]], y: cri * 3 - honte * 4, rx: -.24 * cri, h: 1 + cri * .07 - honte * .12, l: 1 - cri * .03 + honte * .06, br: [tete + honte * .22, honte * sin(k * 9) * .3, sin(k * 3) * .04], ry: .22 * (1 - honte), j: [0, 0], fx, fb: [[honte ? 'choc' : cri > .05 ? 'dort' : 'rien', 0, 0, 0, honte || cri > .05 ? 1 : 0]], queue: 5 };
  }];
// a : un personnage 3D posé en (x, z). emote : { e, t } ou rien. t : maintenant.
export function poser(a, x, z, t, emote, ry = 0) {
  const D = emote && !emote.muet ? dureeDe(emote.e) : DUREE, k = emote ? t - emote.t : 99, g = k >= 0 && k < D ? GESTES[emote.muet ? 0 : EMOTES[emote.e]?.geste]?.(k, D) : null, { j = [0, 0], y = 0, x: dx = 0, z: dz = 0, rx = 0, rz = 0, h = 1, l = 1, br = [0, 0, g ? 0 : sin(t * 1.3 + a.n) * .03] } = g || {};
  a.g.visible = true; a.g.position.set(x + dx, y, z + dz); a.g.rotation.set(rx, ry + (g?.ry || 0), rz); a.g.scale.set(l, h, l);
  a.epaules ??= a.bras.map(o => o.position.toArray()); const e = g ? doux(k / .22) * doux((D - k) / .22) : 0; a.or = !!g?.or; a.mat = g?.or ? 'or' : g?.mat || '';
  a.bras.forEach((o, i) => {
    const s = i ? 1 : -1, [px, py, pz] = a.epaules[i]; o.position.set(px, py, pz); if (!g?.m) { o.rotation.set(0, 0, s * (.22 + sin(t * 2.4 + a.n) * .06)); return; }
    // La main va exactement où le geste le demande : le bras pivote, et l'épaule suit si c'est trop loin.
    const c = g.m[i], v = [px + s * 3, py - 14, pz + 1].map((q, n) => q + (c[n] - q) * e - [px, py, pz][n]), d = Math.hypot(...v) || 1, plus = max(-5, min(12, d - 14.5)) / d; o.position.set(px + v[0] * plus, py + v[1] * plus, pz + v[2] * plus); o.rotation.set(Math.atan2(-v[2], -v[1]), 0, Math.asin(max(-1, min(1, v[0] / d))));
  });
  a.jambes.forEach((o, i) => { o.rotation.x = j[i] * e; }); a.effets = emote?.muet ? [] : g?.fx || []; a.effetsB = emote?.muet ? [] : g?.fb || [];
  a.buste.position.y = g ? 0 : sin(t * 2.4 + a.n) * .8; a.buste.rotation.set(br[0] * (g ? e : 1), br[1] * (g ? e : 1), br[2] * (g ? e : 1)); a.lan.visible = false; if (a.queue) a.queue.rotation.y = sin(t * (g ? g.queue || 9 : 3) + a.n) * (g?.queue ? .7 : .3); return !!g;
}
