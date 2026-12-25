// Les règles du jeu. Seul l'hôte fait tourner cette partie ; les autres reçoivent une « photo ».
import { T, W, H, OBJETS, ZONES, faireMonde, deplacer, marcher, libre, voit, ecart, hasard } from './monde.js';

export const CACHE = 12, CLOCHES = [35, 28, 22, 18, 15, 12], GAGNE = 3, RECHARGE = 14, MAX_JOUEURS = 6;

export const PERSOS = [
  { nom: 'Filou', espece: 'raton laveur', mot: 'Vole tout, sauf la vedette.', proie: ['deguise', 'Déguisement', 'Tu deviens un objet pendant 10 secondes. Bouge doucement.', 10], chasse: ['flair', 'Flair', 'Tu vois les traces de pas pendant 5 secondes.', 5] },
  { nom: 'Réglisse', espece: 'chatte noire', mot: "N'est jamais là où tu regardes.", proie: ['invisible', 'Fondu au noir', 'Invisible 4 secondes. Tes pas s’entendent encore.', 4], chasse: ['bond', 'Bond', 'Tu fonces droit devant et tu attrapes au passage.', .28] },
  { nom: 'Hulotte', espece: 'chouette', mot: 'Voit tout, dit rien.', proie: ['envol', 'Envol', 'Tu sautes par-dessus les murs et les meubles.', 0], chasse: ['rayons', 'Œil perçant', 'Tu vois les cachés à travers les murs 3 secondes.', 3] },
  { nom: 'Gaston', espece: 'crapaud', mot: 'Lent ? Non. Mystérieux.', proie: ['leurre', 'Leurre', 'Un faux toi part en courant à ta place.', 1.2], chasse: ['sonar', 'Coassement', "L'écho montre où sont les cachés proches.", 0] },
];

export function vitesse(chasse, eff, force) {
  if (force < .08) return 0;
  return Math.min(1, force) * (chasse ? 178 : 164) * (eff === 'deguise' ? .42 : 1);
}
const borne = (v, a, b) => Math.max(a, Math.min(b, v));
const nombre = v => (typeof v === 'number' && isFinite(v) ? v : 0);

export class Partie {
  constructor(graine = Date.now()) {
    this.r = hasard(graine); this.joueurs = []; this.manche = 0; this.tour = 0;
    this.phase = 'attente'; this.reste = 0; this.cloche = 0; this.eqChasse = 0;
    this.ev = []; this.evId = 0; this.temps = 0; this.leurres = []; this.gagnant = -1;
    this.monde = faireMonde(1);
  }
  // Deux joueurs du même nom : le second devient « Filou 2 ».
  nomLibre(nom, id) { let n = nom, k = 2; while (this.joueurs.some(j => j.id !== id && j.nom === n)) n = nom + ' ' + k++; return n; }
  ajouter(id, nom, perso, bot = false) {
    if (this.joueurs.length >= MAX_JOUEURS || this.joueurs.some(j => j.id === id)) return null;
    const j = { id, nom: this.nomLibre(nom, id), perso: borne(perso | 0, 0, PERSOS.length - 1), bot, x: 0, y: 0, dir: 0, mv: 0, eq: 1, vivant: this.phase === 'attente', score: 0, eff: '', effR: 0, cd: 0, coup: 0, fige: 0, pas: 0, dg: 0, vuF: null, vuP: null };
    this.joueurs.push(j); return j;
  }
  retirer(id) {
    const i = this.joueurs.findIndex(j => j.id === id);
    if (i < 0) return;
    this.joueurs.splice(i, 1);
    if (this.joueurs.length < 2) { this.phase = 'attente'; return; }
    if (this.phase === 'cache' || this.phase === 'chasse') {
      const reste = e => this.joueurs.some(j => j.eq === e && j.vivant), proies = 1 - this.eqChasse;
      if (reste(0) && reste(1)) return;
      // Le dernier caché s'en va alors que d'autres ont été attrapés : la manche compte quand même.
      if (reste(this.eqChasse) && this.joueurs.some(j => j.eq === proies)) this.finir(this.eqChasse); else this.nouvelleManche();
    }
  }
  chasse(j) { return j.eq === this.eqChasse; }
  dire(type, x, y, a = 0, b = 0) { this.ev.push([++this.evId, type, Math.round(x), Math.round(y), a, b, this.temps]); }

