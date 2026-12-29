// La première partie, guidée pas à pas. On apprend en le faisant : marcher, regarder, se cacher, faire un bruit, son pouvoir, tenir, puis attraper.
// Tout se passe dans une vraie partie, sur la fête foraine, avec un chasseur et un caché. Rien n'est gagné, rien n'est perdu.
import { champ, libre, T, W, H } from './monde.js';
import { Partie } from './regles.js';
import { Robot } from './robots.js';

const MAP = 1, TENIR = 20, AIDE = 30, SANS_FIN = 999;
export const ETAPES = [
  { cle: 'marche', titre: 'Marche', texte: 'Pose ton pouce à gauche et pousse le rond.', montre: 'stick' },
  { cle: 'regarde', titre: 'Regarde autour', texte: 'Glisse ton doigt sur la droite de l’écran.', montre: '' },
  { cle: 'cachette', titre: 'Trouve ta cachette', texte: 'Suis la flèche jaune, jusque derrière le meuble.', montre: '' },
  { cle: 'bruit', titre: 'Fais un bruit', texte: 'Ça rapporte des points, mais le chasseur l’entend.', montre: 'crier' },
  { cle: 'pouvoir', titre: 'Ton pouvoir', texte: 'Chaque skin a le sien. Il se recharge tout seul.', montre: 'pouvoir' },
  { cle: 'tenir', titre: 'Le chasseur arrive !', texte: 'Tiens 20 secondes. Le cœur bat quand il est près.', montre: '' },
  { cle: 'attrape', titre: 'À toi de chasser', texte: 'Suis la flèche, approche-toi, et touche «\u00a0Attraper\u00a0».', montre: 'attraper' }];