  nouveauMatch() { this.joueurs.forEach(j => { j.score = 0; }); this.tour = Math.floor(this.r() * this.joueurs.length); this.manche = 0; this.nouvelleManche(); }
  nouvelleManche() {
    this.manche++; this.tour++;
    // Les zones défilent : jamais deux fois la même de suite.
    this.zone = ((this.zone ?? Math.floor(this.r() * ZONES.length)) + 1) % ZONES.length;
    this.monde = faireMonde((1 + Math.floor(this.r() * 2e8)) * ZONES.length + this.zone);
    this.phase = 'cache'; this.reste = CACHE; this.cloche = 0; this.eqChasse = 0; this.leurres = []; this.gagnant = -1;
    // À partir de 5 joueurs, un chasseur seul n'a aucune chance : ils sont deux.
    const n = this.joueurs.length, chefs = [this.tour % n]; if (n >= 5) chefs.push((this.tour + 2) % n);
    this.joueurs.forEach((j, i) => {
      Object.assign(j, { eq: chefs.includes(i) ? 0 : 1, vivant: true, eff: '', effR: 0, cd: 0, coup: 0, fige: 0, mv: 0 });
      const a = chefs.includes(i) ? Math.PI / 2 + chefs.indexOf(i) * .5 : -Math.PI / 2 + (i - this.joueurs.length / 2) * .5;
      [j.x, j.y] = this.placeLibre(18 * T + Math.cos(a) * 74, 12.6 * T + Math.sin(a) * 74);
      j.dir = a;
    });
    this.dire('debut', 0, 0);
  }
  placeLibre(x, y) {
    for (let r = 0; r < 400; r += 12) for (let a = 0; a < 6.28; a += .5) {
      const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
      if (libre(this.monde, px, py)) return [px, py];
    }
    return [x, y];
  }

  avancer(dt, entrees) {
    this.temps += dt;
    this.ev = this.ev.filter(e => this.temps - e[6] < .9);
    if (this.phase === 'attente' || this.phase === 'match') return;
    this.reste -= dt;
    if (this.phase === 'fin') {
      if (this.reste <= 0) {
        if (this.joueurs.some(j => j.score >= GAGNE)) { this.phase = 'match'; this.dire('victoire', 0, 0); } else this.nouvelleManche();
      }
      return;
    }
    if (this.reste <= 0) {
      if (this.phase === 'cache') { this.phase = 'chasse'; this.reste = CLOCHES[0]; this.dire('ouverture', 0, 0); }
      else if (++this.cloche >= CLOCHES.length) return this.finir(-1);
      else this.sonner();
    }
    for (const j of this.joueurs) if (j.vivant) this.bouger(j, entrees.get(j.id), dt);
    if (this.phase !== 'chasse') return;
    for (const l of this.leurres) {
      const [x, y] = deplacer(this.monde, l.x, l.y, Math.cos(l.dir) * 160 * dt, Math.sin(l.dir) * 160 * dt);
      if (Math.hypot(x - l.x, y - l.y) < 60 * dt) l.dir += 1.7;
      l.x = x; l.y = y; l.r -= dt; l.pas -= dt;
      if (l.pas <= 0) { l.pas = .3; this.dire('pas', x, y, l.id); }
    }
    this.leurres = this.leurres.filter(l => l.r > 0);
    const proies = this.joueurs.filter(j => !this.chasse(j) && j.vivant);
    if (!proies.length) this.finir(this.eqChasse);
  }
  sonner() {
    this.eqChasse ^= 1; this.reste = CLOCHES[this.cloche]; this.leurres = [];
    for (const j of this.joueurs) { j.eff = ''; j.effR = 0; j.cd = 1; j.coup = 0; j.fige = this.chasse(j) ? 2 : 0; }
    this.dire('cloche', 18 * T, 13 * T);
  }
  finir(equipe) {
    this.phase = 'fin'; this.reste = 5; this.gagnant = equipe; this.leurres = [];
    const seul = this.joueurs.length > 2;
    for (const j of this.joueurs) { j.eff = ''; if (j.eq === equipe) j.score += equipe === 0 && seul ? 2 : 1; }
    this.dire('fin', 0, 0, equipe);
  }
  bouger(j, e, dt) {
    const chasse = this.chasse(j);
    j.cd = Math.max(0, j.cd - dt); j.coup = Math.max(0, j.coup - dt); j.fige = Math.max(0, j.fige - dt);
    if (j.effR > 0 && (j.effR -= dt) <= 0) { if (j.eff === 'deguise' || j.eff === 'invisible') this.dire('pouf', j.x, j.y); j.eff = ''; j.effR = 0; }
    let mx = borne(nombre(e?.mx), -1, 1), my = borne(nombre(e?.my), -1, 1), f = Math.hypot(mx, my);
    if (f > 1) { mx /= f; my /= f; f = 1; }
    // Les actions arrivent sous forme de compteurs : rien ne se perd si un message saute.
    const nf = nombre(e?.f), np = nombre(e?.p);
    const veutF = j.vuF !== null && nf > j.vuF, veutP = j.vuP !== null && np > j.vuP;
    if (e) { j.vuF = nf; j.vuP = np; }
    if (j.fige > 0 || (this.phase === 'cache' && chasse)) { j.mv = 0; return; }
    if (j.eff === 'bond') {
      [j.x, j.y] = deplacer(this.monde, j.x, j.y, Math.cos(j.dir) * 640 * dt, Math.sin(j.dir) * 640 * dt); j.mv = 1;
      const c = this.cible(j, 34, 3.2); if (c) this.attraper(j, c);
      return;
    }
    const v = vitesse(chasse, j.eff, f);
    if (v) { j.dir = Math.atan2(my, mx); [j.x, j.y] = marcher(this.monde, j.x, j.y, mx / f * v * dt, my / f * v * dt); }
    j.mv = v ? f : 0;
    if (f > .62 && j.eff !== 'deguise') { j.pas -= dt; if (j.pas <= 0) { j.pas = .3; this.dire('pas', j.x, j.y, j.id); } } else j.pas = Math.min(j.pas, .12);
    if (veutP) this.pouvoir(j, chasse);
    if (veutF && chasse && this.phase === 'chasse' && j.coup <= 0) this.frapper(j);
  }
  cible(j, portee, angle) {
    let mieux = null, dm = portee;
    for (const q of [...this.joueurs, ...this.leurres]) {
      if (q === j || (q.leurre ? false : q.eq === j.eq || !q.vivant)) continue;
      const d = Math.hypot(q.x - j.x, q.y - j.y);
      if (d < dm && (d < 30 || ecart(Math.atan2(q.y - j.y, q.x - j.x), j.dir) < angle) && voit(this.monde, j.x, j.y, q.x, q.y)) { mieux = q; dm = d; }
    }
    return mieux;
  }
  attraper(j, c) {
    if (c.leurre) { this.leurres = this.leurres.filter(l => l !== c); j.fige = 1.2; j.eff = ''; j.effR = 0; this.dire('pouf', c.x, c.y); this.dire('rate', j.x, j.y, j.id); return; }
    c.vivant = false; c.eff = ''; c.effR = 0; c.mv = 0; this.dire('attrape', c.x, c.y, j.id, c.id);
  }
  frapper(j) {
    j.coup = .7; this.dire('coup', j.x, j.y, j.id, +j.dir.toFixed(2));
    const c = this.cible(j, 56, 1.25);
    if (c) return this.attraper(j, c);
    // Secouer un vrai meuble coûte du temps : on ne frappe pas au hasard.
    if (this.monde.objets.some(o => !o.haut && Math.hypot(o.x - j.x, o.y - j.y) < 46 && ecart(Math.atan2(o.y - j.y, o.x - j.x), j.dir) < .9)) { j.fige = .8; this.dire('rate', j.x, j.y, j.id); }
  }
  pouvoir(j, chasse) {
    if (j.eff === 'deguise') { j.eff = ''; j.effR = 0; this.dire('pouf', j.x, j.y); return; }
    if (j.cd > 0 || (this.phase === 'cache' && chasse)) return;
    const [cle, , , duree] = PERSOS[j.perso][chasse ? 'chasse' : 'proie'];
    j.cd = RECHARGE;
    if (duree) { j.eff = cle; j.effR = duree; }
    if (cle === 'deguise') {
      let dm = 1e9;
      for (const o of this.monde.objets) { const d = Math.hypot(o.x - j.x, o.y - j.y); if (!o.haut && d < dm) { dm = d; j.dg = OBJETS.indexOf(o.t); } }
    }
    if (cle === 'envol') {
      this.dire('pouf', j.x, j.y);
      for (let d = 215; d > 30; d -= 8) { const x = j.x + Math.cos(j.dir) * d, y = j.y + Math.sin(j.dir) * d; if (libre(this.monde, x, y)) { j.x = x; j.y = y; break; } }
    }
    if (cle === 'leurre') { j.eff = 'invisible'; this.leurres.push({ leurre: true, id: j.id, perso: j.perso, x: j.x, y: j.y, dir: j.dir, r: 5, pas: 0 }); }
    if (cle === 'sonar') for (const q of this.joueurs) if (q.eq !== j.eq && q.vivant && Math.hypot(q.x - j.x, q.y - j.y) < 460) this.dire('echo', q.x, q.y, j.eq);
    this.dire('pouvoir', j.x, j.y, cle, j.id);
  }