export class Tuto {
  // moi : { id, nom, perso, tenue }. fin : appelé quand on a tout appris.
  constructor(moi, fin) {
    this.id = moi.id; this.fin = fin; this.i = 0; this.t = 0; this.n = 0; this.but = null; this.apres = 0; this.bravo = 0; this.mot = '';
    const P = this.P = new Partie(); P.sansIntro = true; P.heure = () => false; P.eclats = false; P.tireTreize = () => false;
    P.ajouter(moi.id, moi.nom, moi.perso, false, moi.tenue); P.ajouter('tutoGaston', 'Gaston', moi.perso === 3 ? 1 : 3, true); P.ajouter('tutoIgor', 'Igor', moi.perso === 5 ? 2 : 5, true);
    this.robots = ['tutoGaston', 'tutoIgor'].map(id => { const r = new Robot(id, 0), jouer = r.jouer.bind(r); r.dort = true; r.jouer = (p, dt) => r.dort ? { mx: 0, my: 0, f: r.f, p: r.p, g: r.g } : jouer(p, dt); return r; });
    P.choisir(MAP); P.chefVoulu = 1; P.nouveauMatch(); this.preparer();
  }
  get etape() { return ETAPES[this.i]; }
  get joueur() { return this.P.joueurs[0]; }
  // On saute le décompte : ici, c'est le joueur qui donne le rythme. Les robots attendent loin, sans bouger.
  preparer() { const P = this.P; P.phase = 'chasse'; P.attend = 0; P.reste = SANS_FIN; P.arret = 0; P.choses = P.choses.filter(c => c.t !== 'boite'); for (const j of P.joueurs.slice(1)) [j.x, j.y] = P.caseLoin([this.joueur], 620); this.x = this.joueur.x; this.y = this.joueur.y; }
  // Une case libre, collée à un gros meuble, à quelques pas du joueur.
  cachette() {
    const P = this.P, m = P.monde, j = this.joueur, d = champ(m, Math.floor(j.x / T), Math.floor(j.y / T)); let mieux = null, note = 1e9;
    for (let i = 0; i < W * H; i++) { if (m.occ[i] || !(d[i] >= 5 && d[i] <= 22)) continue; const x = (i % W + .5) * T, y = (Math.floor(i / W) + .5) * T; if (!libre(m, x, y)) continue; const o = m.objets.find(q => q.haut && Math.hypot(q.x - x, q.y - y) < T * 2.1); const n = Math.abs(d[i] - 9) + (o ? 0 : 40); if (n < note) { note = n; mieux = [x, y]; } }
    return mieux || [j.x, j.y];
  }
  suivante() {
    this.i++; this.t = this.n = this.apres = 0; this.but = null; this.mot = ''; const P = this.P, j = this.joueur, [c, g] = this.robots; if (this.i >= ETAPES.length) { this.finie = true; return; } const k = this.etape.cle;
    if (k === 'cachette') this.but = this.cachette();
    if (k === 'bruit') { this.n = j.st[3]; j.criR = 0; } if (k === 'pouvoir') { j.cd = 0; j.eff = ''; j.effR = 0; }
    if (k === 'tenir') { const q = P.joueurs[1]; [q.x, q.y] = P.caseLoin([j], 430); c.dort = false; }
    if (k === 'attrape') { c.dort = true; P.chefVoulu = 0; P.nouvelleManche(); this.preparer(); const q = P.joueurs[2]; [q.x, q.y] = this.cachette(); [P.joueurs[1].x, P.joueurs[1].y] = P.caseLoin([j, q], 620); P.dire('ouverture', 0, 0); }
    g.dort = true;
  }
  // etat : { angle, regarde } — la direction de la caméra, et si un doigt la tourne.
  pas(dt, etat) {
    if (this.finie) return; const P = this.P, j = this.joueur, k = this.etape.cle; this.t += dt; if (P.phase === 'chasse') P.reste = SANS_FIN;
    if (this.apres > 0) { if (!P.arret && (this.apres -= dt) <= 0) this.suivante(); return; }
    const da = Math.atan2(Math.sin(etat.angle - (this.a ?? etat.angle)), Math.cos(etat.angle - (this.a ?? etat.angle))), pas = Math.hypot(j.x - this.x, j.y - this.y); this.a = etat.angle; this.x = j.x; this.y = j.y; let ok = false;
    if (k === 'marche') { if (pas < 40) this.n += pas; ok = this.n > 190; }
    else if (k === 'regarde') { if (etat.regarde) this.n += Math.abs(da); ok = this.n > 1.5; }
    else if (k === 'cachette') ok = Math.hypot(j.x - this.but[0], j.y - this.but[1]) < 42;
    else if (k === 'bruit') ok = j.st[3] > this.n;
    else if (k === 'pouvoir') ok = j.cd > 0;
    else if (k === 'tenir') { if (!j.vivant) { this.mot = 'Attrapé ! Ça arrive à tout le monde. On continue.'; this.apres = 1.6; } else ok = this.t >= TENIR; }
    else if (k === 'attrape') { const q = P.joueurs[2]; this.but = q.vivant ? [q.x, q.y] : null; ok = !q.vivant || !P.joueurs[1].vivant; }
    if (ok) { this.mot = { marche: 'Parfait.', regarde: 'Bien vu.', cachette: 'Ici, il ne te voit pas.', bruit: 'Deux points ! Maintenant, il sait où tu es.', pouvoir: 'Voilà. Garde-le pour le bon moment.', tenir: 'Tu as tenu ! Dans une vraie partie, c’est 10 points.', attrape: 'Attrapé ! 10 points pour toi.' }[k]; this.apres = k === 'pouvoir' ? 2.4 : 1.7; this.bravo++; }
  }
  // Un joueur bloqué peut toujours continuer.
  get coince() { return !this.apres && !this.finie && this.t > AIDE && this.etape.cle !== 'tenir'; }
  get reste() { return this.etape?.cle === 'tenir' && !this.apres ? Math.max(0, Math.ceil(TENIR - this.t)) : 0; }
}