  photo() {
    const a = v => Math.round(v * 10) / 10, c = v => Math.round(v * 100) / 100;
    return {
      ph: this.phase, re: c(this.reste), cl: this.cloche, ec: this.eqChasse, gr: this.monde.graine, ma: this.manche, ga: this.gagnant,
      jo: this.joueurs.map(j => [j.id, j.nom, j.perso, a(j.x), a(j.y), c(j.dir), c(j.mv), j.eq, j.vivant ? 1 : 0, j.score, j.eff, c(j.effR), c(j.cd), c(j.fige), j.dg, j.bot ? 1 : 0]),
      le: this.leurres.map(l => [l.id, l.perso, a(l.x), a(l.y), c(l.dir)]), ev: this.ev.map(e => e.slice(0, 6)),
    };
  }
}

// Relit une photo reçue. Elle vient d'un autre appareil : on ne lui fait pas confiance.
export function lire(p) {
  if (!p || !Array.isArray(p.jo)) return null;
  const n = nombre, s = (v, l) => String(v ?? '').slice(0, l);
  return {
    phase: s(p.ph, 10), reste: n(p.re), cloche: n(p.cl), eqChasse: n(p.ec), graine: n(p.gr), manche: n(p.ma), gagnant: n(p.ga),
    joueurs: p.jo.slice(0, MAX_JOUEURS).map(j => ({ id: s(j[0], 40), nom: s(j[1], 16), perso: borne(n(j[2]) | 0, 0, 3), x: borne(n(j[3]), T, (W - 1) * T), y: borne(n(j[4]), T, (H - 1) * T), dir: n(j[5]), mv: n(j[6]), eq: n(j[7]), vivant: !!j[8], score: n(j[9]), eff: s(j[10], 12), effR: n(j[11]), cd: n(j[12]), fige: n(j[13]), dg: borne(n(j[14]) | 0, 0, OBJETS.length - 1), bot: !!j[15] })),
    leurres: (p.le || []).slice(0, 8).map(l => ({ id: s(l[0], 40), perso: borne(n(l[1]) | 0, 0, 3), x: borne(n(l[2]), T, (W - 1) * T), y: borne(n(l[3]), T, (H - 1) * T), dir: n(l[4]) })),
    ev: (p.ev || []).slice(0, 80),
  };
}
